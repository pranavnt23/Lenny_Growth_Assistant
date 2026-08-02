from typing import List, Optional
from uuid import UUID
from sqlalchemy.orm import Session
from app.models.chat import ChatSession, Message
from app.repositories.base import BaseRepository

class ChatRepository(BaseRepository):
    def list_sessions(self, user_id: UUID) -> List[ChatSession]:
        return self.db.query(ChatSession).filter(ChatSession.user_id == user_id).order_by(ChatSession.created_at.desc()).all()

    def get_session(self, session_id: UUID) -> Optional[ChatSession]:
        return self.db.query(ChatSession).filter(ChatSession.id == session_id).first()

    def create_session(self, user_id: UUID, title: str, provider: str = "ollama") -> ChatSession:
        session = ChatSession(user_id=user_id, title=title, provider=provider)
        self.db.add(session)
        self.db.commit()
        self.db.refresh(session)
        return session


    def update_session_title(self, session_id: UUID, title: str) -> Optional[ChatSession]:
        session = self.get_session(session_id)
        if session:
            session.title = title
            self.db.commit()
            self.db.refresh(session)
        return session

    def delete_session(self, session_id: UUID) -> bool:
        session = self.get_session(session_id)
        if session:
            self.db.delete(session)
            self.db.commit()
            return True
        return False

    def list_messages(self, session_id: UUID) -> List[Message]:
        return self.db.query(Message).filter(Message.session_id == session_id).order_by(Message.created_at.asc()).all()

    def add_message(self, session_id: UUID, role: str, content: str, token_count: int = 0) -> Message:
        message = Message(session_id=session_id, role=role, content=content, token_count=token_count)
        self.db.add(message)
        self.db.commit()
        self.db.refresh(message)
        return message
