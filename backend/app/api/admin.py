from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.i18n import pick
from app.database.session import get_db
from app.repositories.farmer_repository import FarmerRepository
from app.schemas.admin import AdminLoginRequest, AdminLoginResponse, ContentPayload
from app.schemas.crop_forecast import CropForecastItem, CropForecastPage, CropHistoryPoint
from app.schemas.dashboard import FarmerListItem, FarmerPage
from app.services import content_service, crop_prediction
from app.services.admin_auth import issue_token, password_is_valid, require_admin
from app.services.crop_service import CropService

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.post("/login", response_model=AdminLoginResponse)
def login(body: AdminLoginRequest, settings: Settings = Depends(get_settings)) -> AdminLoginResponse:
    if not password_is_valid(body.password, settings):
        raise HTTPException(status_code=401, detail="Incorrect password")
    token, expires_at = issue_token(settings)
    return AdminLoginResponse(token=token, expires_at=expires_at)


@router.get("/content/{filename}", response_model=ContentPayload, dependencies=[Depends(require_admin)])
def get_content(filename: str) -> ContentPayload:
    return ContentPayload(content=content_service.read(filename))


@router.put("/content/{filename}", response_model=ContentPayload, dependencies=[Depends(require_admin)])
def put_content(filename: str, body: ContentPayload) -> ContentPayload:
    content_service.write(filename, body.content)
    return ContentPayload(content=content_service.read(filename))


@router.get("/farmers", response_model=FarmerPage, dependencies=[Depends(require_admin)])
def farmers(
    offset: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    q: str = Query(default="", max_length=60, description="Farmer id prefix, district, channel or language"),
    db: Session = Depends(get_db),
) -> FarmerPage:
    rows, total = FarmerRepository(db).list_page(offset, limit, q)
    items = [
        FarmerListItem(
            farmer_id=str(f.farmer_id),
            channel=f.channel,
            language=f.language,
            district=f.district,
            usage_consent=f.usage_consent,
            weekly_updates=f.weekly_updates,
            created_at=f.created_at,
            updated_at=f.updated_at,
        )
        for f in rows
    ]
    return FarmerPage(items=items, total=total, offset=offset, limit=limit)


@router.get("/crop-forecast", response_model=CropForecastPage, dependencies=[Depends(require_admin)])
def crop_forecast() -> CropForecastPage:
    """History + next-season forecast for the crops with enough real price data to model
    (wheat, cotton, sugarcane) - see app/services/crop_prediction.py."""
    crops = {c.id: c for c in CropService().crops()}
    items = []
    for crop_id, crop in crops.items():
        f = crop_prediction.forecast(crop_id)
        if f is None:
            continue
        points = crop_prediction.history(crop_id)
        items.append(
            CropForecastItem(
                crop_id=crop_id,
                label=pick(crop.name, "en"),
                unit=pick(crop.unit, "en"),
                history=[CropHistoryPoint(year=year, value=value) for year, value in points],
                low=f.low,
                high=f.high,
                target_year=f.target_year,
                n_years=f.n_years,
            )
        )
    return CropForecastPage(items=items)
