from fastapi import FastAPI, Request, Depends, HTTPException
from fastapi.responses import JSONResponse #le fastAPI framework pour la création de API RESTFUL haute perf
from fastapi.middleware.cors import CORSMiddleware
from fastapi_csrf_protect import CsrfProtect #protège paket JSON contre attak XCSRF
from fastapi_csrf_protect.exceptions import CsrfProtectError
from slowapi.errors import RateLimitExceeded #beh limite le débit grace a des fonctionnalité
from prometheus_fastapi_instrumentator import Instrumentator #track automatikment les perf clès
from app.routes import auth, offers, users, admin
from app.api_security import SecureHeadersMiddleware, limiter, logger

# instance de l'app
app = FastAPI(title="PLIM Europe", version="0.1.0", description="API for PLIM Europe job offers platform")


# principe de CORS permet à notre API d'être appelé depuis d'autre domaine secur
app.add_middleware(CORSMiddleware,
    # en gros le front peut uniquement l'appeler
    allow_origins=["http://localhost:3000"],
    
    # donne l'envoie de cookie et d'authen util pour le JWT
    allow_credentials=True,
    
    # autorise tout le CRUD
    allow_methods=["*"],
    
    # autorise tout les header HTTP
    allow_headers=["*"],
)

app.add_middleware(SecureHeadersMiddleware)


# cet limite se rattachera au FastAPI
app.state.limiter = limiter


# principe monitoring Prometheus FastAPI expose les métriques qui seront sur /metrics
Instrumentator().instrument(app).expose(app, endpoint="/metrics", include_in_schema=False)


# gère les erreur CSRF de l'API 
@app.exception_handler(CsrfProtectError)
async def csrf_exception_handler(request: Request, exc: CsrfProtectError):
    logger.warning(f"CSRF error: {exc.message}")
    
    # client reçoit une erreur nous son erreur++
    return JSONResponse(status_code=exc.status_code, content={"detail": exc.message})


# si limite de requete dépassé, la réponse varie
@app.exception_handler(RateLimitExceeded)
async def rate_limit_handler(request: Request, exc: RateLimitExceeded):
    return JSONResponse(status_code=429, content={"detail": "Trop de requêtes, réessaie plus tard."})

app.include_router(auth.router)
app.include_router(offers.router)
app.include_router(users.router)
app.include_router(admin.router)

@app.on_event("startup")
def init_db():
    from app.database_call import Base, engine
    
    # Se base sur les table déjà existante
    Base.metadata.create_all(bind=engine)

@app.get("/health")
def health():
    return {"status": "ok"}