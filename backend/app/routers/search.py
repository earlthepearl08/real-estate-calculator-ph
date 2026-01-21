from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, func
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

    # Total count query
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total_count = total_result.scalar_one()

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
        "properties": [PropertyResponse.model_validate(p) for p in properties],
        "page": filters.page,
        "limit": filters.limit,
        "total": total_count
    }
