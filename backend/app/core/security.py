import os
import jwt
import bcrypt
import secrets
import datetime
import requests
from loguru import logger
from slowapi import Limiter
from fastapi import Response
from typing import Annotated
from passlib.context import CryptContext
from fastapi.responses import JSONResponse
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from fastapi_csrf_protect import CsrfProtect # protect package JSON against attack XCSRF
from pydantic import BaseModel, EmailStr, Field
from fastapi import Depends, HTTPException, status
from fastapi import FastAPI, Request, HTTPException
from starlette.middleware.base import BaseHTTPMiddleware
from fastapi_csrf_protect.exceptions import CsrfProtectError
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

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
        # demande au navi Web d'interdire strictement le rendu de la page à l'intérieur de tout cadre, iframe, objet ou élément d'intégration, peut importe l'origine
        response.headers["X-Frame-Options"] = "DENY"
        # si une attaque type XSS réfléchie est détectée, la page est bloqué entierement
        response.headers["X-XSS-Protection"] = "1; mode=block"
        # Strict Transport Security (HSTS)/ apply connexions HTTPS for web-site for 2 years
        response.headers["Strict-Transport-Security"] = "max-age=63072000; includeSubDomains; preload"
        # configure le navi pour qu'il n'envoie jamais l'en-tête HTTP lors des requêtes sinon c'est grave
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        # configure le navi pour bloquer tout script demandant un accès à l'user de manière non autorisé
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
        # stock the token
        response.set_cookie(key="token", value="jwt", httponly=True, secure=True, samesite="Strict")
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


def hash_password(plain_password: str) -> bytes:
    password = plain_password.encode("utf-8")
    salt = bcrypt.gensalt(rounds=12)
    return bcrypt.hashpw(password, salt)


def verify_password(plain_password: str, hashed: bytes) -> bool:
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed)


class UserRegister(BaseModel):
    firstname: Annotated[str, Field(min_length=2, max_length=50, pattern=r"^[a-zA-ZÀ-ÿ\s\-']+$")]
    # Annotated = attache des info supp à un type en particulier
    lastname: Annotated[str, Field(min_length=2, max_length=50, pattern=r"^[a-zA-ZÀ-ÿ\s\-']+$")]
    email: EmailStr
    # field valid what annoted give if not respected, give an error
    password: Annotated[str, Field(min_length=12, max_length=128, pattern=r"^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&]).+$")]
    city: Annotated[str, Field(min_length=2, max_length=50, pattern=r"^[a-zA-ZÀ-ÿ\s\-']+$")]


secret_key = os.environ.get("JWT_SECRET")
if not secret_key:
    raise ValueError("it must be in environement")

ALGORITHM = os.environ.get("JWT_ALGORITHM", "HS512")
# Expiration of token at 1h
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.environ.get("JWT_ACCESS_TOKEN_EXPIRE_MINUTES", 60))
# reset token every 1 week
REFRESH_TOKEN_EXPIRE_DAYS = int(os.environ.get("JWT_REFRESH_TOKEN_EXPIRE_DAYS", 7))


def create_token(user_id: int, username: str, role: str = "user") -> str:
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
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token expiré.")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token invalide.")

# (Bearer) read signatures(authorisation)
bearer_scheme = HTTPBearer()


def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme)) -> dict:
    return decode_token(credentials.credentials)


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
