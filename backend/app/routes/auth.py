from fastapi import APIRouter

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", status_code=201)
def register():
    # TODO: validate payload, hash password, insert user
    pass


@router.post("/login")
def login():
    # TODO: verify credentials, set HttpOnly cookie
    pass


@router.post("/logout", status_code=204)
def logout():
    # TODO: delete cookies
    pass


@router.get("/me")
def me():
    # TODO: decode token, return current user
    pass
