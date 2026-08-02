from sqlalchemy import Column, String, ForeignKey, Integer, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.core.database import Base
from app.models.base import TimeStampedModel

class Document(Base, TimeStampedModel):
    __tablename__ = "documents"

    filename = Column(String, nullable=False, unique=True, index=True)
    title = Column(String, nullable=True)
    file_path = Column(String, nullable=False)
    metadata_json = Column("metadata", JSON, nullable=True, default={})

    # Relationships
    chunks = relationship("DocumentChunk", back_populates="document", cascade="all, delete-orphan")


class DocumentChunk(Base, TimeStampedModel):
    __tablename__ = "document_chunks"

    document_id = Column(UUID(as_uuid=True), ForeignKey("documents.id", ondelete="CASCADE"), nullable=False, index=True)
    content = Column(String, nullable=False)
    chunk_index = Column(Integer, nullable=False)
    metadata_json = Column("metadata", JSON, nullable=True, default={})

    # Relationships
    document = relationship("Document", back_populates="chunks")
