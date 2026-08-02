from pydantic import BaseModel, ConfigDict
from uuid import UUID
from datetime import datetime
from typing import Optional, Dict, Any

class DocumentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    filename: str
    title: Optional[str] = None
    file_path: str
    metadata_json: Optional[Dict[str, Any]] = {}
    created_at: datetime
    updated_at: datetime

class DocumentChunkResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    document_id: UUID
    content: str
    chunk_index: int
    metadata_json: Optional[Dict[str, Any]] = {}
    created_at: datetime
    updated_at: datetime
