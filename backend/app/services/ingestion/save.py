import logging

from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.models.offer import Offer

logger = logging.getLogger(__name__)


def save_offers(offers: list[dict], db: Session) -> dict:
    if not offers:
        return {"inserted": 0, "updated": 0, "total": 0}

    offer_columns = {c.name for c in Offer.__table__.columns}
    inserted = 0
    updated = 0
    seen = set()

    for offer_data in offers:
        external_id = offer_data.get("external_id")
        if not external_id or external_id in seen:
            continue
        seen.add(external_id)

        try:
            existing = db.query(Offer).filter(Offer.external_id == external_id).first()
            if existing:
                for key, value in offer_data.items():
                    if key in offer_columns and key != "id":
                        setattr(existing, key, value)
                db.commit()
                updated += 1
            else:
                filtered = {k: v for k, v in offer_data.items() if k in offer_columns}
                db.add(Offer(**filtered))
                db.commit()
                inserted += 1
        except IntegrityError:
            db.rollback()
            try:
                existing = db.query(Offer).filter(Offer.external_id == external_id).first()
                if existing:
                    for key, value in offer_data.items():
                        if key in offer_columns and key != "id":
                            setattr(existing, key, value)
                    db.commit()
                    updated += 1
            except Exception as e:
                db.rollback()
                logger.error(f"Failed to update offer {external_id} after conflict: {e}")
        except Exception as e:
            db.rollback()
            logger.error(f"Failed to save offer {external_id}: {e}")

    logger.info(f"save_offers complete — {inserted} inserted, {updated} updated")
    return {"inserted": inserted, "updated": updated, "total": inserted + updated}
