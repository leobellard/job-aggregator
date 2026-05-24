import os
from contextlib import asynccontextmanager
from fastapi.responses import JSONResponse # FastAPI framework used for the creation of API RESTFUL high performance
from slowapi.errors import RateLimitExceeded # limit the debit thanks to the functionalities
from app.routes import auth, offers, users, admin
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, Request, HTTPException
from fastapi_csrf_protect.exceptions import CsrfProtectError
from prometheus_fastapi_instrumentator import Instrumentator # auto track performance key
from fastapi.middleware.httpsredirect import HTTPSRedirectMiddleware
from app.core.security import SecureHeadersMiddleware, limiter, logger
from app.middleware.error_handler import global_error_handler


@asynccontextmanager
async def lifespan(app: FastAPI):
    from app.models import Offer, User
    from app.core.database import Base, engine
    Base.metadata.create_all(bind=engine)
    yield


# instance of App
app = FastAPI(lifespan=lifespan,
    title="PLIM Europe",
    version="0.1.0",
    description="API for PLIM Europe job offers platform",
    responses={
        200: {"description": "Succès"},
        201: {"description": "Ressource créée avec succès"},
        202: {"description": "Requête acceptée pour traitement"},
        204: {"description": "Aucun contenu"},
        400: {"description": "Requête invalide"},
        404: {"description": "Ressource introuvable"},
        402: {"description": "Paiement requis"},
        403: {"description": "Accès interdit"},
        404: {"description": "Ressource introuvable"},
        405: {"description": "Méthode HTTP non autorisée"},
        406: {"description": "Format non accepté"},
        408: {"description": "Temps de requête dépassé"},
        409: {"description": "Conflit de données"},
        410: {"description": "Ressource supprimée définitivement"},
        413: {"description": "Payload trop volumineux"},
        415: {"description": "Type de média non supporté"},
        418: {"description": "I'm a teapot"},
        422: {"description": "Erreur de validation des données"},
        423: {"description": "Ressource verrouillée"},
        429: {"description": "Trop de requêtes"},
        430: {"description": "Activité suspecte détectée"},
        440: {"description": "Session expirée"},
        444: {"description": "Connexion fermée sans réponse"},
        451: {"description": "Ressource indisponible pour raisons légales"},
        500: {"description": "Erreur interne du serveur"},
        501: {"description": "Fonctionnalité non implémentée"},
        502: {"description": "Mauvaise réponse du serveur distant"},
        503: {"description": "Service temporairement indisponible"},
        504: {"description": "Temps d'attente du serveur dépassé"},
        507: {"description": "Espace de stockage insuffisant"},
    },
)


# Callback the API on others domains secures
app.add_middleware(CORSMiddleware,
    # only front can call
    allow_origins=[os.environ.get("BACKEND_CORS_ORIGINS", "http://localhost:3000")],
    # donne l'envoie de cookie et d'authen util pour le JWT
    allow_credentials=True,
    # authorize all CRUD
    allow_methods=["*"],
    # authorize all header HTTP
    allow_headers=["*"],
)

if os.environ.get("APP_ENV", "development") == "production":
    app.add_middleware(HTTPSRedirectMiddleware)
app.add_middleware(SecureHeadersMiddleware)
# cet limite se rattachera au FastAPI
app.state.limiter = limiter
# principe monitoring Prometheus FastAPI expose les métriques qui seront sur /metrics
Instrumentator().instrument(app).expose(app, endpoint="/metrics", include_in_schema=False)


@app.exception_handler(CsrfProtectError)
async def csrf_exception_handler(request: Request, exc: CsrfProtectError):
    logger.warning(f"CSRF error: {exc.message}")
    # we receive a better error of the client
    return JSONResponse(status_code=exc.status_code, content={"detail": exc.message})


# if request limit is over, response change
@app.exception_handler(RateLimitExceeded)
async def rate_limit_handler(request: Request, exc: RateLimitExceeded):
    return JSONResponse(status_code=429, content={"detail": "Trop de requêtes, réessaie plus tard."})


@app.exception_handler(404)
async def not_found_handler(request: Request, exc: HTTPException):
    return JSONResponse(status_code=404, content={"detail": "Ressource introuvable."})


@app.exception_handler(500)
async def internal_error(request: Request, exc: Exception):
    logger.error(f"Erreur interne: {exc}")
    return JSONResponse(status_code=500, content={"detail": "Erreur interne du serveur."})

app.add_exception_handler(Exception, global_error_handler)

app.include_router(auth.router)
app.include_router(offers.router)
app.include_router(users.router)
app.include_router(admin.router)


@app.lifespan("startup")
def init_db():
    from app.models import Offer, User
    from app.core.database import Base, engine
    from app.services.summarizer import init_model
    Base.metadata.create_all(bind=engine)
    init_model()

@app.get("/health", responses={200: {"description": "Service opérationnel"}})
def health():
    return {"status": "ok"}