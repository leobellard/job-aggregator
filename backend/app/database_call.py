import os
import bcrypt
from dotenv import load_dotenv
from sqlalchemy.sql import func
from sqlalchemy.orm import sessionmaker, declarative_base
from sqlalchemy import create_engine, Column, Integer, String, TIMESTAMP, ForeignKey, Table

load_dotenv()
Base = declarative_base()

DB_USER = os.getenv("DB_USER")
DB_PASSWORD = os.getenv("DB_PASSWORD")
DB_HOST = os.getenv("DB_HOST")
DB_PORT = os.getenv("DB_PORT")
DB_NAME = os.getenv("DB_NAME")


DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://monuser:monmotdepasse@localhost:5432/jobdb"
)

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)


# on reprend juste notre table quoi
class User(Base): 
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    firstname = Column(String, nullable=True)
    lastname = Column(String, nullable=True)
    email = Column(String, unique=True, nullable=True)
    password = Column(String, nullable=True)
    city = Column(String, nullable=True)
    created_at = Column(TIMESTAMP, server_default=func.now())


class Skill(Base):
    __tablename__ = "skills"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=True)


user_skills = Table(
    "user_skills",
    
    # regroupe la structure modèle SQLAlchemy et créer/synchroniser les tables dans la db.
    Base.metadata,
    Column("user_id", Integer, ForeignKey("users.id")),
    Column("skill_id", Integer, ForeignKey("skills.id"))
)


def create_user(session, firstname, lastname, email, password, city):
    hashed_pw = bcrypt.hashpw(password.encode(), bcrypt.gensalt())
    user = User(
        firstname=firstname,
        lastname=lastname,
        email=email,
        password=hashed_pw.decode(),
        city=city
    )
    session.add(user)
    session.commit()
    return user


def verify_password(plain_password, hashed_password):
    return bcrypt.checkpw(plain_password.encode(), hashed_password.encode())
