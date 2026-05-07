from fastapi import APIRouter

router = APIRouter(prefix="/offers", tags=["offers"])

@router.get("")
def list_offers():
    pass

@router.get("/{offer_id}")
def get_offer(offer_id: str):
    pass