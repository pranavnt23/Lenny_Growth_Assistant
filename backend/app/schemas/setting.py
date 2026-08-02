from pydantic import BaseModel, ConfigDict, Field
from uuid import UUID
from datetime import datetime
from typing import Optional

class LLMSettingUpdate(BaseModel):
    provider: str = Field(..., description="LLM provider choice. Must be 'ollama' or 'gemini'")
    model_name: str = Field(..., description="Active model name")
    api_key: Optional[str] = Field(None, description="Optional Google Gemini api key")
    temperature: float = Field(0.7, ge=0.0, le=2.0, description="Creativity temperature parameter")
    top_p: float = Field(0.9, ge=0.0, le=1.0, description="Top P sampling parameter")
    max_tokens: int = Field(2048, ge=1, le=8192, description="Max tokens limit")
    system_prompt: Optional[str] = Field(None, description="Optional core assistant instruction system prompt")

class LLMSettingResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    user_id: UUID
    provider: str
    model_name: str
    temperature: float
    top_p: float
    max_tokens: int
    system_prompt: Optional[str] = None
    created_at: datetime
    updated_at: datetime

