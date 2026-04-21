from sqlalchemy import String, ForeignKey, Integer
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base
import uuid


class SampleDistributed(Base):
    __tablename__ = "samples_distributed"

    id: Mapped[str] = mapped_column(
        String, primary_key=True, default=lambda: str(uuid.uuid4())
    )
    interaction_id: Mapped[str] = mapped_column(
        String, ForeignKey("interactions.id"), nullable=False
    )
    material_id: Mapped[str] = mapped_column(
        String, ForeignKey("materials.id"), nullable=False
    )
    quantity: Mapped[int] = mapped_column(Integer, nullable=False)
