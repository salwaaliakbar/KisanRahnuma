"""Checks an admin-edited content file before it is written to app/data.

The conversation engine trusts these files: a menu label over WhatsApp's limit makes `Option`
raise, a missing translation shows an empty answer, a tenth topic overflows the list message.
Rejecting such content at save time keeps one bad edit from breaking replies for every farmer.
Each problem is returned as a short, human-readable string with its location, so the admin
dashboard can show all of them at once.
"""
import re
from typing import Any

from app.domain.messages import MAX_OPTION_LABEL, MAX_OPTIONS
from app.i18n import SUPPORTED_LANGUAGES

# A topic menu lists every topic plus the Home option, in one WhatsApp list.
MAX_TOPICS = MAX_OPTIONS - 1
ID_PATTERN = re.compile(r"^[a-z0-9][a-z0-9_-]*$")
DATE_PATTERN = re.compile(r"^\d{4}-\d{2}-\d{2}$")


class _Checker:
    def __init__(self) -> None:
        self.problems: list[str] = []

    def add(self, where: str, message: str) -> None:
        self.problems.append(f"{where}: {message}")

    def localized(self, value: Any, where: str, max_len: int | None = None) -> None:
        if not isinstance(value, dict):
            self.add(where, "must have English, Urdu and Sindhi text")
            return
        for lang in SUPPORTED_LANGUAGES:
            text = value.get(lang)
            if not isinstance(text, str) or not text.strip():
                self.add(where, f"{lang} text is missing")
            elif max_len is not None and len(text) > max_len:
                self.add(where, f"{lang} text is {len(text)} characters (WhatsApp allows {max_len})")

    def record_list(self, value: Any, where: str) -> list[dict]:
        if not isinstance(value, list):
            self.add(where, "must be a list")
            return []
        records = [r for r in value if isinstance(r, dict)]
        if len(records) != len(value):
            self.add(where, "every entry must be an object")
        return records

    def ids(self, records: list[dict], where: str) -> None:
        seen: set[str] = set()
        for i, record in enumerate(records):
            rid = record.get("id")
            label = f"{where}[{i}]"
            if not isinstance(rid, str) or not ID_PATTERN.match(rid):
                self.add(label, "id must use lowercase letters, numbers, '-' or '_'")
            elif rid in seen:
                self.add(label, f"id '{rid}' is used twice")
            else:
                seen.add(rid)

    def sections(self, value: Any, where: str) -> None:
        for i, section in enumerate(self.record_list(value, where)):
            self.localized(section.get("heading"), f"{where}[{i}].heading")
            items = section.get("items")
            if not isinstance(items, list) or not items:
                self.add(f"{where}[{i}].items", "needs at least one point")
                continue
            for j, item in enumerate(items):
                self.localized(item, f"{where}[{i}].items[{j}]")


def _info_topics(data: dict, key: str, check: _Checker) -> None:
    topics = check.record_list(data.get(key), key)
    if not topics:
        check.add(key, "needs at least one topic")
    if len(topics) > MAX_TOPICS:
        check.add(key, f"has {len(topics)} topics; a WhatsApp menu fits at most {MAX_TOPICS}")
    check.ids(topics, key)
    for i, topic in enumerate(topics):
        where = f"{key}[{i}] ({topic.get('id', '?')})"
        check.localized(topic.get("label"), f"{where}.label", MAX_OPTION_LABEL)
        check.localized(topic.get("title"), f"{where}.title")
        check.localized(topic.get("summary"), f"{where}.summary")
        check.sections(topic.get("sections", []), f"{where}.sections")
        aliases = topic.get("aliases", [])
        if not isinstance(aliases, list) or not all(isinstance(a, str) and a.strip() for a in aliases):
            check.add(f"{where}.aliases", "must be a list of words")
    intro = data.get("intro")
    if intro is not None:
        if not isinstance(intro, dict):
            check.add("intro", "must be an object")
        else:
            check.localized(intro.get("summary"), "intro.summary")
            check.sections(intro.get("sections", []), "intro.sections")


def _knowledge_base(data: dict, check: _Checker) -> None:
    min_score = data.get("min_score", 2)
    if isinstance(min_score, bool) or not isinstance(min_score, (int, float)) or min_score <= 0:
        check.add("min_score", "must be a positive number")
    sources = data.get("sources", {})
    if not isinstance(sources, dict):
        check.add("sources", "must be an object")
        sources = {}
    for sid, text in sources.items():
        check.localized(text, f"sources.{sid}")
    entries = check.record_list(data.get("entries"), "entries")
    check.ids(entries, "entries")
    for i, entry in enumerate(entries):
        where = f"entries[{i}] ({entry.get('id', '?')})"
        check.localized(entry.get("question"), f"{where}.question")
        check.localized(entry.get("answer"), f"{where}.answer")
        keywords = entry.get("keywords")
        if not isinstance(keywords, dict) or not keywords:
            check.add(f"{where}.keywords", "needs at least one keyword")
        else:
            for word, weight in keywords.items():
                if not word.strip():
                    check.add(f"{where}.keywords", "has an empty keyword")
                if isinstance(weight, bool) or not isinstance(weight, (int, float)) or weight <= 0:
                    check.add(f"{where}.keywords.{word}", "weight must be a positive number")
        source = entry.get("source")
        if isinstance(source, str):
            if source not in sources:
                check.add(f"{where}.source", f"unknown source '{source}'")
        elif source is not None:
            check.localized(source, f"{where}.source")


def _crop_rates(data: dict, check: _Checker) -> None:
    districts = check.record_list(data.get("districts"), "districts")
    check.ids(districts, "districts")
    for i, district in enumerate(districts):
        check.localized(district.get("name"), f"districts[{i}].name", MAX_OPTION_LABEL)
    crops = check.record_list(data.get("crops"), "crops")
    if len(crops) > MAX_TOPICS:
        check.add("crops", f"has {len(crops)} crops; a WhatsApp menu fits at most {MAX_TOPICS}")
    check.ids(crops, "crops")
    for i, crop in enumerate(crops):
        where = f"crops[{i}] ({crop.get('id', '?')})"
        check.localized(crop.get("name"), f"{where}.name", MAX_OPTION_LABEL)
        check.localized(crop.get("unit"), f"{where}.unit")
        rates = crop.get("rates")
        if not isinstance(rates, dict):
            check.add(f"{where}.rates", "must be an object")
            continue
        for district_id, rate in rates.items():
            rwhere = f"{where}.rates.{district_id}"
            if not isinstance(rate, dict):
                check.add(rwhere, "must be an object")
                continue
            value = rate.get("rate")
            if isinstance(value, bool) or not isinstance(value, (int, float)) or value < 0:
                check.add(f"{rwhere}.rate", "must be a number of zero or more")
            if not isinstance(rate.get("date"), str) or not DATE_PATTERN.match(rate["date"]):
                check.add(f"{rwhere}.date", "must be a date (YYYY-MM-DD)")
            check.localized(rate.get("source"), f"{rwhere}.source")


def validate(filename: str, data: Any) -> list[str]:
    """Return every problem found in `data` for `filename`; an empty list means it is safe to save."""
    if not isinstance(data, dict):
        return ["The file must be a JSON object"]
    check = _Checker()
    if filename == "credit_info.json":
        _info_topics(data, "programmes", check)
    elif filename == "certifications.json":
        _info_topics(data, "certifications", check)
    elif filename == "knowledge_base.json":
        _knowledge_base(data, check)
    elif filename == "crop_rates.json":
        _crop_rates(data, check)
    return check.problems
