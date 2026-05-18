import os
from fastapi.responses import JSONResponse # FastAPI framework used for the creation of API RESTFUL high performance
from slowapi.errors import RateLimitExceeded # beh limite le débit grace a des fonctionnalité
from app.routes import auth, offers, users, admin
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, Request, Depends, HTTPException
from fastapi_csrf_protect.exceptions import CsrfProtectError
from prometheus_fastapi_instrumentator import Instrumentator # track automatikment les perf clès
from fastapi.middleware.httpsredirect import HTTPSRedirectMiddleware
from app.core.security import SecureHeadersMiddleware, limiter, logger


# instance de l'app
app = FastAPI(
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


# principe de CORS permet à notre API d'être appelé depuis d'autre domaine secur
app.add_middleware(CORSMiddleware,
    # en gros le front peut uniquement l'appeler
    allow_origins=[os.environ.get("BACKEND_CORS_ORIGINS", "http://localhost:3000")],
    # donne l'envoie de cookie et d'authen util pour le JWT
    allow_credentials=True,
    # autorise tout le CRUD
    allow_methods=["*"],
    # autorise tout les header HTTP
    allow_headers=["*"],
)

app.add_middleware(HTTPSRedirectMiddleware)
app.add_middleware(SecureHeadersMiddleware)
# cet limite se rattachera au FastAPI
app.state.limiter = limiter
# principe monitoring Prometheus FastAPI expose les métriques qui seront sur /metrics
Instrumentator().instrument(app).expose(app, endpoint="/metrics", include_in_schema=False)


@app.exception_handler(CsrfProtectError)
async def csrf_exception_handler(request: Request, exc: CsrfProtectError):
    logger.warning(f"CSRF error: {exc.message}")
    # client reçoit une erreur nous son erreur++
    return JSONResponse(status_code=exc.status_code, content={"detail": exc.message})


# si limite de requete dépassé, la réponse varie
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


app.include_router(auth.router)
app.include_router(offers.router)
app.include_router(users.router)
app.include_router(admin.router)


@app.lifespan("startup")
def init_db():
    from app.models import Offer, User  # noqa: F401 — registers models on Base
    from app.core.database import Base, engine
    Base.metadata.create_all(bind=engine)

@app.get("/health", responses={200: {"description": "Service opérationnel"}})
def health():
    return {"status": "ok"}