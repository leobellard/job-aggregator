from app.database_call import Base, engine
from app.models import user

Base.metadata.create_all(bind=engine) #beh il créera toute les tables existante de la db