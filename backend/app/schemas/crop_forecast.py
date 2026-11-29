from pydantic import BaseModel


class CropHistoryPoint(BaseModel):
    year: int
    value: float


class CropForecastItem(BaseModel):
    crop_id: str
    label: str
    unit: str
    history: list[CropHistoryPoint]
    low: float
    high: float
    target_year: int
    n_years: int


class CropForecastPage(BaseModel):
    items: list[CropForecastItem]
