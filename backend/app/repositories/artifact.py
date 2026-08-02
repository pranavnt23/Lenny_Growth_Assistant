from typing import List, Optional
from uuid import UUID
from sqlalchemy.orm import Session
from app.models.artifact import Artifact
from app.repositories.base import BaseRepository

class ArtifactRepository(BaseRepository):
    def get_artifact(self, artifact_id: UUID) -> Optional[Artifact]:
        return self.db.query(Artifact).filter(Artifact.id == artifact_id).first()

    def get_artifacts_for_message(self, message_id: UUID) -> List[Artifact]:
        return self.db.query(Artifact).filter(Artifact.message_id == message_id).all()

    def create_artifact(self, title: str, content: str, type: str, version: int = 1, message_id: UUID = None) -> Artifact:
        artifact = Artifact(
            title=title,
            content=content,
            type=type,
            version=version,
            message_id=message_id
        )
        self.db.add(artifact)
        self.db.commit()
        self.db.refresh(artifact)
        return artifact

    def list_artifacts(self) -> List[Artifact]:
        return self.db.query(Artifact).order_by(Artifact.created_at.desc()).all()
