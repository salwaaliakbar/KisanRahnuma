"""Crop rates, seasonal trend and expected price range.

JsonCropRateProvider serves dummy data (current rate/source/date, still edited by hand through
the admin Crop Prices page). PredictedCropRateProvider layers a real forecast on top of it for
expected price range, for the crops with enough price history - see crop_prediction.py.
"""
from dataclasses import dataclass, replace
from functools import lru_cache
from typing import Protocol

from app.core.config import get_settings
from app.i18n import SUPPORTED_LANGUAGES, LocalizedText, t
from app.services import crop_prediction
from app.services.data_loader import load_json
from app.services.weather_service import District


@dataclass(frozen=True)
class Crop:
    id: str
    name: LocalizedText
    unit: LocalizedText


@dataclass(frozen=True)
class SeasonalTrend:
    summer_avg: float
    winter_avg: float
    note: LocalizedText


@dataclass(frozen=True)
class PriceRange:
    season: LocalizedText
    low: float
    high: float
    basis: LocalizedText


@dataclass(frozen=True)
class CropRateReport:
    crop: Crop
    district: District
    rate: float
    source: LocalizedText
    date: str
    trend: SeasonalTrend
    expected: PriceRange


class CropRateProvider(Protocol):
    def crops(self) -> list[Crop]: ...
    def districts(self) -> list[District]: ...
    def report(self, crop_id: str, district_id: str) -> CropRateReport | None: ...


class JsonCropRateProvider:
    def __init__(self, filename: str = "crop_rates.json") -> None:
        self._data = load_json(filename)

    def crops(self) -> list[Crop]:
        return [Crop(c["id"], c["name"], c["unit"]) for c in self._data["crops"]]

    def districts(self) -> list[District]:
        return [District(d["id"], d["name"]) for d in self._data["districts"]]

    def report(self, crop_id: str, district_id: str) -> CropRateReport | None:
        raw = next((c for c in self._data["crops"] if c["id"] == crop_id), None)
        district = next((d for d in self.districts() if d.id == district_id), None)
        if raw is None or district is None or district_id not in raw["rates"]:
            return None
        rate = raw["rates"][district_id]
        return CropRateReport(
            crop=Crop(raw["id"], raw["name"], raw["unit"]),
            district=district,
            rate=rate["rate"],
            source=rate["source"],
            date=rate["date"],
            trend=SeasonalTrend(**raw["trend"]),
            expected=PriceRange(**raw["expected"]),
        )


def _model_price_range(base: PriceRange, f: crop_prediction.CropForecast) -> PriceRange:
    """base's season label is kept as-is (it already names the right crop season); only the
    range and its explanation become the model's, instead of the static placeholder text."""
    basis = {
        lang: t("crop_expected_basis_model", lang, years=f.n_years, first_year=f.first_year, last_year=f.last_year)
        for lang in SUPPORTED_LANGUAGES
    }
    return replace(base, low=f.low, high=f.high, basis=basis)


class PredictedCropRateProvider:
    """Wraps JsonCropRateProvider: keeps its crop/district lists and day-to-day rate/source/date,
    but replaces `expected` with a real forecast for crops with enough price history (wheat,
    cotton, sugarcane). Crops without enough history (rice, dates) keep the static placeholder
    expected range from crop_rates.json, unchanged.
    """

    def __init__(self, json_provider: CropRateProvider | None = None) -> None:
        self._json = json_provider or JsonCropRateProvider()

    def crops(self) -> list[Crop]:
        return self._json.crops()

    def districts(self) -> list[District]:
        return self._json.districts()

    def report(self, crop_id: str, district_id: str) -> CropRateReport | None:
        base = self._json.report(crop_id, district_id)
        f = crop_prediction.forecast(crop_id)
        if base is None or f is None:
            return base
        return replace(base, expected=_model_price_range(base.expected, f))


@lru_cache
def default_crop_rate_provider() -> CropRateProvider:
    """One shared provider per process - model fitting on a few dozen points is milliseconds,
    so (unlike weather) there's no need for a time-based cache on top."""
    if get_settings().crop_rate_provider == "json":
        return JsonCropRateProvider()
    return PredictedCropRateProvider()


class CropService:
    def __init__(self, provider: CropRateProvider | None = None) -> None:
        self.provider = provider or default_crop_rate_provider()

    def crops(self) -> list[Crop]:
        return self.provider.crops()

    def districts(self) -> list[District]:
        return self.provider.districts()

    def get_crop(self, crop_id: str) -> Crop | None:
        return next((c for c in self.crops() if c.id == crop_id), None)

    def get_report(self, crop_id: str, district_id: str) -> CropRateReport | None:
        return self.provider.report(crop_id, district_id)
