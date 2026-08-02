import os
from typing import List
from sqlalchemy.orm import Session
from app.repositories.document import DocumentRepository
from app.models.document import Document
from app.core.exceptions import NotFoundError

class DocumentService:
    def __init__(self, db: Session):
        self.db = db
        self.doc_repo = DocumentRepository(db)

    def scan_transcripts_directory(self, base_path: str = "data/transcripts") -> List[Document]:
        """
        Walks the transcripts folder, registers discovered episodes metadata,
        and saves paths in the SQL database. Does not run embeddings/chunking in this phase.
        """
        # Accept either direct transcripts base path or check fallback structure
        target_path = base_path
        if not os.path.exists(target_path):
            # Check if lennys-podcast-transcripts/episodes exists
            alternative = os.path.join("data", "lennys-podcast-transcripts", "episodes")
            if os.path.exists(alternative):
                target_path = alternative
            else:
                raise NotFoundError(f"Transcripts directory not found at '{base_path}' or '{alternative}'")

        registered_docs = []
        for root, dirs, files in os.walk(target_path):
            for file in files:
                if file == "transcript.md":
                    episode_folder = os.path.basename(root)
                    title = episode_folder.replace("-", " ").title()
                    # Standardize slash paths
                    file_path = os.path.relpath(os.path.join(root, file), start=os.getcwd()).replace("\\", "/")

                    existing = self.doc_repo.get_document_by_filename(episode_folder)
                    if not existing:
                        doc = self.doc_repo.create_document(
                            filename=episode_folder,
                            title=title,
                            file_path=file_path,
                            metadata={"episode_slug": episode_folder}
                        )
                        registered_docs.append(doc)
                    else:
                        registered_docs.append(existing)

        return registered_docs

    def list_documents(self) -> List[Document]:
        return self.doc_repo.list_documents()
