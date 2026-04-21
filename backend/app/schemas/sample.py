from pydantic import BaseModel, Field


class SampleCreate(BaseModel):
    interaction_id: str = Field(..., description="Interaction ID")
    material_id: str = Field(..., description="Material ID")
    quantity: int = Field(..., description="Quantity distributed")


class SampleResponse(BaseModel):
    id: str
    interaction_id: str
    material_id: str
    quantity: int

    class Config:
        from_attributes = True
