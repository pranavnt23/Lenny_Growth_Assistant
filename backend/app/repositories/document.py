from typing import List, Optional
from uuid import UUID
from sqlalchemy.orm import Session
from app.models.document import Document, DocumentChunk
from app.repositories.base import BaseRepository

class DocumentRepository(BaseRepository):
    def get_document(self, document_id: UUID) -> Optional[Document]:
        return self.db.query(Document).filter(Document.id == document_id).first()

    def get_document_by_filename(self, filename: str) -> Optional[Document]:
        return self.db.query(Document).filter(Document.filename == filename).first()

    def list_documents(self) -> List[Document]:
        return self.db.query(Document).all()

    def create_document(self, filename: str, title: str, file_path: str, metadata: dict) -> Document:
        doc = Document(filename=filename, title=title, file_path=file_path, metadata_json=metadata)
        self.db.add(doc)
        self.db.commit()
        self.db.refresh(doc)
        return doc

    def delete_document(self, document_id: UUID) -> bool:
        doc = self.get_document(document_id)
        if doc:
            self.db.delete(doc)
            self.db.commit()
            return True
        return False

    def add_chunks(self, document_id: UUID, chunks: List[dict]) -> List[DocumentChunk]:
        db_chunks = []
        for c in chunks:
            chunk = DocumentChunk(
                document_id=document_id,
                content=c["content"],
                chunk_index=c["chunk_index"],
                metadata_json=c.get("metadata", {})
            )
            self.db.add(chunk)
            db_chunks.append(chunk)
        self.db.commit()
        return db_chunks

    def list_chunks(self, document_id: UUID) -> List[DocumentChunk]:
        return self.db.query(DocumentChunk).filter(DocumentChunk.document_id == document_id).order_by(DocumentChunk.chunk_index.asc()).all()
