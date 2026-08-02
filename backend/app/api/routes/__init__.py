from app.api.routes.chat import router as chat_router
from app.api.routes.settings import router as settings_router
from app.api.routes.documents import router as documents_router
from app.api.routes.artifacts import router as artifacts_router

__all__ = [
    "chat_router",
    "settings_router",
    "documents_router",
    "artifacts_router",
]
