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
