"""Aggregated, anonymous numbers for the development dashboard."""
import threading
import time
from datetime import timedelta

from sqlalchemy.orm import Session

from app.domain.states import Service
from app.models.common import utcnow
from app.core.config import get_settings
from app.repositories.dashboard_repository import OverviewRepository
from app.repositories.usage_repository import UsageRepository
from app.schemas.dashboard import (
    ConsentStats,
    DashboardSummary,
    FeedbackStats,
    RecentInteraction,
    ServiceFeedback,
    ServiceUsage,
)

FEATURE_SERVICES = [
    Service.WEATHER,
    Service.CROP_RATES,
    Service.CREDIT,
    Service.CERTIFICATIONS,
    Service.ASK_ANYTHING,
]
SERVICE_LABELS = {
    Service.WEATHER: "Weather",
    Service.CROP_RATES: "Crop Rates",
    Service.CREDIT: "Credit Information",
    Service.CERTIFICATIONS: "Certifications",
    Service.ASK_ANYTHING: "Ask Anything",
}


def describe(service: str, action: str, attributes: dict) -> str:
    details = ", ".join(str(v).replace("_", " ").title() for v in attributes.values())
    readable = action.replace("_", " ").capitalize()
    return f"{readable}: {details}" if details else readable


# (window_days, recent_limit) -> (computed at, summary). The overview is read-mostly and a few
# seconds of staleness is fine, so repeat visits skip the database for DASHBOARD_CACHE_SECONDS.
_cache: dict[tuple[int, int], tuple[float, DashboardSummary]] = {}
_cache_lock = threading.Lock()


def clear_summary_cache() -> None:
    with _cache_lock:
        _cache.clear()


class DashboardService:
    def __init__(self, db: Session) -> None:
        self.overview = OverviewRepository(db)
        self.usage = UsageRepository(db)

    def summary(self, window_days: int = 7, recent_limit: int = 12) -> DashboardSummary:
        ttl = get_settings().dashboard_cache_seconds
        key = (window_days, recent_limit)
        if ttl > 0:
            with _cache_lock:
                hit = _cache.get(key)
            if hit and time.monotonic() - hit[0] < ttl:
                return hit[1]
        result = self._compute(window_days, recent_limit)
        if ttl > 0:
            with _cache_lock:
                _cache[key] = (time.monotonic(), result)
        return result

    def _compute(self, window_days: int, recent_limit: int) -> DashboardSummary:
        """Three queries in total: every count, the per-service breakdowns, the recent activity."""
        since = utcnow() - timedelta(days=window_days)
        services = [s.value for s in FEATURE_SERVICES]

        counts = self.overview.counts(since)
        usage_counts, feedback_rows = self.overview.per_service(services)

        usage = sorted(
            (
                ServiceUsage(service=s.value, label=SERVICE_LABELS[s], count=usage_counts.get(s.value, 0))
                for s in FEATURE_SERVICES
            ),
            key=lambda u: u.count,
            reverse=True,
        )

        per_service: dict[str, ServiceFeedback] = {}
        for service, helpful, count in feedback_rows:
            label = SERVICE_LABELS.get(Service(service), service) if service in services else service
            item = per_service.setdefault(service, ServiceFeedback(service=service, label=label, helpful=0, not_helpful=0))
            if helpful:
                item.helpful += count
            else:
                item.not_helpful += count

        recent = [
            RecentInteraction(
                id=str(log.id),
                farmer_ref=str(log.farmer_id)[:8],
                service=log.service,
                service_label=SERVICE_LABELS.get(Service(log.service), log.service),
                description=describe(log.service, log.action, log.attributes or {}),
                created_at=log.created_at,
            )
            for log in self.usage.recent(services, recent_limit)
        ]

        return DashboardSummary(
            window_days=window_days,
            total_farmers=counts["total"],
            new_farmers=counts["new"],
            active_farmers=counts["active"],
            service_usage=usage,
            feedback=FeedbackStats(
                helpful=counts["helpful"],
                not_helpful=counts["not_helpful"],
                by_service=sorted(per_service.values(), key=lambda f: f.helpful + f.not_helpful, reverse=True),
            ),
            consent=ConsentStats(
                usage_allowed=counts["usage_allowed"],
                usage_declined=counts["usage_declined"],
                usage_pending=counts["usage_pending"],
                weekly_opt_in=counts["weekly_opt_in"],
                weekly_opt_out=counts["weekly_opt_out"],
            ),
            recent_interactions=recent,
        )
