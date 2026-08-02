from pydantic import BaseModel, ConfigDict
from uuid import UUID
from datetime import datetime
from typing import Optional

class MessageCreate(BaseModel):
    content: str

class MessageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    session_id: UUID
    role: str
    content: str
    token_count: Optional[int] = 0
    created_at: datetime
    updated_at: datetime

class ChatSessionCreate(BaseModel):
    title: str
    provider: Optional[str] = "ollama"

class ChatSessionUpdate(BaseModel):
    title: str

class ChatSessionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    title: str
    user_id: UUID
    provider: str
    created_at: datetime
    updated_at: datetime

