from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models.material import Material
from app.schemas.material import MaterialCreate, MaterialResponse
from typing import Optional, List

router = APIRouter()


@router.post("/", response_model=MaterialResponse, status_code=201)
async def create_material(material: MaterialCreate, db: AsyncSession = Depends(get_db)):
    db_material = Material(**material.model_dump())
    db.add(db_material)
    await db.commit()
    await db.refresh(db_material)
    return db_material


@router.get("/", response_model=List[MaterialResponse])
async def list_materials(
    type: Optional[str] = Query(None, description="Filter by material type"),
    db: AsyncSession = Depends(get_db)
):
    query = select(Material)
    
    if type:
        query = query.where(Material.type == type)
    
    result = await db.execute(query)
    materials = result.scalars().all()
    return materials
