from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import require_admin
from app.models.offer import Offer
from app.models.user import User
from app.services.ingestion.pipeline import run_ingestion_pipeline
from app.services.ingestion.state import ingestion_state

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/ingestion/status")
async def ingestion_status(_: None = Depends(require_admin)):
    return ingestion_state.to_status()


@router.post("/ingest", status_code=202)
async def trigger_ingestion(
    background_tasks: BackgroundTasks,
    _: None = Depends(require_admin),
):
    background_tasks.add_task(run_ingestion_pipeline, max_pages=10)
    return {
        "message": "Ingestion pipeline started in background",
        "status": "running",
        "max_pages": 10,
    }


@router.patch("/offers/{offer_id}")
async def moderate_offer(
    offer_id: str,
    is_active: bool,
    db: Session = Depends(get_db),
    _: None = Depends(require_admin),
):
    """Toggle offer visibility. Used by admins to hide inappropriate or expired offers."""
    offer = db.query(Offer).filter(Offer.id == offer_id).first()

    if not offer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error": "Offer not found", "code": "OFFER_NOT_FOUND"},
        )

    offer.is_active = is_active
    db.commit()

    return {
        "message": f"Offer {'activated' if is_active else 'deactivated'}",
        "offer_id": offer_id,
        "is_active": is_active,
    }


@router.get("/offers")
async def list_all_offers(
    page: int = 0,
    size: int = 20,
    db: Session = Depends(get_db),
    _: None = Depends(require_admin),
):
    """Returns all offers including inactive ones. Admin only."""
    from app.schemas.offers import OffersPageResponse
    total = db.query(Offer).count()
    offers = (
        db.query(Offer)
        .order_by(Offer.posted_at.desc())
        .offset(page * size)
        .limit(size)
        .all()
    )
    return OffersPageResponse(total=total, page=page, size=size, offers=offers)


@router.get("/users")
async def list_users(
    page: int = 0,
    size: int = 50,
    db: Session = Depends(get_db),
    _: None = Depends(require_admin),
):
    """Returns paginated list of all users. Admin only."""
    total = db.query(User).count()
    users = db.query(User).offset(page * size).limit(size).all()

    return {
        "total": total,
        "page": page,
        "size": size,
        "users": [
            {
                "id": str(u.id),
                "email": u.email,
                "role": u.role,
                "first_name": u.first_name,
                "last_name": u.last_name,
                "created_at": u.created_at,
            }
            for u in users
        ],
    }
