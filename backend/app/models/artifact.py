from sqlalchemy import Column, String, ForeignKey, Integer
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.core.database import Base
from app.models.base import TimeStampedModel

class Artifact(Base, TimeStampedModel):
    __tablename__ = "artifacts"

    message_id = Column(UUID(as_uuid=True), ForeignKey("messages.id", ondelete="SET NULL"), nullable=True, index=True)
    title = Column(String, nullable=False, index=True)
    content = Column(String, nullable=False)
    type = Column(String, nullable=False)  # 'markdown', 'html', 'css'
    version = Column(Integer, nullable=False, default=1)

    # Relationships
    message = relationship("Message", back_populates="artifacts")
