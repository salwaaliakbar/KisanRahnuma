"""Large language model client used by Ask Anything (RAG).

Google's Gemini API has a free tier: create a key at https://aistudio.google.com/apikey (no
billing account needed) and put it in backend/.env as GEMINI_API_KEY. The same key is used
for the answer model and for the embeddings that help find the right passages.

Privacy: only the farmer's question and the retrieved passages from app/data are sent,
never the farmer id, phone number or anything else that identifies them. On the FREE tier
Google may use what is sent to improve its products; a paid (billing-enabled) key turns
that off.

`LLMClient` is the seam: tests use a fake, and another provider (Claude, a local model)
can replace GeminiClient without touching the knowledge service.

Fallback: with GROQ_API_KEY also set (free key from https://console.groq.com/keys), answers
come from Groq whenever Gemini fails or its free quota is used up. Groq gets the same
question and passages, with the same privacy rules.
"""
import json
import logging
import time
from functools import lru_cache
from typing import Any, Protocol

import httpx

from app.core.config import Settings, get_settings

logger = logging.getLogger("farmer_assistant")

GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta"
EMBED_BATCH_SIZE = 100  # batchEmbedContents limit


class LLMError(Exception):
    """The model could not be reached or returned something unusable."""

    def __init__(self, message: str, status: int | None = None) -> None:
        super().__init__(message)
        self.status = status  # HTTP status, e.g. 429 when the free quota is used up

    @property
    def is_quota(self) -> bool:
        return self.status == 429


class LLMClient(Protocol):
    supports_embeddings: bool

    def generate_json(self, system: str, prompt: str, schema: dict[str, Any]) -> dict[str, Any]: ...

    def embed(self, texts: list[str], *, query: bool) -> list[list[float]]: ...


def _parse_json_object(text: str, provider: str) -> dict[str, Any]:
    try:
        result = json.loads(text)
    except ValueError as exc:
        raise LLMError(f"{provider} answer was not valid JSON") from exc
    if not isinstance(result, dict):
        raise LLMError(f"{provider} answer was not a JSON object")
    return result


class GeminiClient:
    supports_embeddings = True

    def __init__(
        self,
        api_key: str,
        model: str,
        embedding_model: str,
        timeout_seconds: float,
        embed_timeout_seconds: float,
        http: httpx.Client | None = None,
    ) -> None:
        self.model = model
        self.embedding_model = embedding_model
        self._timeout = timeout_seconds
        self._embed_timeout = embed_timeout_seconds
        # The key goes in a header, never in the URL, so it cannot end up in logs or errors.
        self._http = http or httpx.Client(headers={"x-goog-api-key": api_key})

    def _post(self, model: str, method: str, body: dict[str, Any], timeout: float) -> dict[str, Any]:
        try:
            response = self._http.post(f"{GEMINI_BASE_URL}/models/{model}:{method}", json=body, timeout=timeout)
            response.raise_for_status()
            return response.json()
        except httpx.HTTPStatusError as exc:
            # 429 = free-tier quota used up; 400/404 usually = wrong model name.
            status = exc.response.status_code
            raise LLMError(f"Gemini {method} returned HTTP {status}", status) from exc
        except (httpx.HTTPError, ValueError) as exc:
            raise LLMError(f"Gemini {method} failed: {type(exc).__name__}") from exc

    def generate_json(self, system: str, prompt: str, schema: dict[str, Any]) -> dict[str, Any]:
        body = {
            "systemInstruction": {"parts": [{"text": system}]},
            "contents": [{"role": "user", "parts": [{"text": prompt}]}],
            "generationConfig": {
                "temperature": 0.2,
                # Room for the model's internal reasoning as well as the short answer.
                "maxOutputTokens": 4096,
                "responseMimeType": "application/json",
                "responseSchema": schema,
            },
        }
        data = self._post(self.model, "generateContent", body, self._timeout)
        candidates = data.get("candidates") or []
        if not candidates:
            raise LLMError("Gemini returned no answer (blocked or empty)")
        parts = (candidates[0].get("content") or {}).get("parts") or []
        text = "".join(p.get("text", "") for p in parts if not p.get("thought"))
        return _parse_json_object(text, "Gemini")

    def embed(self, texts: list[str], *, query: bool) -> list[list[float]]:
        task = "RETRIEVAL_QUERY" if query else "RETRIEVAL_DOCUMENT"
        vectors: list[list[float]] = []
        for start in range(0, len(texts), EMBED_BATCH_SIZE):
            batch = texts[start : start + EMBED_BATCH_SIZE]
            body = {
                "requests": [
                    {"model": f"models/{self.embedding_model}", "content": {"parts": [{"text": text}]}, "taskType": task}
                    for text in batch
                ]
            }
            data = self._post(self.embedding_model, "batchEmbedContents", body, self._embed_timeout)
            embeddings = data.get("embeddings") or []
            if len(embeddings) != len(batch):
                raise LLMError("Gemini returned the wrong number of embeddings")
            vectors.extend(e.get("values") or [] for e in embeddings)
        return vectors


class OpenAICompatibleClient:
    """Any OpenAI-style chat completions API. Used for Groq (free tier, https://console.groq.com/keys);
    the same code works for xAI Grok or others by changing the base URL and model. Answers only:
    no embeddings, so passage ranking falls back to keywords when this is the only model."""

    supports_embeddings = False

    def __init__(
        self,
        name: str,
        api_key: str,
        base_url: str,
        model: str,
        timeout_seconds: float,
        http: httpx.Client | None = None,
    ) -> None:
        self.name = name
        self.model = model
        self._url = base_url.rstrip("/") + "/chat/completions"
        self._timeout = timeout_seconds
        self._http = http or httpx.Client(headers={"Authorization": f"Bearer {api_key}"})

    def generate_json(self, system: str, prompt: str, schema: dict[str, Any]) -> dict[str, Any]:
        # JSON mode works on every model and provider; the schema is spelled out in the prompt.
        system = f"{system}\n\nReply with only a JSON object that matches this schema:\n{json.dumps(schema)}"
        body = {
            "model": self.model,
            "messages": [{"role": "system", "content": system}, {"role": "user", "content": prompt}],
            "response_format": {"type": "json_object"},
            "temperature": 0.2,
            "max_tokens": 4096,
        }
        try:
            response = self._http.post(self._url, json=body, timeout=self._timeout)
            response.raise_for_status()
            data = response.json()
        except httpx.HTTPStatusError as exc:
            status = exc.response.status_code
            raise LLMError(f"{self.name} returned HTTP {status}", status) from exc
        except (httpx.HTTPError, ValueError) as exc:
            raise LLMError(f"{self.name} failed: {type(exc).__name__}") from exc
        choices = data.get("choices") or []
        text = ((choices[0].get("message") or {}).get("content") or "") if choices else ""
        if not text:
            raise LLMError(f"{self.name} returned no answer")
        return _parse_json_object(text, self.name)

    def embed(self, texts: list[str], *, query: bool) -> list[list[float]]:
        raise LLMError(f"{self.name} has no embeddings")


class FallbackLLMClient:
    """Gemini first; when it fails (free quota used up, timeout, outage) the answer comes from the
    fallback model instead. After a quota error (HTTP 429) Gemini is skipped for a while, so
    farmers don't wait for a call that will fail again. Embeddings always come from the primary."""

    def __init__(self, primary: LLMClient, fallback: LLMClient, quota_cooldown_seconds: float) -> None:
        self.primary = primary
        self.fallback = fallback
        self.supports_embeddings = primary.supports_embeddings
        self._cooldown = quota_cooldown_seconds
        self._skip_primary_until = 0.0

    def generate_json(self, system: str, prompt: str, schema: dict[str, Any]) -> dict[str, Any]:
        if time.monotonic() >= self._skip_primary_until:
            try:
                return self.primary.generate_json(system, prompt, schema)
            except LLMError as exc:
                if exc.is_quota:
                    self._skip_primary_until = time.monotonic() + self._cooldown
                logger.warning("Ask Anything: primary model failed (%s); using the fallback model.", exc)
        return self.fallback.generate_json(system, prompt, schema)

    def embed(self, texts: list[str], *, query: bool) -> list[list[float]]:
        return self.primary.embed(texts, query=query)


@lru_cache
def _gemini_client(api_key: str, model: str, embedding_model: str, timeout: float, embed_timeout: float) -> GeminiClient:
    return GeminiClient(api_key, model, embedding_model, timeout, embed_timeout)


@lru_cache
def _groq_client(api_key: str, base_url: str, model: str, timeout: float) -> OpenAICompatibleClient:
    return OpenAICompatibleClient("Groq", api_key, base_url, model, timeout)


@lru_cache
def _fallback_client(primary: LLMClient, fallback: LLMClient, cooldown: float) -> FallbackLLMClient:
    # Cached so the "skip Gemini after a 429" memory lasts across requests.
    return FallbackLLMClient(primary, fallback, cooldown)


def get_llm_client(settings: Settings | None = None) -> LLMClient | None:
    """Gemini, Groq, Gemini with Groq as fallback, or None (= plain keyword search)."""
    settings = settings or get_settings()
    if settings.ask_provider != "rag":
        return None
    gemini = groq = None
    if settings.gemini_api_key:
        gemini = _gemini_client(
            settings.gemini_api_key,
            settings.gemini_model,
            settings.gemini_embedding_model,
            settings.llm_timeout_seconds,
            settings.embedding_timeout_seconds,
        )
    if settings.groq_api_key:
        groq = _groq_client(settings.groq_api_key, settings.groq_base_url, settings.groq_model, settings.groq_timeout_seconds)
    if gemini and groq:
        return _fallback_client(gemini, groq, settings.llm_quota_cooldown_seconds)
    return gemini or groq
