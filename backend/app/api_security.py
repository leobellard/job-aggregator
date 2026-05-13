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


logger.add("logs/api.log",
        rotation="1 week",
        retention="4 weeks",
        level="INFO") # durée de conservation. histoire de ne pas garder la même valeur
logger.add("logs/audit.log",
        rotation="1 week",
        retention="4 weeks",
        level="INFO",
        filter=lambda record: record["extra"].get("audit")) # ici ça enregistre les log dans un file spécifik avec une rotation et une rétention(conservation/stockage/purge)


class SecureHeadersMiddleware(BaseHTTPMiddleware): # à chaque réponse API -/il ajoute des en-tete sécurisé
    async def dispatch(self, request: Request, call_next):
        response: Response = await call_next(request)
        # en-tête HTTP de sécurité indique au navigateur de ne pas effectuer de /sniffing/ MIME (analyse du contenu pour deviner le type de fichier) et respecter strictement le contenu dans le Content-Type.
        response.headers["X-Content-Type-Options"] = "nosniff"
        
        # demande au navigateur Web d'interdire strictement le rendu de la page à l'intérieur de tout cadre, iframe, objet ou élément d'intégration, peut importe l'origine
        response.headers["X-Frame-Options"] = "DENY"
        
        # si une attaque type XSS réfléchie est détectée, la page est bloqué entierement
        response.headers["X-XSS-Protection"] = "1; mode=block"
        
        # le Strict Transport Security (HSTS)/ appliquer les connexions HTTPS pour le site Web et ses sous-domaines pendant deux ans
        response.headers["Strict-Transport-Security"] = "max-age=63072000; includeSubDomains; preload"
        
        # configure le navigateur pour qu'il n'envoie jamais l'en-tête HTTP lors des requêtes sinon c'est grave
        response.headers["Referrer-Policy"] = "no-referrer"
        
        # configure le navigateur pour bloquer tout script demandant un accès au micro/geolocalisation de l'user/ de manière non autorisé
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