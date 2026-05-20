from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.offer import Offer
from app.schemas.offers import OfferResponse, OffersPageResponse

router = APIRouter(prefix="/offers", tags=["offers"])


@router.get("", response_model=OffersPageResponse)
def list_offers(
    page: int = 0,
    size: int = 20,
    q: Optional[str] = None,
    countries: Optional[str] = None,
    contract: Optional[str] = None,
    remote: Optional[str] = None,
    min_salary: Optional[int] = None,
    max_salary: Optional[int] = None,
    stack: Optional[str] = None,
    db: Session = Depends(get_db),
):
    """
    Paginated list of active EU job offers.
    All filters are optional and combinable.
    countries: comma-separated ISO codes e.g. "FR,DE,NL"
    stack: comma-separated tech tags e.g. "Python,Docker"
    """
    query = db.query(Offer).filter(Offer.is_active == True)

    if q:
        query = query.filter(
            Offer.title.ilike(f"%{q}%") | Offer.description.ilike(f"%{q}%")
        )

    if countries:
        country_list = [c.strip().upper() for c in countries.split(",")]
        query = query.filter(Offer.country.in_(country_list))

    if contract:
        query = query.filter(Offer.contract_type_unified == contract.upper())

    if remote:
        query = query.filter(Offer.remote_type == remote.upper())

    if min_salary is not None:
        query = query.filter(Offer.salary_min_eur >= min_salary)

    if max_salary is not None:
        query = query.filter(Offer.salary_max_eur <= max_salary)

    if stack:
        for tech in [s.strip() for s in stack.split(",")]:
            query = query.filter(Offer.tech_stack.contains([tech]))

    total = query.count()
    offers = (
        query.order_by(Offer.posted_at.desc().nullslast())
        .offset(page * size)
        .limit(size)
        .all()
    )

    return OffersPageResponse(total=total, page=page, size=size, offers=offers)


@router.get("/{offer_id}", response_model=OfferResponse)
def get_offer(offer_id: str, db: Session = Depends(get_db)):
    """Returns a single offer by ID or 404."""
    offer = db.query(Offer).filter(
        Offer.id == offer_id, Offer.is_active == True
    ).first()

    if not offer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error": "Offer not found", "code": "OFFER_NOT_FOUND"},
        )

    return offer
