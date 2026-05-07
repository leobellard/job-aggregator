from fastapi import APIRouter

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/register", status_code=201)
def register():
    pass

@router.post("/login")
def login():
    pass

@router.post("/logout", status_code=204)
def logout():
    pass

@router.get("/me")
def me():
    pass