# Monkeypatch Starlette routing to resolve compatibility mismatch between FastAPI 0.109 and Starlette 1.x
import starlette.routing
_original_router_init = starlette.routing.Router.__init__
def _patched_router_init(self, *args, **kwargs):
    kwargs.pop("on_startup", None)
    kwargs.pop("on_shutdown", None)
    _original_router_init(self, *args, **kwargs)
    # Ensure startup/shutdown list attributes exist for FastAPI compatibility
    if not hasattr(self, "on_startup"):
        self.on_startup = []
    if not hasattr(self, "on_shutdown"):
        self.on_shutdown = []
starlette.routing.Router.__init__ = _patched_router_init


from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes.chat import router as chat_router
from app.api.routes.settings import router as settings_router

from app.api.routes.documents import router as documents_router
from app.api.routes.artifacts import router as artifacts_router
from app.core.exceptions import LennyAssistantException

app = FastAPI(
    title="Lenny's Growth Assistant API",
    description="Backend API powering chat, RAG, and artifact workspaces over Lenny's Podcast transcripts.",
    version="1.0.0"
)

# Enable CORS for frontend clients
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register Custom Exception Handler
@app.exception_handler(LennyAssistantException)
async def lenny_exception_handler(request: Request, exc: LennyAssistantException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": exc.__class__.__name__, "message": exc.message}
    )

# Include API Routers
app.include_router(chat_router, prefix="/api")
app.include_router(settings_router, prefix="/api")
app.include_router(documents_router, prefix="/api")
app.include_router(artifacts_router, prefix="/api")

@app.get("/health")
def health_check():
    return {"status": "ok", "app": "Lenny Growth Assistant Backend"}
