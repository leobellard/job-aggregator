from fastapi import FastAPI
from app.database_call import Base, engine
from app.routes import auth, offers, users, admin
from fastapi.middleware.cors import CORSMiddleware
from app.database_call import User, create_user, verify_password

app = FastAPI(title="PLIM Europe", version="0.1.0", description="API for PLIM Europe job offers platform")
def init_db():
    Base.metadata.create_all(bind=engine) #beh il créera toute les tables existante de la db


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(offers.router)
app.include_router(users.router)
app.include_router(admin.router)

@app.get("/health")
def health():
    return {"status": "ok"}
