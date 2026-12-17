"""Ask Anything RAG: passages, retrieval, grounded answers and every fallback. Gemini is never called."""
import json

import httpx
import pytest

from app.core.config import Settings
from app.domain.messages import MAX_INTERACTIVE_TEXT, InboundMessage
from app.services import knowledge_index
from app.services.conversation_service import ConversationService
from app.services.data_loader import load_json
from app.services.knowledge_index import WEATHER_PASSAGE_ID, build_passages, get_index
from app.services.knowledge_service import KnowledgeService
from app.services.weather_service import WeatherService
from app.services.llm_client import (
    FallbackLLMClient,
    GeminiClient,
    LLMError,
    OpenAICompatibleClient,
    get_llm_client,
)


class FakeLLM:
    """Answers with a canned JSON object and remembers what it was sent."""

    supports_embeddings = True

    def __init__(self, answer=None, error=None, vectors=None):
        self.answer = answer
        self.error = error
        self.vectors = vectors  # callable(text, query) -> vector, or None = embeddings fail
        self.prompts = []

    def generate_json(self, system, prompt, schema):
        self.prompts.append((system, prompt))
        if self.error:
            raise self.error
        return self.answer

    def embed(self, texts, *, query):
        if self.vectors is None:
            raise LLMError("no embeddings in this test")
        return [self.vectors(text, query) for text in texts]


def rag_settings(**overrides):
    return Settings(**{"ask_provider": "rag", "gemini_api_key": "", "rag_use_embeddings": False, **overrides})


def ids(passages):
    return [p.id for p in passages]


# ---------------------------------------------------------------------- passages and retrieval
def test_passages_cover_every_data_file():
    found = ids(build_passages())
    assert len([i for i in found if i.startswith("kb:")]) == len(load_json("knowledge_base.json")["entries"])
    assert len([i for i in found if i.startswith("credit:")]) == len(load_json("credit_info.json")["programmes"])
    assert "cert:intro" in found and "cert:cotton" in found
    assert {f"crop:{c['id']}" for c in load_json("crop_rates.json")["crops"]} <= set(found)


@pytest.mark.parametrize(
    "question, expected",
    [
        ("How do I apply for the Zarkhez loan?", "credit:zarkhez"),
        ("better cotton certificate", "cert:cotton"),
        ("گندم کا ریٹ سکھر", "crop:wheat"),  # Urdu
        ("how do I make compost for my soil", "kb:soil_health"),
        ("what is kisanrahnuma project?", "kb:about_project"),
        ("what kind of information do you have?", "kb:about_services"),
        ("how it helps to farmer?", "kb:about_how_helps"),
        ("todays weather of sukkur?", "weather:forecast"),
        ("کل بارش ہوگی؟", "weather:forecast"),  # Urdu: will it rain tomorrow?
    ],
)
def test_keyword_retrieval_finds_the_right_passage(question, expected):
    found = ids(KnowledgeService(llm=FakeLLM(), settings=rag_settings()).retrieve(question))
    assert expected in found[:3]


def test_embeddings_find_a_passage_without_shared_words():
    target = "credit:zarkhez"
    target_text = knowledge_index._embed_text(next(p for p in build_passages() if p.id == target))
    # A "meaning" space where only the target passage and the question point the same way.
    llm = FakeLLM(vectors=lambda text, query: [1.0, 0.0] if query or text == target_text else [0.0, 1.0])
    service = KnowledgeService(llm=llm, settings=rag_settings(rag_use_embeddings=True))
    assert ids(service.retrieve("xqarzo udhaarz"))[0] == target


def test_index_is_rebuilt_after_an_admin_edit(isolated_content_dir):
    before = get_index()
    data = load_json("credit_info.json")
    data["programmes"][0]["summary"]["en"] = "A brand new summary about tractors."
    (isolated_content_dir / "credit_info.json").write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    load_json.cache_clear()
    after = get_index()
    assert after is not before
    assert "tractors" in after.passages[ids(after.passages).index("credit:zarkhez")].text["en"]


# ---------------------------------------------------------------------- answers
def test_rag_answer_is_grounded_in_the_retrieved_passages():
    llm = FakeLLM({"answered": True, "answer": "Zarkhez-e gives up to *PKR 1 lakh*.", "used_passages": ["credit:zarkhez"]})
    result = KnowledgeService(llm=llm, settings=rag_settings()).ask("zarkhez loan limit", "ur")
    assert result.generated and result.text == "Zarkhez-e gives up to *PKR 1 lakh*."
    assert result.topic_id == "credit:zarkhez"
    assert result.sources == ("پروجیکٹ کا قرضہ کتابچہ (نومبر 2026)",)
    system, prompt = llm.prompts[0]
    assert "Urdu script" in system and "ONLY" in system
    assert '<passage id="credit:zarkhez">' in prompt and "zarkhez loan limit" in prompt
    assert "[ur]" in prompt  # the Urdu text is given too, for the right local terms


def test_model_saying_not_in_the_data_gives_the_fallback():
    llm = FakeLLM({"answered": False, "answer": "", "used_passages": []})
    assert KnowledgeService(llm=llm, settings=rag_settings()).ask("zarkhez loan for a tractor", "en") is None


def test_no_matching_passage_skips_the_model():
    llm = FakeLLM({"answered": True, "answer": "x", "used_passages": []})
    assert KnowledgeService(llm=llm, settings=rag_settings()).ask("bitcoin cryptocurrency", "en") is None
    assert llm.prompts == []  # no quota spent


def test_model_failure_falls_back_to_keyword_search():
    llm = FakeLLM(error=LLMError("HTTP 429"))
    result = KnowledgeService(llm=llm, settings=rag_settings()).ask("How do I make compost for my soil?", "en")
    assert result is not None and not result.generated
    assert "compost" in result.text.lower()


def test_unknown_passage_ids_from_the_model_are_ignored():
    llm = FakeLLM({"answered": True, "answer": "Sow in November.", "used_passages": ["made-up"]})
    result = KnowledgeService(llm=llm, settings=rag_settings()).ask("when to sow wheat", "en")
    assert result.topic_id in {p.removeprefix("kb:") for p in ids(build_passages())}


# ---------------------------------------------------------------------- live weather
class NoForecast:
    """A weather provider that is down: districts known, no forecast."""

    def __init__(self):
        self._inner = WeatherService().provider

    def districts(self):
        return self._inner.districts()

    def forecast(self, district_id, days):
        return []


def weather_prompt(question, district=None, weather=None):
    llm = FakeLLM({"answered": True, "answer": "Sunny.", "used_passages": []})
    result = KnowledgeService(llm=llm, settings=rag_settings(), weather=weather).ask(question, "en", district)
    return result, llm.prompts[0][1]


def test_weather_question_gets_the_live_forecast_of_the_named_district():
    result, prompt = weather_prompt("todays weather of khairpur?", district="sukkur")
    assert '<passage id="weather:khairpur">' in prompt and "3-day weather forecast: Khairpur" in prompt
    assert "Today" in prompt and "weather:sukkur" not in prompt and WEATHER_PASSAGE_ID not in prompt
    assert result.topic_id == "weather:khairpur"


def test_weather_question_without_a_district_uses_the_farmers_district():
    _, prompt = weather_prompt("will it rain tomorrow?", district="ghotki")
    assert '<passage id="weather:ghotki">' in prompt and "weather:sukkur" not in prompt


def test_weather_question_without_any_district_gets_every_district():
    _, prompt = weather_prompt("weather forecast")
    assert all(f'<passage id="weather:{d}">' in prompt for d in ("sukkur", "khairpur", "ghotki"))


def test_weather_down_keeps_the_fixed_weather_passage():
    _, prompt = weather_prompt("todays weather of sukkur?", weather=WeatherService(NoForecast()))
    assert f'<passage id="{WEATHER_PASSAGE_ID}">' in prompt and "Tap *Weather*" in prompt


def test_crop_rate_question_with_a_district_is_not_a_weather_question():
    found = ids(KnowledgeService(llm=FakeLLM(), settings=rag_settings()).retrieve("wheat rate in sukkur"))
    assert found[0] == "crop:wheat" and WEATHER_PASSAGE_ID not in found[:3]


def test_project_questions_work_with_keyword_search_too():
    result = KnowledgeService(llm=FakeLLM(error=LLMError("down")), settings=rag_settings()).ask("what is kisan rahnuma?", "en")
    assert result.topic_id == "about_project" and "Sukkur IBA University" in result.text


def test_no_api_key_means_keyword_search():
    assert get_llm_client(Settings(ask_provider="rag", gemini_api_key="")) is None
    assert get_llm_client(Settings(ask_provider="keyword", gemini_api_key="k")) is None
    assert isinstance(get_llm_client(Settings(ask_provider="rag", gemini_api_key="k")), GeminiClient)
    assert isinstance(get_llm_client(Settings(ask_provider="rag", groq_api_key="g")), OpenAICompatibleClient)
    both = get_llm_client(Settings(ask_provider="rag", gemini_api_key="k", groq_api_key="g"))
    assert isinstance(both, FallbackLLMClient) and both.supports_embeddings


# ---------------------------------------------------------------------- Groq fallback
ANSWER = {"answered": True, "answer": "from groq", "used_passages": []}


def test_fallback_answers_when_gemini_quota_is_used_up_and_skips_gemini_for_a_while():
    gemini, groq = FakeLLM(error=LLMError("HTTP 429", 429)), FakeLLM(ANSWER)
    client = FallbackLLMClient(gemini, groq, quota_cooldown_seconds=60)
    assert client.generate_json("s", "q", {})["answer"] == "from groq"
    assert client.generate_json("s", "q", {})["answer"] == "from groq"
    assert len(gemini.prompts) == 1 and len(groq.prompts) == 2  # second question went straight to Groq


def test_fallback_retries_gemini_after_other_errors():
    gemini, groq = FakeLLM(error=LLMError("timeout")), FakeLLM(ANSWER)
    client = FallbackLLMClient(gemini, groq, quota_cooldown_seconds=60)
    client.generate_json("s", "q", {})
    client.generate_json("s", "q", {})
    assert len(gemini.prompts) == 2  # a timeout is not a quota problem: try Gemini again next time


def test_both_models_failing_falls_back_to_keyword_search():
    client = FallbackLLMClient(FakeLLM(error=LLMError("429", 429)), FakeLLM(error=LLMError("429", 429)), 60)
    result = KnowledgeService(llm=client, settings=rag_settings()).ask("How do I make compost for my soil?", "en")
    assert result is not None and not result.generated and "compost" in result.text.lower()


def test_groq_only_ranks_by_keywords_without_calling_embeddings():
    groq = OpenAICompatibleClient("Groq", "k", "https://example.invalid/v1", "m", 5)
    service = KnowledgeService(llm=groq, settings=rag_settings(rag_use_embeddings=True))
    assert "credit:zarkhez" in ids(service.retrieve("zarkhez loan"))[:3]  # no network call was made


def test_groq_client_uses_json_mode_and_bearer_key():
    seen = {}

    def handler(request):
        seen["url"], seen["auth"] = str(request.url), request.headers["authorization"]
        seen["body"] = json.loads(request.content)
        return httpx.Response(200, json={"choices": [{"message": {"content": json.dumps(ANSWER)}}]})

    http = httpx.Client(transport=httpx.MockTransport(handler), headers={"Authorization": "Bearer gk"})
    client = OpenAICompatibleClient("Groq", "gk", "https://api.groq.com/openai/v1/", "openai/gpt-oss-120b", 5, http=http)
    assert client.generate_json("rules", "q", {"type": "OBJECT"}) == ANSWER
    assert seen["url"] == "https://api.groq.com/openai/v1/chat/completions" and seen["auth"] == "Bearer gk"
    assert seen["body"]["response_format"] == {"type": "json_object"}
    assert seen["body"]["messages"][0]["content"].startswith("rules") and "JSON object" in seen["body"]["messages"][0]["content"]


def test_groq_quota_error_is_reported_as_quota():
    http = httpx.Client(transport=httpx.MockTransport(lambda r: httpx.Response(429, json={})))
    with pytest.raises(LLMError) as err:
        OpenAICompatibleClient("Groq", "k", "https://x.invalid/v1", "m", 5, http=http).generate_json("s", "q", {})
    assert err.value.is_quota


# ---------------------------------------------------------------------- through the engine
def ask(db, knowledge, text):
    def say(**kw):
        return ConversationService(db, knowledge=knowledge).handle(InboundMessage(channel="web", external_ref="f1", **kw))

    say(text="hi")
    say(option_id="lang:en")
    say(option_id="district:sukkur")
    say(option_id="consent:both")
    say(option_id="menu:ask")
    return say(text=text).messages[0]


def test_engine_shows_ai_answer_with_source_and_note(db):
    llm = FakeLLM({"answered": True, "answer": "Apply at a partner bank.", "used_passages": ["credit:zarkhez"]})
    msg = ask(db, KnowledgeService(llm=llm, settings=rag_settings()), "How to apply for zarkhez loan?")
    assert msg.text.startswith("Apply at a partner bank.")
    assert "Project credit booklet" in msg.text and "AI answer" in msg.text
    assert msg.feedback and msg.service == "ask_anything"


def test_long_ai_answer_still_fits_one_whatsapp_message(db):
    llm = FakeLLM({"answered": True, "answer": "Use certified seed. " * 120, "used_passages": ["kb:seed_sowing"]})
    msg = ask(db, KnowledgeService(llm=llm, settings=rag_settings()), "when to sow wheat")
    assert len(msg.text) <= MAX_INTERACTIVE_TEXT
    assert "…" in msg.text and "AI answer" in msg.text


# ---------------------------------------------------------------------- Gemini client (no network)
def gemini(handler):
    http = httpx.Client(transport=httpx.MockTransport(handler), headers={"x-goog-api-key": "secret"})
    return GeminiClient("secret", "test-model", "test-embed", 5, 5, http=http)


def test_gemini_client_sends_key_in_header_and_parses_json():
    seen = {}

    def handler(request):
        seen["url"], seen["key"] = str(request.url), request.headers["x-goog-api-key"]
        seen["body"] = json.loads(request.content)
        parts = [{"text": "thinking...", "thought": True}, {"text": '{"answered": true, "answer": "ok", "used_passages": []}'}]
        return httpx.Response(200, json={"candidates": [{"content": {"parts": parts}}]})

    assert gemini(handler).generate_json("sys", "q", {"type": "OBJECT"})["answer"] == "ok"
    assert seen["url"].endswith("/models/test-model:generateContent") and "secret" not in seen["url"]
    assert seen["key"] == "secret"
    assert seen["body"]["systemInstruction"]["parts"][0]["text"] == "sys"


def test_gemini_client_embeds_in_batches():
    def handler(request):
        reqs = json.loads(request.content)["requests"]
        assert all(r["taskType"] == "RETRIEVAL_DOCUMENT" for r in reqs)
        return httpx.Response(200, json={"embeddings": [{"values": [1.0, 2.0]} for _ in reqs]})

    assert len(gemini(handler).embed(["t"] * 150, query=False)) == 150


@pytest.mark.parametrize(
    "response",
    [httpx.Response(429, json={}), httpx.Response(200, json={"candidates": []}),
     httpx.Response(200, json={"candidates": [{"content": {"parts": [{"text": "not json"}]}}]})],
)
def test_gemini_client_errors_become_llm_errors(response):
    with pytest.raises(LLMError):
        gemini(lambda request: response).generate_json("s", "q", {})
