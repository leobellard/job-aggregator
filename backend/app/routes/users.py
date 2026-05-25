from fastapi import APIRouter

router = APIRouter(prefix="/users", tags=["users"])


@router.patch("/me")
def update_me():
    # TODO: update preferred_countries, preferred_stack
    pass
