from app.database import Base
from sqlalchemy.sql import func
from sqlalchemy import create_engine
from sqlalchemy.orm import relationship
from sqlalchemy import ForeignKey, Table
from sqlalchemy.orm import sessionmaker, declarative_base
from sqlalchemy import Column, Integer, String, TIMESTAMP

DATABASE_URL = "postgresql://user:password@database:5432/jobdb"

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
base = declarative_base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    firstname = Column(String, nullable=True)
    lastname = Column(String, nullable=True)
    email = Column(String, unique=True, nullable=True)
    password = Column(String, nullable=True)
    city = Column(String, nullable=True)
    created_at = Column(TIMESTAMP, server_default=func.now())


user_skills = Table(
    "user_skills",
    Base.metadata, # regroupe la structure modèle SQLAlchemy et créer/synchroniser les tables dans la db.
    Column("user_id", Integer, ForeignKey("users.id")),
    Column("skill_id", Integer, ForeignKey("skills.id"))
)














