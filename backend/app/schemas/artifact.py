from pydantic import BaseModel, ConfigDict
from uuid import UUID
from datetime import datetime
from typing import Optional

class ArtifactCreate(BaseModel):
    title: str
    content: str
    type: str  # 'markdown', 'html', 'css'
    version: Optional[int] = 1
    message_id: Optional[UUID] = None

class ArtifactResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    message_id: Optional[UUID] = None
    title: str
    content: str
    type: str
    version: int
    created_at: datetime
    updated_at: datetime
