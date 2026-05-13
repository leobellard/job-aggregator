from fastapi import APIRouter

router = APIRouter(prefix="/admin", tags=["admin"])


@router.post("/ingest", status_code=202)
def trigger_ingestion():
    # TODO: admin only, lance le pipeline en background
    pass


@router.patch("/offers/{offer_id}")
def moderate_offer(offer_id: str):
    # TODO: admin only, toggle is_active / is_duplicate
    pass


@router.get("/users")
def list_users():
    # TODO: admin only, liste paginée des users
    pass
