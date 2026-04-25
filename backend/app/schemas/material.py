from pydantic import BaseModel, Field
from typing import Optional


class MaterialBase(BaseModel):
    name: str = Field(..., description="Material name")
    type: Optional[str] = Field(None, description="Material type (Brochure/Sample/PDF/Video)")
    description: Optional[str] = Field(None, description="Material description")


class MaterialCreate(MaterialBase):
    pass


class MaterialUpdate(BaseModel):
    name: Optional[str] = Field(None, description="Material name")
    type: Optional[str] = Field(None, description="Material type (Brochure/Sample/PDF/Video)")
    description: Optional[str] = Field(None, description="Material description")


class MaterialResponse(MaterialBase):
    id: str

    class Config:
        from_attributes = True
