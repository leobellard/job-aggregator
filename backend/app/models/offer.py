import uuid

from sqlalchemy import ARRAY, TIMESTAMP, Boolean, Column, Integer, String, Text, func
from sqlalchemy.dialects.postgresql import UUID

from app.core.database import Base


class Offer(Base):
    __tablename__ = "offers"

    # Identity
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    external_id = Column(String(255), unique=True, nullable=False, index=True)
    source = Column(String(50), nullable=False, default="welovedevs")

    # Core fields
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    company_name = Column(String(255), nullable=False)

    # Location
    city = Column(String(100), nullable=True)
    country = Column(String(2), nullable=True)
    location_display = Column(String(255), nullable=True)

    # Contract & remote
    contract_type_raw = Column(String(50), nullable=True)
    contract_type_unified = Column(String(50), nullable=False)
    remote_type = Column(String(20), nullable=False)

    # Salary
    salary_min_original = Column(Integer, nullable=True)
    salary_max_original = Column(Integer, nullable=True)
    original_currency = Column(String(3), nullable=True)
    salary_min_eur = Column(Integer, nullable=True)
    salary_max_eur = Column(Integer, nullable=True)

    # Experience & skills
    experience_years = Column(Integer, nullable=True)
    tech_stack = Column(ARRAY(String), nullable=False, default=list)

    # Dates
    posted_at = Column(TIMESTAMP(timezone=True), nullable=True)
    updated_at = Column(TIMESTAMP(timezone=True), nullable=True)
    ingested_at = Column(TIMESTAMP(timezone=True), server_default=func.now(), nullable=False)

    # AI fields
    ai_summary = Column(Text, nullable=True)

    # Status
    is_active = Column(Boolean, nullable=False, default=True)
    is_duplicate = Column(Boolean, nullable=False, default=False)
    eu_work_permit_required = Column(Boolean, nullable=True)
