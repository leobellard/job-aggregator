from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel


class OfferResponse(BaseModel):
    id: UUID
    external_id: str
    source: str
    title: str
    description: Optional[str] = None
    company_name: str
    city: Optional[str] = None
    country: Optional[str] = None
    location_display: Optional[str] = None
    contract_type_unified: Optional[str] = None
    remote_type: Optional[str] = None
    salary_min_eur: Optional[int] = None
    salary_max_eur: Optional[int] = None
    original_currency: Optional[str] = None
    salary_min_original: Optional[int] = None
    salary_max_original: Optional[int] = None
    experience_years: Optional[int] = None
    tech_stack: Optional[list] = None
    posted_at: Optional[datetime] = None
    ai_summary: Optional[str] = None
    is_active: bool = True
    eu_work_permit_required: Optional[bool] = None

    model_config = {"from_attributes": True}


class OffersPageResponse(BaseModel):
    total: int
    page: int
    size: int
    offers: list[OfferResponse]
