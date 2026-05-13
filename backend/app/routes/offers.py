from fastapi import APIRouter

router = APIRouter(prefix="/offers", tags=["offers"])


@router.get("")
def list_offers():
    # TODO: filters (q, countries, contract_type, remote_type, salary) + pagination
    pass


@router.get("/{offer_id}")
def get_offer(offer_id: str):
    # TODO: return offer detail or 404
    pass
