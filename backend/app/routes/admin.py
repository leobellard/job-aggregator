from fastapi import APIRouter, BackgroundTasks, Depends

from app.core.security import require_admin
from app.services.ingestion.pipeline import run_ingestion_pipeline

router = APIRouter(prefix="/admin", tags=["admin"])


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
def moderate_offer(offer_id: str, _: None = Depends(require_admin)):
    # TODO: toggle is_active / is_duplicate
    pass


@router.get("/users")
def list_users(_: None = Depends(require_admin)):
    # TODO: paginated user list
    pass
