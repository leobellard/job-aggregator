from fastapi import FastAPI, Request, Depends, HTTPException
from fastapi.responses import JSONResponse # le fastAPI framework pour la création de API RESTFUL haute perf
from fastapi.middleware.cors import CORSMiddleware
from fastapi_csrf_protect import CsrfProtect # protège nos paket JSON contre les attak XCSRF faire des requete qu'il n'est pas censé
from fastapi_csrf_protect.exceptions import CsrfProtectError
from slowapi.errors import RateLimitExceeded #  beh contrairement au FastAPI ici il limite le débit grace a des fonctionnalité
from prometheus_fastapi_instrumentator import Instrumentator # en gros sa track automatikment les perf clès comme le compte de requete HTTP, historik de latence, la taille des requete/reponse
from app.routes import auth, offers, users, admin
from app.api_security import SecureHeadersMiddleware, limiter, logger

app = FastAPI(title="PLIM Europe", version="0.1.0", description="API for PLIM Europe job offers platform") # instance principale de l'app

app.add_middleware(CORSMiddleware,
    allow_origins=["http://localhost:3000"], # en gros le front peut uniquement l'appeler
    allow_credentials=True, # donne l'envoie de cookie et d'authen util pour le JWT
    allow_methods=["*"], # autorise tout le CRUD
    allow_headers=["*"], # autorise tout les header HTTP
) # principe de CORS permet à notre API d'être appelé depuis d'autre domaine

app.add_middleware(SecureHeadersMiddleware)
app.state.limiter = limiter # cet limite se rattachera au FastAPI
Instrumentator().instrument(app).expose(app, endpoint="/metrics", include_in_schema=False) # ajoute le principe de monitoring Prometheus au FastAPI et expose les métriques qui seront logiquement sur /metrics

@app.exception_handler(CsrfProtectError)  # gère les erreur CSRF de l'API 
async def csrf_exception_handler(request: Request, exc: CsrfProtectError):
    logger.warning(f"CSRF error: {exc.message}")
    return JSONResponse(status_code=exc.status_code, content={"detail": exc.message}) # en soi le client reçoit une erreur nous on connait exactement son erreur

@app.exception_handler(RateLimitExceeded)  # si limite de requete dépassé, la réponse varie
async def rate_limit_handler(request: Request, exc: RateLimitExceeded):
    return JSONResponse(status_code=429, content={"detail": "Trop de requêtes, réessaie plus tard."})

app.include_router(auth.router)
app.include_router(offers.router)
app.include_router(users.router)
app.include_router(admin.router)

@app.on_event("startup")
def init_db():
    from app.database_call import Base, engine
    Base.metadata.create_all(bind=engine) # Se base sur les table déjà existante

@app.get("/health")
def health():
    return {"status": "ok"}