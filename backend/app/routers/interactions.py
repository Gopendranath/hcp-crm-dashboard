from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from app.database import get_db
from app.models.interaction import Interaction
from app.models.hcp import HCP
from app.models.sample import SampleDistributed
from app.schemas.interaction import InteractionCreate, InteractionUpdate, InteractionResponse
from typing import Optional, List
import json
from datetime import datetime

router = APIRouter()


@router.post("/", response_model=InteractionResponse, status_code=201)
async def create_interaction(interaction: InteractionCreate, db: AsyncSession = Depends(get_db)):
    # Validate hcp_id exists
    result = await db.execute(select(HCP).where(HCP.id == interaction.hcp_id))
    hcp = result.scalar_one_or_none()
    if not hcp:
        raise HTTPException(status_code=400, detail="HCP not found")
    
    # Convert lists to JSON strings
    interaction_data = interaction.model_dump()
    if interaction_data.get("attendees"):
        interaction_data["attendees"] = json.dumps(interaction_data["attendees"])
    if interaction_data.get("materials_shared"):
        interaction_data["materials_shared"] = json.dumps(interaction_data["materials_shared"])
    
    db_interaction = Interaction(**interaction_data)
    db.add(db_interaction)
    await db.commit()
    await db.refresh(db_interaction)
    return db_interaction


@router.get("/", response_model=List[InteractionResponse])
async def list_interactions(
    hcp_id: Optional[str] = Query(None, description="Filter by HCP ID"),
    interaction_type: Optional[str] = Query(None, description="Filter by interaction type"),
    date: Optional[str] = Query(None, description="Filter by date"),
    db: AsyncSession = Depends(get_db)
):
    query = select(Interaction)
    
    if hcp_id:
        query = query.where(Interaction.hcp_id == hcp_id)
    
    if interaction_type:
        query = query.where(Interaction.interaction_type == interaction_type)
    
    if date:
        query = query.where(Interaction.date == date)
    
    result = await db.execute(query)
    interactions = result.scalars().all()
    return interactions


@router.get("/{interaction_id}", response_model=InteractionResponse)
async def get_interaction(interaction_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Interaction).where(Interaction.id == interaction_id))
    interaction = result.scalar_one_or_none()
    
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    
    return interaction


@router.put("/{interaction_id}", response_model=InteractionResponse)
async def update_interaction(
    interaction_id: str,
    interaction_update: InteractionUpdate,
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Interaction).where(Interaction.id == interaction_id))
    interaction = result.scalar_one_or_none()
    
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    
    # Get only the fields that were sent
    update_data = interaction_update.model_dump(exclude_unset=True)
    
    # Convert lists to JSON strings if present
    if update_data.get("attendees"):
        update_data["attendees"] = json.dumps(update_data["attendees"])
    if update_data.get("materials_shared"):
        update_data["materials_shared"] = json.dumps(update_data["materials_shared"])
    
    # Update the interaction
    for field, value in update_data.items():
        setattr(interaction, field, value)
    
    # Update the updated_at timestamp
    interaction.updated_at = str(datetime.utcnow())
    
    await db.commit()
    await db.refresh(interaction)
    return interaction


@router.delete("/{interaction_id}", status_code=204)
async def delete_interaction(interaction_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Interaction).where(Interaction.id == interaction_id))
    interaction = result.scalar_one_or_none()
    
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    
    # Delete related samples_distributed records first
    await db.execute(delete(SampleDistributed).where(SampleDistributed.interaction_id == interaction_id))
    
    await db.delete(interaction)
    await db.commit()
