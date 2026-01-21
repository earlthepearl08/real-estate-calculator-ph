# Real Estate Affordability Calculator - Coding Plan

A step-by-step guide to building the complete application.

---

## Step 1: Project Initialization

### 1.1 Create Monorepo Structure
```
Real_Estate_Clyde/
├── frontend/          # Next.js app
├── backend/           # Python FastAPI
├── scraper/           # Scraping modules
├── shared/            # Shared types/constants
└── docs/              # Documentation
```

### 1.2 Initialize Frontend (Next.js)
- [ ] Run `npx create-next-app@latest frontend --typescript --tailwind --app`
- [ ] Install dependencies:
  ```bash
  cd frontend
  npm install @supabase/supabase-js @supabase/auth-helpers-nextjs
  npm install @tanstack/react-query axios
  npm install lucide-react class-variance-authority clsx tailwind-merge
  npx shadcn@latest init
  npx shadcn@latest add button input select card dialog toast slider
  ```

### 1.3 Initialize Backend (FastAPI)
- [ ] Create Python virtual environment
  ```bash
  cd backend
  python -m venv venv
  source venv/bin/activate  # or venv\Scripts\activate on Windows
  ```
- [ ] Install dependencies:
  ```bash
  pip install fastapi uvicorn sqlalchemy asyncpg alembic
  pip install pydantic pydantic-settings python-dotenv
  pip install celery redis
  pip install httpx beautifulsoup4 playwright
  playwright install chromium
  ```
- [ ] Create `requirements.txt`

### 1.4 Set Up Supabase
- [ ] Create Supabase project at supabase.com
- [ ] Note down: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `DATABASE_URL`
- [ ] Enable Email/Password and Google OAuth in Auth settings

---

## Step 2: Database Schema & Models

### 2.1 Create Database Tables (Supabase SQL Editor)

```sql
-- Locations table (Philippine regions, provinces, cities)
CREATE TABLE locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  region VARCHAR(100) NOT NULL,
  province VARCHAR(100) NOT NULL,
  city VARCHAR(100) NOT NULL,
  barangay VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Properties table
CREATE TABLE properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(500) NOT NULL,
  description TEXT,
  price DECIMAL(15,2) NOT NULL,
  price_per_sqm DECIMAL(15,2),

  -- Location
  region VARCHAR(100),
  province VARCHAR(100),
  city VARCHAR(100),
  barangay VARCHAR(100),
  address TEXT,
  latitude DECIMAL(10,8),
  longitude DECIMAL(11,8),

  -- Property details
  property_category VARCHAR(50) NOT NULL, -- Residential, Commercial, Land
  property_type VARCHAR(50) NOT NULL,     -- Condo, House & Lot, etc.
  market_type VARCHAR(50) NOT NULL,       -- Pre-selling, RFO

  bedrooms INTEGER,
  bathrooms INTEGER,
  floor_area_sqm DECIMAL(10,2),
  lot_area_sqm DECIMAL(10,2),

  -- Images & amenities
  images TEXT[],
  amenities TEXT[],

  -- Source tracking
  source_site VARCHAR(100) NOT NULL,
  source_url TEXT NOT NULL UNIQUE,
  source_listing_id VARCHAR(100),

  -- Timestamps
  scraped_at TIMESTAMP DEFAULT NOW(),
  listing_date DATE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- User saved searches
CREATE TABLE saved_searches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR(100),
  filters JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- User favorite properties
CREATE TABLE favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  property_id UUID REFERENCES properties(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, property_id)
);

-- Scraper run logs
CREATE TABLE scraper_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_site VARCHAR(100) NOT NULL,
  status VARCHAR(20) NOT NULL, -- running, completed, failed
  properties_found INTEGER DEFAULT 0,
  properties_added INTEGER DEFAULT 0,
  properties_updated INTEGER DEFAULT 0,
  error_message TEXT,
  started_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_properties_price ON properties(price);
CREATE INDEX idx_properties_city ON properties(city);
CREATE INDEX idx_properties_type ON properties(property_type);
CREATE INDEX idx_properties_market ON properties(market_type);
CREATE INDEX idx_properties_source ON properties(source_site);
```

### 2.2 Create Backend Models (SQLAlchemy)

**File: `backend/app/models/property.py`**
```python
from sqlalchemy import Column, String, Numeric, Integer, Text, ARRAY, DateTime
from sqlalchemy.dialects.postgresql import UUID
import uuid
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
```

### 2.3 Create Pydantic Schemas

**File: `backend/app/schemas/property.py`**
```python
from pydantic import BaseModel
from typing import Optional, List
from uuid import UUID
from decimal import Decimal
from datetime import datetime

class PropertyBase(BaseModel):
    title: str
    description: Optional[str]
    price: Decimal
    city: str
    property_category: str
    property_type: str
    market_type: str

class PropertyResponse(PropertyBase):
    id: UUID
    price_per_sqm: Optional[Decimal]
    region: Optional[str]
    province: Optional[str]
    barangay: Optional[str]
    bedrooms: Optional[int]
    bathrooms: Optional[int]
    floor_area_sqm: Optional[Decimal]
    lot_area_sqm: Optional[Decimal]
    images: Optional[List[str]]
    source_site: str
    source_url: str
    scraped_at: datetime

    class Config:
        from_attributes = True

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
```

---

## Step 3: Backend API Development

### 3.1 Project Structure
```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI app entry
│   ├── config.py            # Settings
│   ├── database.py          # DB connection
│   ├── models/
│   │   ├── __init__.py
│   │   └── property.py
│   ├── schemas/
│   │   ├── __init__.py
│   │   ├── property.py
│   │   └── calculator.py
│   ├── routers/
│   │   ├── __init__.py
│   │   ├── properties.py
│   │   ├── search.py
│   │   ├── locations.py
│   │   ├── calculator.py
│   │   └── favorites.py
│   └── services/
│       ├── __init__.py
│       ├── property_service.py
│       └── calculator_service.py
├── requirements.txt
└── .env
```

### 3.2 Main FastAPI App

**File: `backend/app/main.py`**
```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import properties, search, locations, calculator, favorites

app = FastAPI(
    title="Real Estate PH API",
    description="Philippine Real Estate Property Search API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://your-domain.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(search.router, prefix="/api/search", tags=["Search"])
app.include_router(properties.router, prefix="/api/properties", tags=["Properties"])
app.include_router(locations.router, prefix="/api/locations", tags=["Locations"])
app.include_router(calculator.router, prefix="/api/calculator", tags=["Calculator"])
app.include_router(favorites.router, prefix="/api/favorites", tags=["Favorites"])

@app.get("/health")
def health_check():
    return {"status": "healthy"}
```

### 3.3 Search Endpoint

**File: `backend/app/routers/search.py`**
```python
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, or_
from typing import Optional, List
from decimal import Decimal

from app.database import get_db
from app.models.property import Property
from app.schemas.property import PropertyResponse, SearchFilters

router = APIRouter()

@router.post("/", response_model=dict)
async def search_properties(
    filters: SearchFilters,
    db: AsyncSession = Depends(get_db)
):
    query = select(Property)
    conditions = []

    # Location filters
    if filters.region:
        conditions.append(Property.region == filters.region)
    if filters.province:
        conditions.append(Property.province == filters.province)
    if filters.city:
        conditions.append(Property.city == filters.city)

    # Budget filters
    if filters.budget_min:
        conditions.append(Property.price >= filters.budget_min)
    if filters.budget_max:
        conditions.append(Property.price <= filters.budget_max)

    # Property type filters
    if filters.property_category:
        conditions.append(Property.property_category == filters.property_category)
    if filters.property_type:
        conditions.append(Property.property_type == filters.property_type)
    if filters.market_type:
        conditions.append(Property.market_type == filters.market_type)

    # Bedrooms filter
    if filters.bedrooms_min:
        conditions.append(Property.bedrooms >= filters.bedrooms_min)

    if conditions:
        query = query.where(and_(*conditions))

    # Sorting
    if filters.sort_by == "price_asc":
        query = query.order_by(Property.price.asc())
    elif filters.sort_by == "price_desc":
        query = query.order_by(Property.price.desc())
    elif filters.sort_by == "newest":
        query = query.order_by(Property.scraped_at.desc())

    # Pagination
    offset = (filters.page - 1) * filters.limit
    query = query.offset(offset).limit(filters.limit)

    result = await db.execute(query)
    properties = result.scalars().all()

    return {
        "properties": [PropertyResponse.from_orm(p) for p in properties],
        "page": filters.page,
        "limit": filters.limit,
        "total": len(properties)  # TODO: Get actual count
    }
```

### 3.4 Affordability Calculator

**File: `backend/app/routers/calculator.py`**
```python
from fastapi import APIRouter
from pydantic import BaseModel
from decimal import Decimal
from typing import Optional

router = APIRouter()

class LoanCalculationRequest(BaseModel):
    property_price: Decimal
    down_payment_percent: Decimal = Decimal("20")
    loan_term_years: int = 20
    interest_rate: Decimal = Decimal("6.5")  # Annual rate
    loan_type: str = "bank"  # "bank" or "pagibig"

class LoanCalculationResponse(BaseModel):
    property_price: Decimal
    down_payment: Decimal
    loan_amount: Decimal
    monthly_amortization: Decimal
    total_interest: Decimal
    total_payment: Decimal

    # Additional costs
    documentary_stamp_tax: Decimal
    transfer_tax: Decimal
    registration_fee: Decimal
    notarial_fee: Decimal
    total_closing_costs: Decimal

    grand_total: Decimal

@router.post("/loan", response_model=LoanCalculationResponse)
def calculate_loan(request: LoanCalculationRequest):
    price = float(request.property_price)
    dp_percent = float(request.down_payment_percent) / 100
    rate = float(request.interest_rate) / 100 / 12  # Monthly rate
    term = request.loan_term_years * 12  # Months

    # Pag-IBIG rates (simplified)
    if request.loan_type == "pagibig":
        if request.loan_term_years <= 10:
            rate = 0.055 / 12
        elif request.loan_term_years <= 20:
            rate = 0.0625 / 12
        else:
            rate = 0.07 / 12

    down_payment = price * dp_percent
    loan_amount = price - down_payment

    # Monthly amortization formula: M = P * [r(1+r)^n] / [(1+r)^n - 1]
    if rate > 0:
        monthly = loan_amount * (rate * (1 + rate)**term) / ((1 + rate)**term - 1)
    else:
        monthly = loan_amount / term

    total_payment = monthly * term
    total_interest = total_payment - loan_amount

    # Philippine closing costs
    dst = price * 0.015  # Documentary Stamp Tax (1.5%)
    transfer_tax = price * 0.005  # Transfer Tax (~0.5%, varies by LGU)
    registration = price * 0.01  # Registration (~1%)
    notarial = price * 0.01  # Notarial (~1-2%)

    total_closing = dst + transfer_tax + registration + notarial

    return LoanCalculationResponse(
        property_price=Decimal(str(price)),
        down_payment=Decimal(str(round(down_payment, 2))),
        loan_amount=Decimal(str(round(loan_amount, 2))),
        monthly_amortization=Decimal(str(round(monthly, 2))),
        total_interest=Decimal(str(round(total_interest, 2))),
        total_payment=Decimal(str(round(total_payment, 2))),
        documentary_stamp_tax=Decimal(str(round(dst, 2))),
        transfer_tax=Decimal(str(round(transfer_tax, 2))),
        registration_fee=Decimal(str(round(registration, 2))),
        notarial_fee=Decimal(str(round(notarial, 2))),
        total_closing_costs=Decimal(str(round(total_closing, 2))),
        grand_total=Decimal(str(round(down_payment + total_payment + total_closing, 2)))
    )
```

### 3.5 Locations Endpoint

**File: `backend/app/routers/locations.py`**
```python
from fastapi import APIRouter
from typing import List

router = APIRouter()

# Philippine regions and major cities (simplified)
LOCATIONS = {
    "NCR": {
        "Metro Manila": [
            "Makati", "Taguig", "Bonifacio Global City", "Quezon City",
            "Manila", "Pasig", "Mandaluyong", "San Juan", "Pasay",
            "Parañaque", "Las Piñas", "Muntinlupa", "Marikina", "Caloocan"
        ]
    },
    "Region III": {
        "Bulacan": ["Meycauayan", "Marilao", "San Jose del Monte"],
        "Pampanga": ["Angeles City", "San Fernando", "Clark"]
    },
    "Region IV-A": {
        "Cavite": ["Bacoor", "Imus", "Dasmariñas", "Tagaytay", "Silang"],
        "Laguna": ["Santa Rosa", "Calamba", "San Pedro", "Biñan"],
        "Batangas": ["Batangas City", "Lipa", "Tanauan"],
        "Rizal": ["Antipolo", "Cainta", "Taytay"]
    },
    "Region VII": {
        "Cebu": ["Cebu City", "Mandaue", "Lapu-Lapu", "Mactan"]
    },
    "Region XI": {
        "Davao del Sur": ["Davao City"]
    }
}

@router.get("/regions", response_model=List[str])
def get_regions():
    return list(LOCATIONS.keys())

@router.get("/provinces/{region}", response_model=List[str])
def get_provinces(region: str):
    return list(LOCATIONS.get(region, {}).keys())

@router.get("/cities/{region}/{province}", response_model=List[str])
def get_cities(region: str, province: str):
    return LOCATIONS.get(region, {}).get(province, [])

@router.get("/property-types")
def get_property_types():
    return {
        "Residential": ["Condo", "House & Lot", "Townhouse", "Apartment", "Studio"],
        "Commercial": ["Office Space", "Retail Space", "Warehouse", "Building"],
        "Land": ["Residential Lot", "Commercial Lot", "Farm Lot", "Industrial Lot"]
    }

@router.get("/market-types", response_model=List[str])
def get_market_types():
    return ["Pre-selling", "Ready for Occupancy (RFO)"]
```

---

## Step 4: Web Scraper Development

### 4.1 Scraper Structure
```
scraper/
├── __init__.py
├── base_scraper.py      # Abstract base class
├── lamudi_scraper.py    # Lamudi.com.ph scraper
├── hoppler_scraper.py   # Hoppler.com.ph scraper
├── property24_scraper.py
├── utils/
│   ├── __init__.py
│   ├── proxy_manager.py
│   └── data_cleaner.py
├── tasks.py             # Celery tasks
└── config.py
```

### 4.2 Base Scraper Class

**File: `scraper/base_scraper.py`**
```python
from abc import ABC, abstractmethod
from typing import List, Dict, Optional
from playwright.async_api import async_playwright
import asyncio
import random
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class BaseScraper(ABC):
    def __init__(self):
        self.source_site = self.get_source_name()
        self.base_url = self.get_base_url()
        self.delay_range = (2, 5)  # Seconds between requests

    @abstractmethod
    def get_source_name(self) -> str:
        """Return the name of the source site"""
        pass

    @abstractmethod
    def get_base_url(self) -> str:
        """Return the base URL of the site"""
        pass

    @abstractmethod
    async def get_listing_urls(self, page: int = 1) -> List[str]:
        """Get list of property listing URLs from a search page"""
        pass

    @abstractmethod
    async def parse_listing(self, url: str) -> Optional[Dict]:
        """Parse a single property listing page"""
        pass

    async def random_delay(self):
        """Add random delay between requests"""
        delay = random.uniform(*self.delay_range)
        await asyncio.sleep(delay)

    async def scrape_all(self, max_pages: int = 10) -> List[Dict]:
        """Main scraping method"""
        all_properties = []

        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True)
            self.page = await browser.new_page()

            # Set realistic headers
            await self.page.set_extra_http_headers({
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
                "Accept-Language": "en-US,en;q=0.9"
            })

            try:
                for page_num in range(1, max_pages + 1):
                    logger.info(f"Scraping page {page_num} of {self.source_site}")

                    listing_urls = await self.get_listing_urls(page_num)

                    if not listing_urls:
                        logger.info(f"No more listings found on page {page_num}")
                        break

                    for url in listing_urls:
                        try:
                            await self.random_delay()
                            property_data = await self.parse_listing(url)

                            if property_data:
                                property_data["source_site"] = self.source_site
                                property_data["source_url"] = url
                                all_properties.append(property_data)
                                logger.info(f"Scraped: {property_data.get('title', 'Unknown')[:50]}")

                        except Exception as e:
                            logger.error(f"Error scraping {url}: {e}")
                            continue

            finally:
                await browser.close()

        return all_properties
```

### 4.3 Lamudi Scraper Implementation

**File: `scraper/lamudi_scraper.py`**
```python
from base_scraper import BaseScraper
from typing import List, Dict, Optional
from bs4 import BeautifulSoup
import re

class LamudiScraper(BaseScraper):
    def get_source_name(self) -> str:
        return "Lamudi"

    def get_base_url(self) -> str:
        return "https://www.lamudi.com.ph"

    async def get_listing_urls(self, page: int = 1) -> List[str]:
        """Get listing URLs from Lamudi search results"""
        search_url = f"{self.base_url}/buy/?page={page}"

        await self.page.goto(search_url, wait_until="networkidle")
        await self.page.wait_for_selector("[data-listing-id]", timeout=10000)

        content = await self.page.content()
        soup = BeautifulSoup(content, "html.parser")

        urls = []
        for listing in soup.select("[data-listing-id] a[href*='/buy/']"):
            href = listing.get("href")
            if href and "/buy/" in href:
                full_url = href if href.startswith("http") else self.base_url + href
                if full_url not in urls:
                    urls.append(full_url)

        return urls

    async def parse_listing(self, url: str) -> Optional[Dict]:
        """Parse a Lamudi property listing"""
        await self.page.goto(url, wait_until="networkidle")

        content = await self.page.content()
        soup = BeautifulSoup(content, "html.parser")

        try:
            # Title
            title_elem = soup.select_one("h1")
            title = title_elem.text.strip() if title_elem else None

            # Price
            price_elem = soup.select_one("[class*='Price']")
            price_text = price_elem.text.strip() if price_elem else "0"
            price = self.parse_price(price_text)

            # Location
            location_elem = soup.select_one("[class*='Location']")
            location = location_elem.text.strip() if location_elem else ""
            city = self.extract_city(location)

            # Property details
            bedrooms = self.extract_number(soup, "bedroom")
            bathrooms = self.extract_number(soup, "bathroom")
            floor_area = self.extract_area(soup, "floor")
            lot_area = self.extract_area(soup, "lot")

            # Property type detection
            property_type = self.detect_property_type(title, soup)
            market_type = self.detect_market_type(soup)

            # Images
            images = []
            for img in soup.select("[class*='Gallery'] img, [class*='carousel'] img"):
                src = img.get("src") or img.get("data-src")
                if src and "placeholder" not in src:
                    images.append(src)

            # Description
            desc_elem = soup.select_one("[class*='Description']")
            description = desc_elem.text.strip() if desc_elem else None

            return {
                "title": title,
                "description": description,
                "price": price,
                "city": city,
                "region": "NCR",  # Default, should be parsed
                "property_category": "Residential",
                "property_type": property_type,
                "market_type": market_type,
                "bedrooms": bedrooms,
                "bathrooms": bathrooms,
                "floor_area_sqm": floor_area,
                "lot_area_sqm": lot_area,
                "images": images[:10]  # Limit to 10 images
            }

        except Exception as e:
            print(f"Error parsing listing: {e}")
            return None

    def parse_price(self, price_text: str) -> float:
        """Extract numeric price from text like '₱ 5,500,000'"""
        numbers = re.findall(r'[\d,]+', price_text.replace(",", ""))
        if numbers:
            return float(numbers[0].replace(",", ""))
        return 0

    def extract_city(self, location: str) -> str:
        """Extract city from location string"""
        known_cities = ["Makati", "Taguig", "BGC", "Quezon City", "Pasig", "Mandaluyong"]
        for city in known_cities:
            if city.lower() in location.lower():
                return city
        return location.split(",")[0].strip() if location else "Unknown"

    def extract_number(self, soup, keyword: str) -> Optional[int]:
        """Extract number associated with keyword (bedrooms, bathrooms)"""
        for elem in soup.find_all(text=re.compile(keyword, re.I)):
            parent = elem.parent
            numbers = re.findall(r'\d+', parent.text if parent else elem)
            if numbers:
                return int(numbers[0])
        return None

    def extract_area(self, soup, keyword: str) -> Optional[float]:
        """Extract area in sqm"""
        for elem in soup.find_all(text=re.compile(f'{keyword}.*sqm|sqm.*{keyword}', re.I)):
            numbers = re.findall(r'[\d,]+(?:\.\d+)?', elem)
            if numbers:
                return float(numbers[0].replace(",", ""))
        return None

    def detect_property_type(self, title: str, soup) -> str:
        """Detect property type from title/content"""
        title_lower = (title or "").lower()

        if "condo" in title_lower or "condominium" in title_lower:
            return "Condo"
        elif "house" in title_lower and "lot" in title_lower:
            return "House & Lot"
        elif "townhouse" in title_lower:
            return "Townhouse"
        elif "apartment" in title_lower:
            return "Apartment"
        elif "lot" in title_lower:
            return "Residential Lot"
        elif "office" in title_lower:
            return "Office Space"

        return "Condo"  # Default

    def detect_market_type(self, soup) -> str:
        """Detect if pre-selling or RFO"""
        text = soup.get_text().lower()

        if "pre-selling" in text or "preselling" in text:
            return "Pre-selling"
        elif "rfo" in text or "ready for occupancy" in text:
            return "Ready for Occupancy (RFO)"

        return "Ready for Occupancy (RFO)"  # Default
```

### 4.4 Celery Tasks for Scheduled Scraping

**File: `scraper/tasks.py`**
```python
from celery import Celery
from celery.schedules import crontab
import asyncio
from lamudi_scraper import LamudiScraper
from hoppler_scraper import HopplerScraper
import httpx

app = Celery('scraper', broker='redis://localhost:6379/0')

app.conf.beat_schedule = {
    'scrape-lamudi-daily': {
        'task': 'tasks.scrape_lamudi',
        'schedule': crontab(hour=2, minute=0),  # Run at 2 AM daily
    },
    'scrape-hoppler-daily': {
        'task': 'tasks.scrape_hoppler',
        'schedule': crontab(hour=3, minute=0),  # Run at 3 AM daily
    },
}

API_URL = "http://localhost:8000/api/properties/bulk-insert"

@app.task
def scrape_lamudi():
    """Scrape Lamudi and save to database"""
    scraper = LamudiScraper()
    properties = asyncio.run(scraper.scrape_all(max_pages=5))

    # Send to API for database insertion
    response = httpx.post(API_URL, json={"properties": properties})
    return f"Scraped {len(properties)} properties from Lamudi"

@app.task
def scrape_hoppler():
    """Scrape Hoppler and save to database"""
    scraper = HopplerScraper()
    properties = asyncio.run(scraper.scrape_all(max_pages=5))

    response = httpx.post(API_URL, json={"properties": properties})
    return f"Scraped {len(properties)} properties from Hoppler"

@app.task
def scrape_all_sources():
    """Run all scrapers"""
    scrape_lamudi.delay()
    scrape_hoppler.delay()
```

---

## Step 5: Frontend Development

### 5.1 Project Structure
```
frontend/
├── app/
│   ├── layout.tsx           # Root layout with providers
│   ├── page.tsx             # Home page with search
│   ├── properties/
│   │   ├── page.tsx         # Search results
│   │   └── [id]/
│   │       └── page.tsx     # Property detail
│   ├── calculator/
│   │   └── page.tsx         # Affordability calculator
│   ├── favorites/
│   │   └── page.tsx         # Saved properties
│   └── auth/
│       ├── login/page.tsx
│       └── register/page.tsx
├── components/
│   ├── ui/                  # shadcn components
│   ├── SearchForm.tsx
│   ├── PropertyCard.tsx
│   ├── PropertyGrid.tsx
│   ├── LocationPicker.tsx
│   ├── PriceRangeSlider.tsx
│   ├── Calculator.tsx
│   └── Navbar.tsx
├── lib/
│   ├── supabase.ts          # Supabase client
│   ├── api.ts               # API client
│   └── utils.ts
├── hooks/
│   ├── useProperties.ts
│   ├── useLocations.ts
│   └── useAuth.ts
└── types/
    └── index.ts
```

### 5.2 Type Definitions

**File: `frontend/types/index.ts`**
```typescript
export interface Property {
  id: string;
  title: string;
  description?: string;
  price: number;
  price_per_sqm?: number;

  region?: string;
  province?: string;
  city: string;
  barangay?: string;
  address?: string;

  property_category: string;
  property_type: string;
  market_type: string;

  bedrooms?: number;
  bathrooms?: number;
  floor_area_sqm?: number;
  lot_area_sqm?: number;

  images?: string[];
  amenities?: string[];

  source_site: string;
  source_url: string;
  scraped_at: string;
}

export interface SearchFilters {
  region?: string;
  province?: string;
  city?: string;
  budget_min?: number;
  budget_max?: number;
  property_category?: string;
  property_type?: string;
  market_type?: string;
  bedrooms_min?: number;
  sort_by?: string;
  page?: number;
  limit?: number;
}

export interface LoanCalculation {
  property_price: number;
  down_payment: number;
  loan_amount: number;
  monthly_amortization: number;
  total_interest: number;
  total_payment: number;
  documentary_stamp_tax: number;
  transfer_tax: number;
  registration_fee: number;
  notarial_fee: number;
  total_closing_costs: number;
  grand_total: number;
}
```

### 5.3 Search Form Component

**File: `frontend/components/SearchForm.tsx`**
```tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search } from "lucide-react";
import { useLocations } from "@/hooks/useLocations";
import { SearchFilters } from "@/types";

export default function SearchForm() {
  const router = useRouter();
  const { regions, provinces, cities, fetchProvinces, fetchCities } = useLocations();

  const [filters, setFilters] = useState<SearchFilters>({
    region: "",
    province: "",
    city: "",
    budget_min: undefined,
    budget_max: undefined,
    property_category: "",
    property_type: "",
    market_type: "",
  });

  const propertyTypes = {
    Residential: ["Condo", "House & Lot", "Townhouse", "Apartment", "Studio"],
    Commercial: ["Office Space", "Retail Space", "Warehouse"],
    Land: ["Residential Lot", "Commercial Lot", "Farm Lot"],
  };

  useEffect(() => {
    if (filters.region) {
      fetchProvinces(filters.region);
      setFilters((prev) => ({ ...prev, province: "", city: "" }));
    }
  }, [filters.region]);

  useEffect(() => {
    if (filters.region && filters.province) {
      fetchCities(filters.region, filters.province);
      setFilters((prev) => ({ ...prev, city: "" }));
    }
  }, [filters.province]);

  const handleSearch = () => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, String(value));
    });
    router.push(`/properties?${params.toString()}`);
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl">Find Your Property</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Location - Region */}
          <Select
            value={filters.region}
            onValueChange={(value) => setFilters({ ...filters, region: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select Region" />
            </SelectTrigger>
            <SelectContent>
              {regions.map((region) => (
                <SelectItem key={region} value={region}>
                  {region}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Location - City */}
          <Select
            value={filters.city}
            onValueChange={(value) => setFilters({ ...filters, city: value })}
            disabled={!filters.province}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select City" />
            </SelectTrigger>
            <SelectContent>
              {cities.map((city) => (
                <SelectItem key={city} value={city}>
                  {city}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Budget Min */}
          <Input
            type="number"
            placeholder="Min Budget (₱)"
            value={filters.budget_min || ""}
            onChange={(e) =>
              setFilters({ ...filters, budget_min: Number(e.target.value) || undefined })
            }
          />

          {/* Budget Max */}
          <Input
            type="number"
            placeholder="Max Budget (₱)"
            value={filters.budget_max || ""}
            onChange={(e) =>
              setFilters({ ...filters, budget_max: Number(e.target.value) || undefined })
            }
          />

          {/* Property Category */}
          <Select
            value={filters.property_category}
            onValueChange={(value) =>
              setFilters({ ...filters, property_category: value, property_type: "" })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Property Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Residential">Residential</SelectItem>
              <SelectItem value="Commercial">Commercial</SelectItem>
              <SelectItem value="Land">Land</SelectItem>
            </SelectContent>
          </Select>

          {/* Property Type */}
          <Select
            value={filters.property_type}
            onValueChange={(value) => setFilters({ ...filters, property_type: value })}
            disabled={!filters.property_category}
          >
            <SelectTrigger>
              <SelectValue placeholder="Property Type" />
            </SelectTrigger>
            <SelectContent>
              {filters.property_category &&
                propertyTypes[filters.property_category as keyof typeof propertyTypes]?.map(
                  (type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  )
                )}
            </SelectContent>
          </Select>

          {/* Market Type */}
          <Select
            value={filters.market_type}
            onValueChange={(value) => setFilters({ ...filters, market_type: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Market Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Pre-selling">Pre-selling</SelectItem>
              <SelectItem value="Ready for Occupancy (RFO)">Ready for Occupancy (RFO)</SelectItem>
            </SelectContent>
          </Select>

          {/* Search Button */}
          <Button onClick={handleSearch} className="w-full">
            <Search className="mr-2 h-4 w-4" />
            Search Properties
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
```

### 5.4 Property Card Component

**File: `frontend/components/PropertyCard.tsx`**
```tsx
import Image from "next/image";
import Link from "next/link";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, Bed, Bath, Maximize, MapPin } from "lucide-react";
import { Property } from "@/types";

interface PropertyCardProps {
  property: Property;
  onFavorite?: (id: string) => void;
  isFavorited?: boolean;
}

export default function PropertyCard({ property, onFavorite, isFavorited }: PropertyCardProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative h-48">
        <Image
          src={property.images?.[0] || "/placeholder-property.jpg"}
          alt={property.title}
          fill
          className="object-cover"
        />
        <div className="absolute top-2 left-2 flex gap-2">
          <Badge variant={property.market_type === "Pre-selling" ? "default" : "secondary"}>
            {property.market_type}
          </Badge>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-2 right-2 bg-white/80 hover:bg-white"
          onClick={() => onFavorite?.(property.id)}
        >
          <Heart className={`h-5 w-5 ${isFavorited ? "fill-red-500 text-red-500" : ""}`} />
        </Button>
      </div>

      <CardContent className="p-4">
        <div className="text-2xl font-bold text-primary mb-2">
          {formatPrice(property.price)}
        </div>

        <h3 className="font-semibold text-lg line-clamp-2 mb-2">
          {property.title}
        </h3>

        <div className="flex items-center text-muted-foreground mb-3">
          <MapPin className="h-4 w-4 mr-1" />
          <span className="text-sm">{property.city}</span>
        </div>

        <div className="flex gap-4 text-sm text-muted-foreground">
          {property.bedrooms && (
            <div className="flex items-center">
              <Bed className="h-4 w-4 mr-1" />
              {property.bedrooms} BR
            </div>
          )}
          {property.bathrooms && (
            <div className="flex items-center">
              <Bath className="h-4 w-4 mr-1" />
              {property.bathrooms} BA
            </div>
          )}
          {property.floor_area_sqm && (
            <div className="flex items-center">
              <Maximize className="h-4 w-4 mr-1" />
              {property.floor_area_sqm} sqm
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0 flex justify-between">
        <Badge variant="outline">{property.property_type}</Badge>
        <Link href={`/properties/${property.id}`}>
          <Button variant="outline" size="sm">View Details</Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
```

### 5.5 API Client

**File: `frontend/lib/api.ts`**
```typescript
import { Property, SearchFilters, LoanCalculation } from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export async function searchProperties(filters: SearchFilters): Promise<{
  properties: Property[];
  page: number;
  limit: number;
  total: number;
}> {
  const response = await fetch(`${API_BASE}/search`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(filters),
  });

  if (!response.ok) throw new Error("Failed to search properties");
  return response.json();
}

export async function getProperty(id: string): Promise<Property> {
  const response = await fetch(`${API_BASE}/properties/${id}`);
  if (!response.ok) throw new Error("Failed to get property");
  return response.json();
}

export async function getRegions(): Promise<string[]> {
  const response = await fetch(`${API_BASE}/locations/regions`);
  if (!response.ok) throw new Error("Failed to get regions");
  return response.json();
}

export async function getProvinces(region: string): Promise<string[]> {
  const response = await fetch(`${API_BASE}/locations/provinces/${region}`);
  if (!response.ok) throw new Error("Failed to get provinces");
  return response.json();
}

export async function getCities(region: string, province: string): Promise<string[]> {
  const response = await fetch(`${API_BASE}/locations/cities/${region}/${province}`);
  if (!response.ok) throw new Error("Failed to get cities");
  return response.json();
}

export async function calculateLoan(params: {
  property_price: number;
  down_payment_percent: number;
  loan_term_years: number;
  interest_rate: number;
  loan_type: "bank" | "pagibig";
}): Promise<LoanCalculation> {
  const response = await fetch(`${API_BASE}/calculator/loan`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  if (!response.ok) throw new Error("Failed to calculate loan");
  return response.json();
}
```

### 5.6 Supabase Auth Setup

**File: `frontend/lib/supabase.ts`**
```typescript
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";

export const supabase = createClientComponentClient();

export async function signUp(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });
  if (error) throw error;
  return data;
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function signInWithGoogle() {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
    },
  });
  if (error) throw error;
  return data;
}
```

---

## Step 6: Deployment

### 6.1 Frontend Deployment (Vercel)

1. Push code to GitHub
2. Connect to Vercel
3. Set environment variables:
   ```
   NEXT_PUBLIC_API_URL=https://your-backend.railway.app/api
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-key
   ```

### 6.2 Backend Deployment (Railway)

**File: `backend/Procfile`**
```
web: uvicorn app.main:app --host 0.0.0.0 --port $PORT
worker: celery -A scraper.tasks worker --loglevel=info
beat: celery -A scraper.tasks beat --loglevel=info
```

**File: `backend/railway.toml`**
```toml
[build]
builder = "nixpacks"

[deploy]
startCommand = "uvicorn app.main:app --host 0.0.0.0 --port $PORT"
healthcheckPath = "/health"
```

### 6.3 Environment Variables (Backend)
```
DATABASE_URL=postgresql://...
SUPABASE_URL=...
SUPABASE_SERVICE_KEY=...
REDIS_URL=redis://...
ALLOWED_ORIGINS=https://your-frontend.vercel.app
```

---

## Step 7: Testing Checklist

### 7.1 Backend Tests
- [ ] API endpoint tests (search, properties, calculator)
- [ ] Scraper unit tests (parsing, data extraction)
- [ ] Database connection tests

### 7.2 Frontend Tests
- [ ] Component rendering tests
- [ ] Search form validation
- [ ] API integration tests

### 7.3 E2E Tests
- [ ] Complete search flow
- [ ] User registration/login
- [ ] Save/unsave favorites
- [ ] Calculator accuracy

---

## Summary: Files to Create

| Category | Files |
|----------|-------|
| **Backend** | 15+ files (FastAPI app, routers, models, schemas) |
| **Scraper** | 5+ files (base scraper, site scrapers, Celery tasks) |
| **Frontend** | 20+ files (pages, components, hooks, lib) |
| **Config** | 5+ files (env, docker, deployment configs) |

**Total: ~45-50 files**

---

## Quick Start Commands

```bash
# Backend
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload

# Scraper (in separate terminal)
celery -A scraper.tasks worker --loglevel=info

# Frontend
cd frontend
npm install
npm run dev
```

---

Ready to start coding? Let me know which step to begin with!
