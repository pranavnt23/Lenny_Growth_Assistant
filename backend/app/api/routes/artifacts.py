from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from uuid import UUID
from typing import List
from app.api.dependencies import get_db
from app.schemas.artifact import ArtifactCreate, ArtifactResponse
from app.services.artifact import ArtifactService

router = APIRouter(prefix="/artifacts", tags=["artifacts"])

@router.get("", response_model=List[ArtifactResponse])
def get_artifacts(db: Session = Depends(get_db)):
    service = ArtifactService(db)
    try:
        return service.list_artifacts()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{artifact_id}", response_model=ArtifactResponse)
def get_artifact(artifact_id: UUID, db: Session = Depends(get_db)):
    service = ArtifactService(db)
    artifact = service.get_artifact(artifact_id)
    if not artifact:
        raise HTTPException(status_code=404, detail="Artifact not found")
    return artifact

@router.post("", response_model=ArtifactResponse)
def create_artifact(payload: ArtifactCreate, db: Session = Depends(get_db)):
    service = ArtifactService(db)
    try:
        return service.create_artifact(
            title=payload.title,
            content=payload.content,
            type=payload.type,
            version=payload.version,
            message_id=payload.message_id
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
