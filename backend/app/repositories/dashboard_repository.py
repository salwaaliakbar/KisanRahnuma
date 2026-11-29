from datetime import datetime

from sqlalchemy import case, func, literal, null, select, union_all
from sqlalchemy.orm import Session

from app.models import FarmerConsent, Feedback, UsageLog


class FarmerStatsRepository:
    """Aggregate counts over farmer_consents. Returns numbers only, never identities."""

    def __init__(self, db: Session) -> None:
        self.db = db

    def total(self) -> int:
        return self.db.scalar(select(func.count()).select_from(FarmerConsent)) or 0

    def created_since(self, since: datetime) -> int:
        return self.db.scalar(select(func.count()).where(FarmerConsent.created_at >= since)) or 0

    def consent_breakdown(self, column) -> dict[bool | None, int]:
        rows = self.db.execute(select(column, func.count()).group_by(column)).all()
        return {value: count for value, count in rows}

    def usage_consent_breakdown(self) -> dict[bool | None, int]:
        return self.consent_breakdown(FarmerConsent.usage_consent)

    def weekly_updates_breakdown(self) -> dict[bool | None, int]:
        return self.consent_breakdown(FarmerConsent.weekly_updates)


class OverviewRepository:
    """The dashboard's numbers in as few database round trips as possible.

    The database can be far from the server (a dev machine in Pakistan talking to Neon in
    Oregon pays ~0.3 s per round trip), so the overview asks for every count in one query
    and every per-service breakdown in another, instead of one query per number.
    """

    def __init__(self, db: Session) -> None:
        self.db = db

    def counts(self, since: datetime) -> dict[str, int]:
        def farmers_where(*conditions):
            return select(func.count()).select_from(FarmerConsent).where(*conditions).scalar_subquery()

        def feedback_where(*conditions):
            return select(func.count()).select_from(Feedback).where(*conditions).scalar_subquery()

        row = self.db.execute(
            select(
                farmers_where().label("total"),
                farmers_where(FarmerConsent.created_at >= since).label("new"),
                select(func.count(func.distinct(UsageLog.farmer_id)))
                .where(UsageLog.created_at >= since)
                .scalar_subquery()
                .label("active"),
                farmers_where(FarmerConsent.usage_consent.is_(True)).label("usage_allowed"),
                farmers_where(FarmerConsent.usage_consent.is_(False)).label("usage_declined"),
                farmers_where(FarmerConsent.usage_consent.is_(None)).label("usage_pending"),
                farmers_where(FarmerConsent.weekly_updates.is_(True)).label("weekly_opt_in"),
                farmers_where(FarmerConsent.weekly_updates.is_(False)).label("weekly_opt_out"),
                feedback_where(Feedback.helpful.is_(True)).label("helpful"),
                feedback_where(Feedback.helpful.is_(False)).label("not_helpful"),
            )
        ).one()
        return {key: int(value or 0) for key, value in row._mapping.items()}

    def per_service(self, services: list[str]) -> tuple[dict[str, int], list[tuple[str, bool, int]]]:
        """Usage count per service, and feedback count per (service, helpful), in one query."""
        usage = (
            select(
                literal("usage").label("kind"),
                UsageLog.service.label("service"),
                null().label("helpful"),
                func.count().label("n"),
            )
            .where(UsageLog.service.in_(services))
            .group_by(UsageLog.service)
        )
        feedback = select(
            literal("feedback").label("kind"),
            Feedback.service.label("service"),
            case((Feedback.helpful.is_(True), 1), else_=0).label("helpful"),
            func.count().label("n"),
        ).group_by(Feedback.service, Feedback.helpful)
        usage_counts: dict[str, int] = {}
        feedback_rows: list[tuple[str, bool, int]] = []
        for kind, service, helpful, n in self.db.execute(union_all(usage, feedback)).all():
            if kind == "usage":
                usage_counts[service] = int(n)
            else:
                feedback_rows.append((service, bool(helpful), int(n)))
        return usage_counts, feedback_rows
