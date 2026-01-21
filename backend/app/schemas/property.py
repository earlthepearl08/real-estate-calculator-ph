from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from uuid import UUID
from decimal import Decimal
from datetime import datetime

class PropertyBase(BaseModel):
    title: str
    description: Optional[str] = None
    price: Decimal
    city: str
    property_category: str
    property_type: str
    market_type: str

class PropertyResponse(PropertyBase):
    id: UUID
    price_per_sqm: Optional[Decimal] = None
    region: Optional[str] = None
    province: Optional[str] = None
    barangay: Optional[str] = None
    bedrooms: Optional[int] = None
    bathrooms: Optional[int] = None
    floor_area_sqm: Optional[Decimal] = None
    lot_area_sqm: Optional[Decimal] = None
    images: Optional[List[str]] = None
    source_site: str
    source_url: str
    scraped_at: datetime

    model_config = ConfigDict(from_attributes=True)

class SearchFilters(BaseModel):
    region: Optional[str] = None
    province: Optional[str] = None
    city: Optional[str] = None
    budget_min: Optional[Decimal] = None
    budget_max: Optional[Decimal] = None
    property_category: Optional[str] = None
    property_type: Optional[str] = None
    market_type: Optional[str] = None
    bedrooms_min: Optional[int] = None
    sort_by: str = "price_asc"
    page: int = 1
    limit: int = 20
