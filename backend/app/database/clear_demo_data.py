"""Remove seeded demo activity (channel == "demo") from the database, keeping real activity.

    python -m app.database.clear_demo_data             # delete demo rows
    python -m app.database.clear_demo_data --dry-run   # show what would be deleted, delete nothing

Mirrors exactly what seed.py's seed() inserts: farmer_consents, conversation_sessions, usage_logs,
feedback and outbound_message_counts rows tagged with the "demo" channel - so the admin dashboard
only ever reflects real farmer activity.

Feedback rows with both farmer_id and session_id null are written when a farmer declined usage
consent (see feedback_service.py) and can't be told apart from real anonymous feedback by data
alone, so they are left untouched; their count is printed as a note instead.
"""
import argparse

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.seed import DEMO_CHANNEL
from app.database.session import SessionLocal
from app.models import ConversationSession, FarmerConsent, Feedback, OutboundMessageCount, UsageLog


def clear_demo_data(db: Session, dry_run: bool = False) -> dict[str, int]:
    demo_farmer_ids = [r[0] for r in db.execute(select(FarmerConsent.farmer_id).where(FarmerConsent.channel == DEMO_CHANNEL))]
    demo_session_ids = [
        r[0] for r in db.execute(select(ConversationSession.id).where(ConversationSession.farmer_id.in_(demo_farmer_ids)))
    ]
    feedback_filter = Feedback.farmer_id.in_(demo_farmer_ids) | Feedback.session_id.in_(demo_session_ids)

    counts = {
        "farmer_consents": len(demo_farmer_ids),
        "conversation_sessions": len(demo_session_ids),
        "usage_logs": db.query(UsageLog).filter(UsageLog.farmer_id.in_(demo_farmer_ids)).count(),
        "feedback": db.query(Feedback).filter(feedback_filter).count(),
        "outbound_message_counts": db.query(OutboundMessageCount).filter(OutboundMessageCount.channel == DEMO_CHANNEL).count(),
        "anonymous_feedback_left_untouched": db.query(Feedback)
        .filter(Feedback.farmer_id.is_(None), Feedback.session_id.is_(None))
        .count(),
    }

    if not dry_run:
        db.query(UsageLog).filter(UsageLog.farmer_id.in_(demo_farmer_ids)).delete(synchronize_session=False)
        db.query(Feedback).filter(feedback_filter).delete(synchronize_session=False)
        db.query(ConversationSession).filter(ConversationSession.farmer_id.in_(demo_farmer_ids)).delete(synchronize_session=False)
        db.query(FarmerConsent).filter(FarmerConsent.channel == DEMO_CHANNEL).delete(synchronize_session=False)
        db.query(OutboundMessageCount).filter(OutboundMessageCount.channel == DEMO_CHANNEL).delete(synchronize_session=False)
        db.commit()

    return counts


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dry-run", action="store_true", help="show counts only, delete nothing")
    args = parser.parse_args()
    with SessionLocal() as db:
        counts = clear_demo_data(db, dry_run=args.dry_run)
    verb = "Would delete" if args.dry_run else "Deleted"
    print(
        f"{verb}: {counts['farmer_consents']} demo farmers, {counts['conversation_sessions']} sessions, "
        f"{counts['usage_logs']} usage logs, {counts['feedback']} feedback rows, "
        f"{counts['outbound_message_counts']} message-count rows."
    )
    if counts["anonymous_feedback_left_untouched"]:
        print(
            f"Note: {counts['anonymous_feedback_left_untouched']} feedback rows have no farmer/session link "
            "(consent was declined) and can't be told apart from real anonymous feedback, so were left alone."
        )
