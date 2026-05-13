import os
import jwt
import bcrypt
import secrets
import datetime
from passlib.context import CryptContext

def hash_password(plain_password: str) -> bytes:
    password = plain_password.encode("utf-8")
    salt = bcrypt.gensalt(rounds=12)
    return bcrypt.hashpw(password, salt)


def verify_password(plain_password: str, hashed: bytes) -> bool:
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed)


secret_key = os.environ.get("${JWT_SECRET}")
if not secret_key:
    raise ValueError("JWT_SECRET_KEY must be set in environment variables")


def create_token(user_id: str, username: str) -> str:
    now = datetime.datetime.now(datetime.timezone.utc)
    payload = {
        "user_id": user_id,
        "username": username,
        "exp": now + datetime.timedelta(hours=1),
        "iat": now,
    }
    return jwt.encode(payload, secret_key, algorithm="HS512")

def decode_token(token: str) -> dict:
    return jwt.decode(token, secret_key, algorithms=["HS512"])
