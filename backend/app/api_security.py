from loguru import logger
from slowapi import Limiter
from fastapi.responses import JSONResponse
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from fastapi_csrf_protect import CsrfProtect
from pydantic import BaseModel, EmailStr, constr
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.base import BaseHTTPMiddleware
from fastapi_csrf_protect.exceptions import CsrfProtectError
from prometheus_fastapi_instrumentator import Instrumentator
from fastapi import FastAPI, Request, Response, Depends, HTTPException


logger.add("logs/api.log", rotation="1 week", retention="4 weeks", level="INFO") # configure un fichier de logs avec rotation et durée de conservation. histoire de ne pas garder la même valeur
logger.add("logs/audit.log", rotation="1 week", retention="4 weeks", level="INFO", filter=lambda record: record["extra"].get("audit") == True) # ici ça enregistre les log dans un file spécifik avec une rotation et une rétention(conservation/stockage/purge)
app = FastAPI() #instance principale de l'app
Instrumentator().instrument(app).expose(app, endpoint="/metrics", include_in_schema=False) # ajoute le principe de monitoring Prometheus au FastAPI et expose les métriques qui seront logiquement sur /metrics

origins = [
    "http://localhost",
    "http://localhost:3000",
] # autorisation des urls

app.add_middleware(CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
) # principe de CORS permet à notre API d'être appelé depuis d'autre domaine


class SecureHeadersMiddleware(BaseHTTPMiddleware): # à chaque réponse API -/il ajoute des en-tete sécurisé
    async def dispatch(self, request: Request, call_next):
        response: Response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff" # en-tête HTTP de sécurité indique au navigateur de ne pas effectuer de /sniffing/ MIME (analyse du contenu pour deviner le type de fichier) et respecter strictement le contenu dans le Content-Type.
        response.headers["X-Frame-Options"] = "DENY" # demande au navigateur Web d'interdire strictement le rendu de la page à l'intérieur de tout cadre, iframe, objet ou élément d'intégration, peut importe l'origine
        response.headers["X-XSS-Protection"] = "1; mode=block" # si une attaque type XSS réfléchie est détectée, la page est bloqué entierement
        response.headers["Strict-Transport-Security"] = "max-age=63072000; includeSubDomains; preload" # le Strict Transport Security (HSTS)/ appliquer les connexions HTTPS pour le site Web et ses sous-domaines pendant deux ans
        response.headers["Referrer-Policy"] = "no-referrer" # configure le navigateur pour qu'il n'envoie jamais l'en-tête HTTP lors des requêtes sinon c'est grave
        response.headers["Permissions-Policy"] = "geolocation=(), microphone=()" # configure le navigateur pour bloquer tout script demandant un accès au micro/geolocalisation de l'user/ de manière non autorisé
        return response
app.add_middleware(SecureHeadersMiddleware) #ajoute des headers de sécurité HTTP au site.


class CsrfSettings(BaseModel):
    secret_key: str = "" # remplacer par un vraix key secret pour l'instant c en suspens


@CsrfProtect.load_config # permettra le chargement de la config de protection CSRF(Cross-Site Request Forgery) de l'app
def get_csrf_config():
    return CsrfSettings()


@app.exception_handler(CsrfProtectError) # gère les erreur CSRF de l'API
async def csrf_exception_handler(request: Request, exc: CsrfProtectError):
    logger.warning(f"CSRF error: {exc.message}")
    return JSONResponse(status_code=exc.status_code, content={"detail": exc.message}) #en soi le client reçoit une erreur nous on connait exactement son erreur


limiter = Limiter(key_func=get_remote_address) # prend l'adresse Internet Protocol(IP) du client et lui impose une limite
app.state.limiter = limiter # cet limite se rattachera au FastAPI 

@app.exception_handler(RateLimitExceeded) # si limite de requete dépassé, la réponse varie
async def rate_limit_handler(request: Request, exc: RateLimitExceeded):
    return JSONResponse(
        status_code=429,
        content={"detail": "Trop de requêtes, réessaie plus tard."}
    )


class UserRegister(BaseModel): # c'est le format lors de l'inscription de l'user
    firstname: constr(strip_whitespace=True, min_length=2, max_length=50)
    lastname: constr(strip_whitespace=True, min_length=2, max_length=50)
    email: EmailStr
    password: constr(min_length=8, max_length=128)
    city: constr(strip_whitespace=True, min_length=2, max_length=50)


@app.get("/") # Définit une route HTTP GET sur l’URL
@limiter.limit("5/minute") # nombre de requete max 5 toute les 5 minutes mais on peut faire 10 si trop court 
async def root(): # enregistre un log et renvoie la confirmation de l’état de l’API
    logger.info("Root endpoint hit")
    return {"message": "API sécurisée avec CORS, headers, rate limiting, validation, CSRF et logging"}


@app.post("/register") # définit une route également
@limiter.limit("3/minute")
async def register(user: UserRegister, csrf_protect: CsrfProtect = Depends()):
    try:
        csrf_protect.validate_csrf_in_cookies(csrf_protect.get_csrf_from_headers()) #check le token CSRF présent dans les headers correspond à celui stocké dans les cookie
    except CsrfProtectError as e:
        logger.warning(f"Tentative CSRF: {e.message}")
        raise HTTPException(status_code=403, detail="CSRF token invalide")
    logger.info(f"Nouvelle inscription: {user.email}")
    logger.bind(audit=True).info(f"AUDIT: Création de compte pour {user.email} depuis {user.city}")
    return {"message": "Utilisateur validé et prêt à être enregistré", "user": user.dict(exclude={"password"})}

