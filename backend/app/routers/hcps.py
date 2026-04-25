from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models.hcp import HCP
from app.schemas.hcp import HCPCreate, HCPUpdate, HCPResponse
from typing import Optional, List
import json

router = APIRouter()


@router.post("/", response_model=HCPResponse, status_code=201)
async def create_hcp(hcp: HCPCreate, db: AsyncSession = Depends(get_db)):
    # Check if email already exists
    if hcp.email:
        result = await db.execute(select(HCP).where(HCP.email == hcp.email))
        existing_hcp = result.scalar_one_or_none()
        if existing_hcp:
            raise HTTPException(status_code=400, detail="Email already registered")
    
    db_hcp = HCP(**hcp.model_dump())
    db.add(db_hcp)
    await db.commit()
    await db.refresh(db_hcp)
    return db_hcp


@router.get("/", response_model=List[HCPResponse])
async def list_hcps(
    search: Optional[str] = Query(None, description="Search by name"),
    specialization: Optional[str] = Query(None, description="Filter by specialization"),
    db: AsyncSession = Depends(get_db)
):
    query = select(HCP)
    
    if search:
        query = query.where(HCP.name.ilike(f"%{search}%"))
    
    if specialization:
        query = query.where(HCP.specialization == specialization)
    
    result = await db.execute(query)
    hcps = result.scalars().all()
    return hcps


@router.get("/{hcp_id}", response_model=HCPResponse)
async def get_hcp(hcp_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(HCP).where(HCP.id == hcp_id))
    hcp = result.scalar_one_or_none()
    
    if not hcp:
        raise HTTPException(status_code=404, detail="HCP not found")
    
    return hcp


@router.put("/{hcp_id}", response_model=HCPResponse)
async def update_hcp(hcp_id: str, hcp_update: HCPUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(HCP).where(HCP.id == hcp_id))
    hcp = result.scalar_one_or_none()
    
    if not hcp:
        raise HTTPException(status_code=404, detail="HCP not found")
    
    # Check if email already exists (if email is being updated)
    if hcp_update.email and hcp_update.email != hcp.email:
        result = await db.execute(select(HCP).where(HCP.email == hcp_update.email))
        existing_hcp = result.scalar_one_or_none()
        if existing_hcp:
            raise HTTPException(status_code=400, detail="Email already registered")
    
    # Update fields
    update_data = hcp_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(hcp, field, value)
    
    await db.commit()
    await db.refresh(hcp)
    return hcp


@router.delete("/{hcp_id}", status_code=204)
async def delete_hcp(hcp_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(HCP).where(HCP.id == hcp_id))
    hcp = result.scalar_one_or_none()
    
    if not hcp:
        raise HTTPException(status_code=404, detail="HCP not found")
    
    await db.delete(hcp)
    await db.commit()
    return None
