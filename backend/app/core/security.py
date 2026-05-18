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
from fastapi.responses import JSONResponse # FastAPI framework used for the creation of API RESTFUL high performance
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded # limit the debit thanks to the fonctionnalities
from fastapi_csrf_protect import CsrfProtect # protect package JSON against attack XCSRF
from pydantic import BaseModel, EmailStr, Field
from fastapi import Depends, HTTPException, status
from fastapi import FastAPI, Request, HTTPException
from starlette.middleware.base import BaseHTTPMiddleware
from fastapi_csrf_protect.exceptions import CsrfProtectError
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

# durée de conservation. histoire de ne pas garder la même valeur
logger.add(
    "logs/api.log",
    rotation="1 week",
    retention="4 weeks",
    level="INFO"
)

# enregistre les log avec une rotation et une rétention(conservation/stockage/purge)
logger.add(
    "logs/audit.log",
    rotation="1 week",
    retention="4 weeks",
    level="INFO",
    filter=lambda record: record["extra"].get("audit")
)


class SecureHeadersMiddleware(BaseHTTPMiddleware): # chak réponse API il met des en-tete sécurisé
    async def dispatch(self, request: Request, call_next):
        response: Response = await call_next(request)
        # en-tête HTTP sécurité dis au navi de ne pas effectuer de /sniffing/(deviner le type de fichier) et respecter le contenu dans le Content-Type.
        response.headers["X-Content-Type-Options"] = "nosniff"
        # demande au navi Web d'interdire strictement le rendu de la page à l'intérieur de tout cadre, iframe, objet ou élément d'intégration, peut importe l'origine
        response.headers["X-Frame-Options"] = "DENY"
        # si une attaque type XSS réfléchie est détectée, la page est bloqué entierement
        response.headers["X-XSS-Protection"] = "1; mode=block"
        # le Strict Transport Security (HSTS)/ appliquer les connexions HTTPS pour le site Web/sous-domaines pendant deux ans
        response.headers["Strict-Transport-Security"] = "max-age=63072000; includeSubDomains; preload"
        # configure le navi pour qu'il n'envoie jamais l'en-tête HTTP lors des requêtes sinon c'est grave
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        # configure le navi pour bloquer tout script demandant un accès à l'user de manière non autorisé
        response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
        # charge et execute que ce que j’autorise.
        response.headers["Content-Security-Policy"] = (
            "default-src 'self'; "
            "script-src 'self'; "
            "style-src 'self'; "
            "img-src 'self' data:; "
            "object-src 'none'; "
            "frame-ancestors 'none'; "
            "base-uri 'self';"
        )
        # stok ce token de manière secur
        response.set_cookie(key="token", value="jwt", httponly=True, secure=True, samesite="Strict")
        return response


ALLOWED_ORIGIN = os.environ.get("BACKEND_CORS_ORIGINS", "http://localhost:3000")


def check_origin(request: Request):
    origin = request.headers.get("origin", "")
    if origin and origin != ALLOWED_ORIGIN:
        raise HTTPException(status_code=403, detail="Origine non autorisée.")


class CsrfSettings(BaseModel):
    secret_key: str = os.environ.get("JWT_SECRET", "changeme-set-JWT_SECRET-in-env")


# protection CSRF(Cross-Site Request Forgery) de l'app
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
    # constr n'est pas accepté
    firstname: Annotated[str, Field(min_length=2, max_length=50, pattern=r"^[a-zA-ZÀ-ÿ\s\-']+$")]
    # Annotated = attache des info supp à un type en particulier
    lastname: Annotated[str, Field(min_length=2, max_length=50, pattern=r"^[a-zA-ZÀ-ÿ\s\-']+$")]
    email: EmailStr
    # field fait validé ce qu'annoted donne si ça ne respecte pas beh error
    password: Annotated[str, Field(min_length=12, max_length=128, pattern=r"^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&]).+$")]
    city: Annotated[str, Field(min_length=2, max_length=50, pattern=r"^[a-zA-ZÀ-ÿ\s\-']+$")]


secret_key = os.environ.get("JWT_SECRET")
if not secret_key:
    raise ValueError("it must be in environement")

ALGORITHM = os.environ.get("JWT_ALGORITHM", "HS512")
# Expiration du token à 1h peut réduire à voir
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.environ.get("JWT_ACCESS_TOKEN_EXPIRE_MINUTES", 60))
# token reset tout les 1 semaine
REFRESH_TOKEN_EXPIRE_DAYS = int(os.environ.get("JWT_REFRESH_TOKEN_EXPIRE_DAYS", 7))


def create_token(user_id: int, username: str, role: str = "user") -> str:
    # récup le temps actuel réel (util pour token)
    now = datetime.datetime.now(datetime.timezone.utc)
    # de quoi sera composé le jwt
    payload = {
        "user_id": user_id,
        "username": username,
        "role": role,
        "exp": now + datetime.timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES),
        "iat": now,
    }
    return jwt.encode(payload, secret_key, algorithm=ALGORITHM)


# même chose d'au-dessus mais refresh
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

# l'ours(Bearer) permet de lire les signatures(authorisation)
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
