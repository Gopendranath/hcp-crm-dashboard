from pydantic import BaseModel, Field
from typing import Optional


class HCPBase(BaseModel):
    name: str = Field(..., description="HCP name")
    specialization: Optional[str] = Field(None, description="HCP specialization")
    hospital: Optional[str] = Field(None, description="Hospital name")
    email: Optional[str] = Field(None, description="HCP email")
    phone: Optional[str] = Field(None, description="HCP phone")
    territory: Optional[str] = Field(None, description="Sales territory")


class HCPCreate(HCPBase):
    pass


class HCPUpdate(BaseModel):
    name: Optional[str] = Field(None, description="HCP name")
    specialization: Optional[str] = Field(None, description="HCP specialization")
    hospital: Optional[str] = Field(None, description="Hospital name")
    email: Optional[str] = Field(None, description="HCP email")
    phone: Optional[str] = Field(None, description="HCP phone")
    territory: Optional[str] = Field(None, description="Sales territory")


class HCPResponse(HCPBase):
    id: str
    created_at: str

    class Config:
        from_attributes = True
