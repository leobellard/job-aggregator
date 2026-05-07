from fastapi import FastAPI
from app.database_call import Base, engine
from app.database_call import User, create_user, verify_password

app = FastAPI()
Base.metadata.create_all(bind=engine) #beh il créera toute les tables existante de la db

@app.get("/") 
def root():
    return {"message": "API running right now, mooove"}


