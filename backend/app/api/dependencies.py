from fastapi import Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.repositories.user import UserRepository
from app.models.user import User
from app.services.chat import ChatService
from app.services.settings import SettingsService
from app.services.document import DocumentService
from app.services.artifact import ArtifactService

def get_current_user(db: Session = Depends(get_db)) -> User:
    """
    Dependency returning the current authenticated active user.
    For local development, automatically seeds and returns a default test user profile.
    """
    user_repo = UserRepository(db)
    default_email = "pm_user@lennyassistant.com"
    user = user_repo.get_user_by_email(default_email)
    if not user:
        user = user_repo.create_user(email=default_email, name="Product Manager User")
    return user

def get_chat_service(db: Session = Depends(get_db)) -> ChatService:
    return ChatService(db)

def get_settings_service(db: Session = Depends(get_db)) -> SettingsService:
    return SettingsService(db)

def get_document_service(db: Session = Depends(get_db)) -> DocumentService:
    return DocumentService(db)

def get_artifact_service(db: Session = Depends(get_db)) -> ArtifactService:
    return ArtifactService(db)

