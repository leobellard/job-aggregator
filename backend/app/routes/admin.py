from fastapi import APIRouter

router = APIRouter(prefix="/admin", tags=["admin"])

@router.post("/ingest", status_code=202)
def trigger_ingestion():
    pass

@router.patch("/offers/{offer_id}")
def moderate_offer(offer_id: str):
    pass

@router.get("/users")
def list_users():
    pass