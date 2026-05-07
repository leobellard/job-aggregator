from fastapi import APIRouter

router = APIRouter(prefix="/users", tags=["users"])

@router.patch("/me")
def update_me():
    pass