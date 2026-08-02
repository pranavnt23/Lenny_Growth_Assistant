from sqlalchemy import Column, String, ForeignKey, Float, Integer
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.core.database import Base
from app.models.base import TimeStampedModel

class LLMSetting(Base, TimeStampedModel):
    __tablename__ = "llm_settings"

    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    provider = Column(String, nullable=False, default="ollama")  # 'ollama' or 'gemini'
    model_name = Column(String, nullable=False, default="llama3.2:3b")
    api_key = Column(String, nullable=True)
    temperature = Column(Float, nullable=False, default=0.7)
    top_p = Column(Float, nullable=False, default=0.9)
    max_tokens = Column(Integer, nullable=False, default=2048)
    system_prompt = Column(String, nullable=True)

    # Relationships
    user = relationship("User", back_populates="settings")

