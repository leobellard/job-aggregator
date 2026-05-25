import os
import bcrypt
from jose import jwt
from jose.exceptions import JWTError, ExpiredSignatureError
import datetime
from loguru import logger
from slowapi import Limiter
from fastapi import Response, Request, Depends, HTTPException, status
from typing import Annotated
from slowapi.util import get_remote_address
from fastapi_csrf_protect import CsrfProtect
from pydantic import BaseModel, EmailStr, Field, field_validator
from starlette.middleware.base import BaseHTTPMiddleware

# don't stock the same value
logger.add(
    "logs/api.log",
    rotation="1 week",
    retention="4 weeks",
    level="INFO"
)

# saves logs with rotation and retention(conservation/storage/purge)
logger.add(
    "logs/audit.log",
    rotation="1 week",
    retention="4 weeks",
    level="INFO",
    filter=lambda record: record["extra"].get("audit")
)


class SecureHeadersMiddleware(BaseHTTPMiddleware): # each API response, put secure header
    async def dispatch(self, request: Request, call_next):
        response: Response = await call_next(request)
        # Prevents browsers from MIME-sniffing and forces them to respect the declared Content-Type header.
        response.headers["X-Content-Type-Options"] = "nosniff"
        # Prevents the webpage from being displayed inside any frame, iframe, object, or embed element, regardless of origin, blocking all framing attempts.
        response.headers["X-Frame-Options"] = "DENY"
        # If a reflected XSS attack is detected, the page is completely blocked
        response.headers["X-XSS-Protection"] = "1; mode=block"
        # Strict Transport Security (HSTS)/ apply connexions HTTPS for web-site for 2 years
        response.headers["Strict-Transport-Security"] = "max-age=63072000; includeSubDomains; preload"
        # Configure the browser to never send HTTP headers in requests
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        # configure the browser to block all script asking access to the user in an unauthorized way.
        response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
        # load and execute what i authorize
        response.headers["Content-Security-Policy"] = (
            "default-src 'self'; "
            "script-src 'self'; "
            "style-src 'self'; "
            "img-src 'self' data:; "
            "object-src 'none'; "
            "frame-ancestors 'none'; "
            "base-uri 'self';"
        )
        return response


ALLOWED_ORIGIN = os.environ.get("BACKEND_CORS_ORIGINS", "http://localhost:3000")


def check_origin(request: Request):
    origin = request.headers.get("origin", "")
    if origin and origin != ALLOWED_ORIGIN:
        raise HTTPException(status_code=403, detail="Origine non autorisée.")


class CsrfSettings(BaseModel):
    secret_key: str = os.environ.get("JWT_SECRET", "changeme-set-JWT_SECRET-in-env")


# protection CSRF(Cross-Site Request Forgery) of APP
@CsrfProtect.load_config
def get_csrf_config():
    return CsrfSettings()


limiter = Limiter(key_func=get_remote_address)


def hash_password(plain_password: str) -> str:
    salt = bcrypt.gensalt(rounds=12)
    return bcrypt.hashpw(plain_password.encode("utf-8"), salt).decode("utf-8")


def verify_password(plain_password: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed.encode("utf-8"))


class UserRegister(BaseModel):
    firstname: Annotated[str, Field(min_length=2, max_length=50, pattern=r"^[a-zA-ZÀ-ÿ\s\-']+$")]
    lastname: Annotated[str, Field(min_length=2, max_length=50, pattern=r"^[a-zA-ZÀ-ÿ\s\-']+$")]
    email: EmailStr
    password: Annotated[str, Field(min_length=12, max_length=128)]
    city: Annotated[str, Field(min_length=2, max_length=50, pattern=r"^[a-zA-ZÀ-ÿ\s\-']+$")]

    @field_validator("password")
    @classmethod
    def password_complexity(cls, v: str) -> str:
        errors = []
        if not any(c.isupper() for c in v):
            errors.append("one uppercase letter")
        if not any(c.islower() for c in v):
            errors.append("one lowercase letter")
        if not any(c.isdigit() for c in v):
            errors.append("one digit")
        if not any(c in "@$!%*?&" for c in v):
            errors.append("one special character (@$!%*?&)")
        if errors:
            raise ValueError(f"Password must contain at least: {', '.join(errors)}")
        return v


secret_key = os.environ.get("JWT_SECRET")
if not secret_key:
    raise ValueError("it must be in environement")

ALGORITHM = os.environ.get("JWT_ALGORITHM", "HS512")
# Expiration of token at 1h
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.environ.get("JWT_ACCESS_TOKEN_EXPIRE_MINUTES", 60))
# reset token every 1 week
REFRESH_TOKEN_EXPIRE_DAYS = int(os.environ.get("JWT_REFRESH_TOKEN_EXPIRE_DAYS", 7))


def create_token(user_id: str, username: str, role: str = "user") -> str:
    # use real time
    now = datetime.datetime.now(datetime.timezone.utc)
    # composition of jwt
    payload = {
        "user_id": user_id,
        "username": username,
        "role": role,
        "exp": now + datetime.timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES),
        "iat": now,
    }
    return jwt.encode(payload, secret_key, algorithm=ALGORITHM)


# same as above, but refresh the token
def create_refresh_token(user_id: int) -> str:
    now = datetime.datetime.now(datetime.timezone.utc)
    payload = {
        "user_id": user_id,
        "exp": now + datetime.timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS),
        "iat": now,
        "type": "refresh",
    }
    return jwt.encode(payload, secret_key, algorithm=ALGORITHM)


def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, secret_key, algorithms=[ALGORITHM])
    except ExpiredSignatureError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token expiré.")
    except JWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token invalide.")

def get_current_user(request: Request) -> dict:
    token = request.cookies.get("token")
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Non authentifié.")
    return decode_token(token)


def require_role(required_role: str):
    def role_checker(current_user: dict = Depends(get_current_user)) -> dict:
        if current_user.get("role") != required_role:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Accès refusé : droits insuffisants."
            )
        return current_user
    return role_checker


require_admin = require_role("admin")
require_user  = require_role("user")
