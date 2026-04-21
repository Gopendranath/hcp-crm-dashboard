from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models.sample import SampleDistributed
from app.models.interaction import Interaction
from app.models.material import Material
from app.schemas.sample import SampleCreate, SampleResponse
from typing import List

router = APIRouter()


@router.post("/", response_model=SampleResponse, status_code=201)
async def create_sample(sample: SampleCreate, db: AsyncSession = Depends(get_db)):
    # Validate interaction_id exists
    result = await db.execute(select(Interaction).where(Interaction.id == sample.interaction_id))
    interaction = result.scalar_one_or_none()
    if not interaction:
        raise HTTPException(status_code=400, detail="Interaction not found")
    
    # Validate material_id exists
    result = await db.execute(select(Material).where(Material.id == sample.material_id))
    material = result.scalar_one_or_none()
    if not material:
        raise HTTPException(status_code=400, detail="Material not found")
    
    db_sample = SampleDistributed(**sample.model_dump())
    db.add(db_sample)
    await db.commit()
    await db.refresh(db_sample)
    return db_sample


@router.get("/", response_model=List[SampleResponse])
async def list_samples(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(SampleDistributed))
    samples = result.scalars().all()
    return samples


@router.get("/{interaction_id}", response_model=List[SampleResponse])
async def get_samples_by_interaction(interaction_id: str, db: AsyncSession = Depends(get_db)):
    # Validate interaction_id exists
    result = await db.execute(select(Interaction).where(Interaction.id == interaction_id))
    interaction = result.scalar_one_or_none()
    if not interaction:
        raise HTTPException(status_code=400, detail="Interaction not found")
    
    result = await db.execute(select(SampleDistributed).where(SampleDistributed.interaction_id == interaction_id))
    samples = result.scalars().all()
    return samples
