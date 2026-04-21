from sqlalchemy import String, Text, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base
import uuid
from datetime import datetime


class Interaction(Base):
    __tablename__ = "interactions"

    id: Mapped[str] = mapped_column(
        String, primary_key=True, default=lambda: str(uuid.uuid4())
    )
    hcp_id: Mapped[str] = mapped_column(String, ForeignKey("hcps.id"), nullable=False)
    interaction_type: Mapped[str] = mapped_column(String, nullable=False)
    date: Mapped[str] = mapped_column(String, nullable=True)
    time: Mapped[str] = mapped_column(String, nullable=True)
    attendees: Mapped[str] = mapped_column(String, nullable=True)  # JSONB
    topics_discussed: Mapped[str] = mapped_column(Text, nullable=True)
    materials_shared: Mapped[str] = mapped_column(String, nullable=True)  # JSONB
    sentiment: Mapped[str] = mapped_column(String, nullable=True)
    outcomes: Mapped[str] = mapped_column(Text, nullable=True)
    follow_up_actions: Mapped[str] = mapped_column(Text, nullable=True)
    ai_suggested_followups: Mapped[str] = mapped_column(Text, nullable=True)
    created_at: Mapped[str] = mapped_column(
        String, default=lambda: str(datetime.utcnow())
    )
    updated_at: Mapped[str] = mapped_column(
        String,
        default=lambda: str(datetime.utcnow()),
    )
