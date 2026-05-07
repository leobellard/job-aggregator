from app.database_call import Base, engine
from app.database_call import user

Base.metadata.create_all(bind=engine) #beh il créera toute les tables existante de la db