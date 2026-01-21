from sqlalchemy import Column, String, Numeric, Integer, Text, ARRAY, DateTime
from sqlalchemy.dialects.postgresql import UUID
import uuid
import datetime
from app.database import Base

class Property(Base):
    __tablename__ = "properties"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    title = Column(String(500), nullable=False)
    description = Column(Text)
    price = Column(Numeric(15, 2), nullable=False)
    price_per_sqm = Column(Numeric(15, 2))

    # Location
    region = Column(String(100))
    province = Column(String(100))
    city = Column(String(100))
    barangay = Column(String(100))
    address = Column(Text)
    latitude = Column(Numeric(10, 8))
    longitude = Column(Numeric(11, 8))

    # Property details
    property_category = Column(String(50), nullable=False)
    property_type = Column(String(50), nullable=False)
    market_type = Column(String(50), nullable=False)

    bedrooms = Column(Integer)
    bathrooms = Column(Integer)
    floor_area_sqm = Column(Numeric(10, 2))
    lot_area_sqm = Column(Numeric(10, 2))

    # Images & amenities
    images = Column(ARRAY(Text))
    amenities = Column(ARRAY(Text))

    # Source tracking
    source_site = Column(String(100), nullable=False)
    source_url = Column(Text, nullable=False, unique=True)
    source_listing_id = Column(String(100))

    # Timestamps
    scraped_at = Column(DateTime, default=datetime.datetime.utcnow)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)
