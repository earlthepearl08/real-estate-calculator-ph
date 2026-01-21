from fastapi import APIRouter
from typing import List, Dict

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
