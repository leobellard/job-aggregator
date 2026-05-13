import uuid

from sqlalchemy import ARRAY, TIMESTAMP, Column, String, func
from sqlalchemy.dialects.postgresql import UUID

from app.core.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    first_name = Column(String(50), nullable=False)
    last_name = Column(String(50), nullable=False)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False, default="user")
    preferred_stack = Column(ARRAY(String), nullable=False, default=list)
    preferred_contract_types = Column(ARRAY(String), nullable=False, default=list)
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now(), nullable=False)
