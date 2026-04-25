from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models.material import Material
from app.schemas.material import MaterialCreate, MaterialUpdate, MaterialResponse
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


@router.get("/{material_id}", response_model=MaterialResponse)
async def get_material(material_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Material).where(Material.id == material_id))
    material = result.scalar_one_or_none()
    
    if not material:
        raise HTTPException(status_code=404, detail="Material not found")
    
    return material


@router.put("/{material_id}", response_model=MaterialResponse)
async def update_material(material_id: str, material_update: MaterialUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Material).where(Material.id == material_id))
    material = result.scalar_one_or_none()
    
    if not material:
        raise HTTPException(status_code=404, detail="Material not found")
    
    # Update fields
    update_data = material_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(material, field, value)
    
    await db.commit()
    await db.refresh(material)
    return material


@router.delete("/{material_id}", status_code=204)
async def delete_material(material_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Material).where(Material.id == material_id))
    material = result.scalar_one_or_none()
    
    if not material:
        raise HTTPException(status_code=404, detail="Material not found")
    
    await db.delete(material)
    await db.commit()
    return None
