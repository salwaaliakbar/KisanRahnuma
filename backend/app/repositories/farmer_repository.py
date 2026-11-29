import uuid

from sqlalchemy import String, cast, func, or_, select
from sqlalchemy.orm import Session

from app.models import FarmerConsent


_LANGUAGE_NAMES = {"en": "english", "ur": "urdu", "sd": "sindhi"}


class FarmerRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get(self, farmer_id: uuid.UUID) -> FarmerConsent | None:
        return self.db.get(FarmerConsent, farmer_id)

    def list_page(self, offset: int, limit: int, query: str = "") -> tuple[list[FarmerConsent], int]:
        """Newest first. Anonymous fields only (farmer_id, district, language, consent) - no PII.

        `query` matches the start of the farmer id (as shown in the dashboard), or the district,
        channel or language (code or English name, e.g. "ur" or "urdu").
        """
        stmt = select(FarmerConsent)
        q = query.strip().lower()
        if q:
            languages = [code for code, name in _LANGUAGE_NAMES.items() if q in (code, name) or name.startswith(q)]
            conditions = [
                func.lower(cast(FarmerConsent.farmer_id, String)).like(f"{q.replace('-', '')}%"),
                func.lower(FarmerConsent.district).like(f"%{q}%"),
                func.lower(FarmerConsent.channel).like(f"%{q}%"),
            ]
            if languages:
                conditions.append(FarmerConsent.language.in_(languages))
            stmt = stmt.where(or_(*conditions))
        # The total rides along with each row (a window count), so a page is one round trip.
        page = self.db.execute(
            stmt.add_columns(func.count().over().label("total"))
            .order_by(FarmerConsent.created_at.desc(), FarmerConsent.farmer_id)
            .offset(offset)
            .limit(limit)
        ).all()
        if page:
            return [row[0] for row in page], int(page[0][1])
        # Past the last page there are no rows to carry the total, so count separately.
        total = self.db.scalar(select(func.count()).select_from(stmt.subquery())) or 0
        return [], total

    def get_by_ref_hash(self, ref_hash: str) -> FarmerConsent | None:
        return self.db.scalar(select(FarmerConsent).where(FarmerConsent.external_ref_hash == ref_hash))

    def create(self, channel: str, ref_hash: str, language: str) -> FarmerConsent:
        farmer = FarmerConsent(channel=channel, external_ref_hash=ref_hash, language=language)
        self.db.add(farmer)
        self.db.flush()
        return farmer
