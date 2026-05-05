from app.database import Base, engine
from app.models import user

Base.metadata.create_all(bind=engine) #beh il créera toute les tables EXISTANTEEEEEE de la db