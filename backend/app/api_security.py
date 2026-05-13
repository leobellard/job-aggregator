from loguru import logger
from slowapi import Limiter
from typing import Annotated
from fastapi.responses import JSONResponse
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from fastapi_csrf_protect import CsrfProtect
from pydantic import BaseModel, EmailStr, Field
from fastapi.middleware.cors import CORSMiddleware
from fastapi import Request, Response, HTTPException
from starlette.middleware.base import BaseHTTPMiddleware
from fastapi_csrf_protect.exceptions import CsrfProtectError
from prometheus_fastapi_instrumentator import Instrumentator

# durée de conservation. histoire de ne pas garder la même valeur
logger.add("logs/api.log",
                            rotation="1 week",
                            retention="4 weeks",
                            level="INFO"
)
# enregistre les log avec une rotation et une rétention(conservation/stockage/purge)
logger.add("logs/audit.log",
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
        response.headers["Referrer-Policy"] = "no-referrer"
        # configure le navi pour bloquer tout script demandant un accès à l'user de manière non autorisé
        response.headers["Permissions-Policy"] = "geolocation=(), microphone=()"
        return response


class CsrfSettings(BaseModel):
    # mettre un clès mais pour l'instant c'est à voir
    secret_key: str = ""

# protection CSRF(Cross-Site Request Forgery) de l'app
@CsrfProtect.load_config
def get_csrf_config():
    return CsrfSettings()
# prend l'adresse (IP) du client et impose une limite
limiter = Limiter(key_func=get_remote_address)


class UserRegister(BaseModel):
    # constr n'est pas accepté
    firstname: Annotated[str, Field(min_length=2, max_length=50, strip_whitespace=True)]
    # Annotated = attache des info supp à un type en particulier
    lastname: Annotated[str, Field(min_length=2, max_length=50, strip_whitespace=True)]
    email: EmailStr
    # field fait validé ce qu'annoted donne si ça ne respecte pas beh error
    password: Annotated[str, Field(min_length=8, max_length=128)]
    city: Annotated[str, Field(min_length=2, max_length=50, strip_whitespace=True)]