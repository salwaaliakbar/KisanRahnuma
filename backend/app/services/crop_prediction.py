"""Next-season price forecasts from real historical series (app/data/crop_price_history.json).

That data is annual and thin (see scripts/build_crop_price_history.py for where it comes from
and why) - there is no sub-year seasonality honestly recoverable from it, so this fits a plain
trend model per crop (ARIMA with no seasonal component), not a dressed-up SARIMA. Only crops
with a real multi-year series are covered; crop_service.py falls back to the static placeholder
trend/expected in crop_rates.json for everything else (rice, dates).
"""
import statistics
from dataclasses import dataclass
from functools import lru_cache

from app.services.data_loader import load_json

MIN_YEARS_TO_FORECAST = 5
# A thin series (~15-25 annual points) doesn't support a confident 95% interval; 80% gives a
# usable, honestly-wide range instead of one so narrow or so huge it looks either falsely
# precise or useless.
CONFIDENCE_LEVEL = 0.8


@dataclass(frozen=True)
class CropForecast:
    low: float
    high: float
    target_year: int
    n_years: int
    first_year: int
    last_year: int


# crop id -> how to build its one annual series from crop_price_history.json's "series" entry.
# "blend": prefer the named real-observation series, fill gaps from the named reference series
#          (scaled by their historical ratio). "direct": the named series is used as-is.
_SERIES_CONFIG: dict[str, tuple] = {
    "wheat": ("blend", "market", "government"),
    "sugarcane": ("blend", "market", "government"),
    "cotton": ("direct", "khairpur_seasonal"),
}


@lru_cache
def _history() -> dict:
    return load_json("crop_price_history.json")["series"]


def _blend(observed: list[dict], reference: list[dict]) -> list[tuple[int, float]]:
    """One point per year: the real observation where there is one, else the reference series

    (e.g. the government support/notified price) scaled by the average ratio between the two
    series in years where both exist - better than leaving a gap for the model to ignore.
    """
    observed_by_year = {r["year"]: r["value"] for r in observed}
    reference_by_year = {r["year"]: r["value"] for r in reference}
    ratios = [
        observed_by_year[y] / reference_by_year[y]
        for y in observed_by_year
        if y in reference_by_year and reference_by_year[y]
    ]
    ratio = statistics.fmean(ratios) if ratios else 1.0
    years = sorted(set(observed_by_year) | set(reference_by_year))
    return [
        (y, observed_by_year[y] if y in observed_by_year else reference_by_year[y] * ratio)
        for y in years
    ]


def _series_for(crop_id: str) -> list[tuple[int, float]] | None:
    config = _SERIES_CONFIG.get(crop_id)
    series = _history().get(crop_id)
    if config is None or not series:
        return None
    if config[0] == "direct":
        return [(r["year"], r["value"]) for r in series.get(config[1], [])]
    observed, reference = series.get(config[1], []), series.get(config[2], [])
    return _blend(observed, reference)


def _linear_trend_forecast(values: list[float]) -> tuple[float, float, float]:
    """Fallback when ARIMA doesn't converge (common with ~15-25 point series): a least-squares
    trend line plus a residual-based interval, which degrades gracefully instead of crashing."""
    n = len(values)
    xs = list(range(n))
    mean_x, mean_y = statistics.fmean(xs), statistics.fmean(values)
    variance_x = sum((x - mean_x) ** 2 for x in xs) or 1.0
    slope = sum((x - mean_x) * (y - mean_y) for x, y in zip(xs, values)) / variance_x
    intercept = mean_y - slope * mean_x
    point = slope * n + intercept
    residuals = [y - (slope * x + intercept) for x, y in zip(xs, values)]
    spread = statistics.pstdev(residuals) * 1.28 if n > 2 else point * 0.15  # ~80% either side
    return point, max(point - spread, 0.0), point + spread


def _fit_forecast(values: list[float]) -> tuple[float, float, float]:
    """One-step-ahead (point, low, high), by ARIMA(1,1,0) where it converges to something sane,
    otherwise the linear-trend fallback above."""
    try:
        from statsmodels.tsa.arima.model import ARIMA

        fit = ARIMA(values, order=(1, 1, 0)).fit()
        result = fit.get_forecast(1)
        point = float(result.predicted_mean[0])
        low, high = (float(v) for v in result.conf_int(alpha=1 - CONFIDENCE_LEVEL)[0])
        if low < high and point > 0:
            return point, max(low, 0.0), high
    except Exception:  # noqa: BLE001 - any numerical failure on a tiny series falls back below
        pass
    return _linear_trend_forecast(values)


def history(crop_id: str) -> list[tuple[int, float]]:
    """The annual series this crop's forecast is built from (empty if it isn't covered)."""
    return _series_for(crop_id) or []


def forecast(crop_id: str) -> CropForecast | None:
    """None when this crop has no real historical series to forecast from."""
    points = _series_for(crop_id)
    if points is None or len(points) < MIN_YEARS_TO_FORECAST:
        return None
    years = [p[0] for p in points]
    point, low, high = _fit_forecast([p[1] for p in points])
    return CropForecast(
        low=round(low, -1),
        high=round(high, -1),
        target_year=max(years) + 1,
        n_years=len(points),
        first_year=min(years),
        last_year=max(years),
    )
