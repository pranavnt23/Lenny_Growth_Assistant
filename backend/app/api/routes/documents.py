from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.api.dependencies import get_db
from app.schemas.document import DocumentResponse
from app.services.document import DocumentService
from app.core.exceptions import LennyAssistantException

router = APIRouter(prefix="/documents", tags=["documents"])

@router.post("/scan", response_model=List[DocumentResponse])
def scan_documents(db: Session = Depends(get_db)):
    service = DocumentService(db)
    try:
        docs = service.scan_transcripts_directory()
        return docs
    except LennyAssistantException as le:
        raise HTTPException(status_code=le.status_code, detail=le.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("", response_model=List[DocumentResponse])
def get_documents(db: Session = Depends(get_db)):
    service = DocumentService(db)
    try:
        return service.list_documents()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
