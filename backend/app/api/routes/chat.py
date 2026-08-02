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

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from uuid import UUID
from typing import List
from app.api.dependencies import get_current_user, get_chat_service
from app.models.user import User
from app.schemas.chat import (
    ChatSessionCreate,
    ChatSessionUpdate,
    ChatSessionResponse,
    MessageCreate,
    MessageResponse,
)
from app.services.chat import ChatService
from app.core.exceptions import LennyAssistantException

router = APIRouter(prefix="/chat", tags=["chat"])

@router.get("/sessions", response_model=List[ChatSessionResponse])
def get_sessions(
    chat_service: ChatService = Depends(get_chat_service),
    current_user: User = Depends(get_current_user)
):
    try:
        return chat_service.list_sessions(current_user.id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/sessions", response_model=ChatSessionResponse)
def create_session(
    payload: ChatSessionCreate,
    chat_service: ChatService = Depends(get_chat_service),
    current_user: User = Depends(get_current_user)
):
    try:
        return chat_service.create_session(
            user_id=current_user.id,
            title=payload.title,
            provider=payload.provider
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/sessions/{session_id}", response_model=ChatSessionResponse)
def get_session(
    session_id: UUID,
    chat_service: ChatService = Depends(get_chat_service)
):
    session = chat_service.get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Chat session not found")
    return session

@router.put("/sessions/{session_id}", response_model=ChatSessionResponse)
def update_session(
    session_id: UUID,
    payload: ChatSessionUpdate,
    chat_service: ChatService = Depends(get_chat_service)
):
    updated = chat_service.update_session_title(session_id, payload.title)
    if not updated:
        raise HTTPException(status_code=404, detail="Chat session not found")
    return updated

@router.delete("/sessions/{session_id}")
def delete_session(
    session_id: UUID,
    chat_service: ChatService = Depends(get_chat_service)
):
    deleted = chat_service.delete_session(session_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Chat session not found")
    return {"status": "success", "message": "Chat session deleted"}

@router.get("/sessions/{session_id}/messages", response_model=List[MessageResponse])
def get_messages(
    session_id: UUID,
    chat_service: ChatService = Depends(get_chat_service)
):
    try:
        return chat_service.list_messages(session_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/sessions/{session_id}/messages")
async def send_message(
    session_id: UUID,
    payload: MessageCreate,
    stream: bool = Query(default=True),
    chat_service: ChatService = Depends(get_chat_service),
    current_user: User = Depends(get_current_user)
):
    try:
        if stream:
            async def event_generator():
                try:
                    async for chunk in chat_service.generate_chat_response_stream(
                        session_id=session_id,
                        user_id=current_user.id,
                        prompt_content=payload.content
                    ):
                        yield f"data: {chunk}\n\n"
                except LennyAssistantException as le:
                    yield f"event: error\ndata: {le.message}\n\n"
                except Exception as e:
                    yield f"event: error\ndata: {str(e)}\n\n"

            return StreamingResponse(event_generator(), media_type="text/event-stream")
        else:
            content = await chat_service.generate_chat_response(
                session_id=session_id,
                user_id=current_user.id,
                prompt_content=payload.content
            )
            return {"role": "assistant", "content": content}
    except LennyAssistantException as le:
        raise HTTPException(status_code=le.status_code, detail=le.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

