from typing import List, Optional
from uuid import UUID
from sqlalchemy.orm import Session
from app.repositories.artifact import ArtifactRepository
from app.models.artifact import Artifact

class ArtifactService:
    def __init__(self, db: Session):
        self.db = db
        self.artifact_repo = ArtifactRepository(db)

    def get_artifact(self, artifact_id: UUID) -> Optional[Artifact]:
        return self.artifact_repo.get_artifact(artifact_id)

    def list_artifacts(self) -> List[Artifact]:
        return self.artifact_repo.list_artifacts()

    def create_artifact(
        self,
        title: str,
        content: str,
        type: str,
        version: int = 1,
        message_id: Optional[UUID] = None
    ) -> Artifact:
        return self.artifact_repo.create_artifact(
            title=title,
            content=content,
            type=type,
            version=version,
            message_id=message_id
        )
