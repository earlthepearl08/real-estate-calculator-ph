from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db

router = APIRouter()

@router.get("/")
async def get_favorites(db: AsyncSession = Depends(get_db)):
    # Placeholder for now until Auth is integrated
    return {"favorites": []}

@router.post("/{property_id}")
async def add_favorite(property_id: str, db: AsyncSession = Depends(get_db)):
    return {"message": "Property added to favorites"}
