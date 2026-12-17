"""Forecast wording shared by the Weather menu (presenters) and Ask Anything (knowledge_service),
so a typed weather question is answered from exactly the text the Weather button shows."""
from datetime import date

from app.i18n import pick, t
from app.services.weather_service import WeatherReport


def day_label(day: date, lang: str) -> str:
    delta = (day - date.today()).days
    if delta == 0:
        return t("today", lang)
    if delta == 1:
        return t("tomorrow", lang)
    return t(f"weekday_{day.weekday()}", lang)


def short_date(day: date, lang: str) -> str:
    return f"{day.day:02d} {t(f'month_{day.month}', lang)}"


def forecast_text(report: WeatherReport, lang: str) -> str:
    """Header, one line per day and the farm advice."""
    lines = [t("weather_header", lang, district=pick(report.district.name, lang))]
    for d in report.days:
        lines.append(
            t(
                "weather_day",
                lang,
                day=day_label(d.date, lang),
                date=short_date(d.date, lang),
                condition=t(f"cond_{d.condition}", lang),
                temp_min=round(d.temp_min_c),
                temp_max=round(d.temp_max_c),
                rain=round(d.rain_mm),
                wind=round(d.wind_kmh),
            )
        )
    advice = " ".join(t(key, lang) for key in report.advice_keys)
    return "\n".join(lines) + "\n\n" + t("weather_advice", lang, advice=advice)
