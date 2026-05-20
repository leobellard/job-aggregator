import logging

from sqlalchemy.orm import Session

from app.models.offer import Offer

logger = logging.getLogger(__name__)


def save_offers(offers: list[dict], db: Session) -> dict:
    """
    Upsert normalised offer dicts into the offers table.
    Uses external_id as the unique key — re-running ingestion
    updates existing rows instead of creating duplicates.
    """
    if not offers:
        logger.info("save_offers called with empty list — nothing to save")
        return {"inserted": 0, "updated": 0, "total": 0}

    offer_columns = {c.name for c in Offer.__table__.columns}

    inserted = 0
    updated = 0

    for offer_data in offers:
        try:
            existing = db.query(Offer).filter(
                Offer.external_id == offer_data["external_id"]
            ).first()

            if existing:
                for key, value in offer_data.items():
                    if key in offer_columns and key != "id":
                        setattr(existing, key, value)
                updated += 1
            else:
                filtered = {k: v for k, v in offer_data.items() if k in offer_columns}
                db.add(Offer(**filtered))
                inserted += 1

        except Exception as e:
            logger.error(f"Failed to save offer {offer_data.get('external_id')}: {e}")
            continue

    db.commit()

    summary = {"inserted": inserted, "updated": updated, "total": inserted + updated}
    logger.info(
        f"save_offers complete — {inserted} inserted, {updated} updated, "
        f"{len(offers) - inserted - updated} failed"
    )
    return summary
