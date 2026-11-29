import pytest

from app.services import crop_prediction
from app.services.crop_prediction import _blend, _linear_trend_forecast


def test_forecast_covers_wheat_cotton_and_sugarcane():
    """These three crops have a real multi-year series in crop_price_history.json."""
    for crop_id in ("wheat", "cotton", "sugarcane"):
        f = crop_prediction.forecast(crop_id)
        assert f is not None, f"expected a forecast for {crop_id}"
        assert f.low <= f.high
        assert f.target_year == f.last_year + 1
        assert f.n_years >= crop_prediction.MIN_YEARS_TO_FORECAST


def test_forecast_none_for_crops_without_real_history():
    """Rice and dates aren't in crop_price_history.json: too few real observations to model."""
    assert crop_prediction.forecast("rice") is None
    assert crop_prediction.forecast("dates") is None


def test_forecast_unknown_crop_is_none():
    assert crop_prediction.forecast("saffron") is None


def test_blend_prefers_observed_and_scales_reference_for_gaps():
    observed = [{"year": 2020, "value": 110.0}]
    reference = [{"year": 2019, "value": 100.0}, {"year": 2020, "value": 100.0}, {"year": 2021, "value": 100.0}]
    points = _blend(observed, reference)
    years = [p[0] for p in points]
    values = [p[1] for p in points]
    assert years == [2019, 2020, 2021]
    assert values == pytest.approx([110.0, 110.0, 110.0])


def test_blend_with_no_overlap_uses_reference_unscaled():
    points = _blend([], [{"year": 2019, "value": 50.0}])
    assert points == [(2019, 50.0)]


def test_linear_trend_forecast_extends_an_upward_trend():
    point, low, high = _linear_trend_forecast([100.0, 110.0, 120.0, 130.0, 140.0])
    assert low <= point <= high
    assert 145 < point < 155  # the series climbs by 10 each step
