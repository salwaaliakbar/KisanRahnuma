"""Ask Anything retrieval: turns all of the bot's data into passages and finds the ones a
question is about.

Passages come from every content file the admin edits (app/data):
  knowledge_base.json  one passage per question/answer entry
  credit_info.json     one passage per programme (title, summary, every section)
  certifications.json  the general guidance plus one passage per crop
  crop_rates.json      one passage per crop: rate per district, trend, expected range
                       (through CropService, so predicted ranges match the Crop Rates menu)
Each passage keeps its English, Urdu and Sindhi text, so a question typed in any of them,
or in Roman Urdu, can match.

Ranking is hybrid:
  - BM25 keyword ranking over all three languages (always on, no network)
  - embeddings (meaning, works across languages and spellings) when an LLM client is given
and the two rankings are merged with reciprocal rank fusion. The index is rebuilt only when
the content changes (an admin edit), and embeddings for passages are fetched once per
content version.
"""
import hashlib
import logging
import math
import threading
import time
from collections import Counter
from dataclasses import dataclass, field

from app.i18n import SUPPORTED_LANGUAGES, LocalizedText, pick, t
from app.services.certification_service import CertificationService
from app.services.credit_service import CreditService
from app.services.crop_service import CropService
from app.services.data_loader import load_json
from app.services.info_topics import InfoSection, InfoTopic
from app.services.llm_client import LLMClient, LLMError
from app.services.text_utils import tokens

logger = logging.getLogger("farmer_assistant")

MAX_EMBED_CHARS = 6000  # keeps each passage well inside the embedding model's input limit
EMBED_RETRY_SECONDS = 300  # after a failed embedding call, keyword ranking only for this long
RRF_K = 60  # standard reciprocal-rank-fusion constant


@dataclass(frozen=True)
class Passage:
    id: str  # "kb:wheat_sowing_time", "credit:zarkhez", "cert:cotton", "crop:wheat"
    title: LocalizedText
    text: LocalizedText  # the full passage in each language
    source: LocalizedText  # shown to the farmer under the answer
    keywords: str = ""  # extra words that only help matching (knowledge-base keywords, aliases)


# ---------------------------------------------------------------------- passages
def _localized(build) -> dict[str, str]:
    return {lang: build(lang) for lang in SUPPORTED_LANGUAGES}


def _sections_text(sections: list[InfoSection], lang: str) -> str:
    return "\n".join(
        f"{pick(s.heading, lang)}:\n" + "\n".join(f"- {pick(item, lang)}" for item in s.items) for s in sections
    )


def _topic_passage(prefix: str, topic: InfoTopic, source_key: str) -> Passage:
    return Passage(
        id=f"{prefix}:{topic.id}",
        title=topic.title,
        text=_localized(
            lambda lang: f"{pick(topic.title, lang)}\n{pick(topic.summary, lang)}\n{_sections_text(topic.sections, lang)}"
        ),
        source=_localized(lambda lang: t(source_key, lang)),
        keywords=" ".join([*topic.aliases, *(pick(topic.label, lang) for lang in SUPPORTED_LANGUAGES)]),
    )


def _knowledge_base_passages() -> list[Passage]:
    data = load_json("knowledge_base.json")
    sources = data.get("sources", {})
    passages = []
    for e in data["entries"]:
        source = sources.get(e["source"], e["source"]) if isinstance(e["source"], str) else e["source"]
        passages.append(
            Passage(
                id=f"kb:{e['id']}",
                title=e["question"],
                text=_localized(lambda lang, e=e: f"{pick(e['question'], lang)}\n{pick(e['answer'], lang)}"),
                source=source,
                keywords=" ".join(e.get("keywords", {})),
            )
        )
    return passages


def _credit_passages() -> list[Passage]:
    return [_topic_passage("credit", topic, "rag_source_credit") for topic in CreditService().topics()]


def _certification_passages() -> list[Passage]:
    service = CertificationService()
    passages = [_topic_passage("cert", topic, "rag_source_cert") for topic in service.topics()]
    intro = service.intro()
    if intro:
        passages.append(
            Passage(
                id="cert:intro",
                title=_localized(lambda lang: t("menu_certifications", lang)),
                text=_localized(
                    lambda lang: f"{t('menu_certifications', lang)}\n{pick(intro.summary, lang)}\n"
                    f"{_sections_text(intro.sections, lang)}"
                ),
                source=_localized(lambda lang: t("rag_source_cert", lang)),
            )
        )
    return passages


def _money(value: float) -> str:
    return f"{value:,.0f}"


def _crop_passages() -> list[Passage]:
    service = CropService()
    districts = service.districts()
    passages = []
    for crop in service.crops():
        reports = [r for d in districts if (r := service.get_report(crop.id, d.id))]
        if not reports:
            continue

        def text(lang: str, crop=crop, reports=reports) -> str:
            unit = pick(crop.unit, lang)
            first = reports[0]
            # The same wording the Crop Rates menu uses, so the model quotes it faithfully.
            parts = [
                t("crop_rate", lang, crop=pick(crop.name, lang), district=pick(r.district.name, lang), rate=_money(r.rate),
                  unit=unit, source=pick(r.source, lang), date=r.date)
                for r in reports
            ]
            parts.append(t("crop_trend", lang, summer=_money(first.trend.summer_avg), winter=_money(first.trend.winter_avg),
                           note=pick(first.trend.note, lang)))
            parts.append(t("crop_expected", lang, season=pick(first.expected.season, lang), low=_money(first.expected.low),
                           high=_money(first.expected.high), unit=unit, basis=pick(first.expected.basis, lang)))
            return "\n\n".join(parts)

        passages.append(
            Passage(
                id=f"crop:{crop.id}",
                title=crop.name,
                text=_localized(text),
                source=_localized(lambda lang: t("rag_source_crops", lang)),
                keywords=" ".join(pick(crop.name, lang) for lang in SUPPORTED_LANGUAGES)
                + " " + " ".join(t("menu_crop_rates", lang) for lang in SUPPORTED_LANGUAGES),
            )
        )
    return passages


def build_passages() -> list[Passage]:
    return [*_knowledge_base_passages(), *_credit_passages(), *_certification_passages(), *_crop_passages()]


# ---------------------------------------------------------------------- ranking
class Bm25:
    def __init__(self, docs: list[list[str]], k1: float = 1.5, b: float = 0.75) -> None:
        self.k1, self.b = k1, b
        self.freqs = [Counter(d) for d in docs]
        self.lengths = [len(d) for d in docs]
        self.avg_length = (sum(self.lengths) / len(docs)) if docs else 0
        df = Counter(term for d in docs for term in set(d))
        n = len(docs)
        self.idf = {term: math.log(1 + (n - f + 0.5) / (f + 0.5)) for term, f in df.items()}

    def scores(self, query: set[str]) -> list[float]:
        result = []
        for freq, length in zip(self.freqs, self.lengths):
            score = 0.0
            for term in query:
                tf = freq.get(term)
                if tf:
                    norm = tf + self.k1 * (1 - self.b + self.b * length / (self.avg_length or 1))
                    score += self.idf[term] * tf * (self.k1 + 1) / norm
            result.append(score)
        return result


def _cosine(a: list[float], b: list[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return dot / (na * nb) if na and nb else 0.0


def _embed_text(p: Passage) -> str:
    # English text plus the Urdu/Sindhi titles: the embedding model is multilingual, and one
    # language keeps the vector focused.
    titles = " / ".join(pick(p.title, lang) for lang in SUPPORTED_LANGUAGES)
    return f"{titles}\n{pick(p.text, 'en')}"[:MAX_EMBED_CHARS]


@dataclass
class KnowledgeIndex:
    passages: list[Passage]
    bm25: Bm25
    vectors: list[list[float]] | None = None
    embed_failed_at: float = 0.0
    lock: threading.Lock = field(default_factory=threading.Lock)

    @classmethod
    def build(cls, passages: list[Passage]) -> "KnowledgeIndex":
        docs = [
            tokens(" ".join([*(pick(p.text, lang) for lang in SUPPORTED_LANGUAGES), p.keywords]), drop_stopwords=True)
            for p in passages
        ]
        return cls(passages, Bm25(docs))

    def _passage_vectors(self, llm: LLMClient) -> list[list[float]] | None:
        if self.vectors is not None:
            return self.vectors
        if time.monotonic() - self.embed_failed_at < EMBED_RETRY_SECONDS:
            return None
        with self.lock:  # one thread embeds the passages; the others wait for the result
            if self.vectors is None:
                try:
                    self.vectors = llm.embed([_embed_text(p) for p in self.passages], query=False)
                except LLMError as exc:
                    logger.warning("Ask Anything: passage embeddings unavailable (%s); keyword ranking only.", exc)
                    self.embed_failed_at = time.monotonic()
        return self.vectors

    def search(self, question: str, top_k: int, llm: LLMClient | None = None) -> list[Passage]:
        query = set(tokens(question, drop_stopwords=True))
        rankings: list[list[int]] = []

        keyword_scores = self.bm25.scores(query) if query else []
        keyword_rank = sorted((i for i, s in enumerate(keyword_scores) if s > 0), key=lambda i: -keyword_scores[i])
        if keyword_rank:
            rankings.append(keyword_rank)

        vectors = self._passage_vectors(llm) if llm else None
        if vectors:
            try:
                query_vector = llm.embed([question], query=True)[0]
                similarity = [_cosine(query_vector, v) for v in vectors]
                rankings.append(sorted(range(len(vectors)), key=lambda i: -similarity[i]))
            except LLMError as exc:
                logger.warning("Ask Anything: question embedding failed (%s); keyword ranking only.", exc)

        fused: dict[int, float] = {}
        for ranking in rankings:
            for rank, i in enumerate(ranking):
                fused[i] = fused.get(i, 0.0) + 1.0 / (RRF_K + rank + 1)
        best = sorted(fused, key=lambda i: -fused[i])[:top_k]
        return [self.passages[i] for i in best]


# One index per content version: an admin edit changes the passages, so the fingerprint changes.
_cache: dict[str, KnowledgeIndex] = {}
_cache_lock = threading.Lock()


def _fingerprint(passages: list[Passage]) -> str:
    h = hashlib.sha256()
    for p in passages:
        h.update(p.id.encode())
        for lang in SUPPORTED_LANGUAGES:
            h.update(pick(p.text, lang).encode())
            h.update(pick(p.source, lang).encode())
        h.update(p.keywords.encode())
    return h.hexdigest()


def get_index() -> KnowledgeIndex:
    passages = build_passages()
    key = _fingerprint(passages)
    with _cache_lock:
        index = _cache.get(key)
        if index is None:
            _cache.clear()
            index = _cache[key] = KnowledgeIndex.build(passages)
        return index
