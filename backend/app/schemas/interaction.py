from pydantic import BaseModel, Field
from typing import Optional, List


class InteractionBase(BaseModel):
    hcp_id: str = Field(..., description="HCP ID")
    interaction_type: str = Field(..., description="Interaction type (Meeting/Call/Email)")
    date: Optional[str] = Field(None, description="Interaction date")
    time: Optional[str] = Field(None, description="Interaction time")
    attendees: Optional[List[str]] = Field(None, description="List of attendees")
    topics_discussed: Optional[str] = Field(None, description="Topics discussed")
    materials_shared: Optional[List[str]] = Field(None, description="Materials shared")
    sentiment: Optional[str] = Field(None, description="Sentiment (Positive/Neutral/Negative)")
    outcomes: Optional[str] = Field(None, description="Outcomes")
    follow_up_actions: Optional[str] = Field(None, description="Follow up actions")


class InteractionCreate(InteractionBase):
    pass


class InteractionUpdate(BaseModel):
    date: Optional[str] = None
    time: Optional[str] = None
    attendees: Optional[List[str]] = None
    topics_discussed: Optional[str] = None
    materials_shared: Optional[List[str]] = None
    sentiment: Optional[str] = None
    outcomes: Optional[str] = None
    follow_up_actions: Optional[str] = None


class InteractionResponse(InteractionBase):
    id: str
    ai_suggested_followups: Optional[str] = None
    created_at: str
    updated_at: str
    attendees: Optional[str] = None
    materials_shared: Optional[str] = None

    class Config:
        from_attributes = True
