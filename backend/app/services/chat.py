from typing import AsyncGenerator, List, Optional
from uuid import UUID
from sqlalchemy.orm import Session
from app.repositories.chat import ChatRepository
from app.repositories.setting import SettingRepository
from app.core.llm.factory import LLMFactory
from app.core.prompts import DEFAULT_SYSTEM_PROMPT
from app.models.chat import ChatSession, Message
from app.core.exceptions import NotFoundError

class ChatService:
    def __init__(self, db: Session):
        self.db = db
        self.chat_repo = ChatRepository(db)
        self.setting_repo = SettingRepository(db)

    def list_sessions(self, user_id: UUID) -> List[ChatSession]:
        return self.chat_repo.list_sessions(user_id)

    def get_session(self, session_id: UUID) -> Optional[ChatSession]:
        return self.chat_repo.get_session(session_id)

    def create_session(self, user_id: UUID, title: str, provider: Optional[str] = None) -> ChatSession:
        if not provider:
            settings = self.setting_repo.get_settings_by_user(user_id)
            provider = settings.provider if settings else "ollama"
        return self.chat_repo.create_session(user_id, title, provider)


    def update_session_title(self, session_id: UUID, title: str) -> Optional[ChatSession]:
        return self.chat_repo.update_session_title(session_id, title)

    def delete_session(self, session_id: UUID) -> bool:
        return self.chat_repo.delete_session(session_id)

    def list_messages(self, session_id: UUID) -> List[Message]:
        return self.chat_repo.list_messages(session_id)

    def add_message(self, session_id: UUID, role: str, content: str, token_count: int = 0) -> Message:
        return self.chat_repo.add_message(session_id, role, content, token_count)

    async def generate_chat_response(self, session_id: UUID, user_id: UUID, prompt_content: str) -> str:
        # 1. Fetch Session
        session = self.chat_repo.get_session(session_id)
        if not session:
            raise NotFoundError("Chat session not found")

        # 2. Persist user prompt message
        self.chat_repo.add_message(session_id=session_id, role="user", content=prompt_content)

        # 3. Retrieve user specific settings
        settings = self.setting_repo.get_settings_by_user(user_id)
        provider_name = settings.provider if settings else session.provider
        model_name = settings.model_name if settings else "llama3.2:3b"
        api_key = settings.api_key if settings else None
        temperature = settings.temperature if settings else 0.7
        top_p = settings.top_p if settings else 0.9
        max_tokens = settings.max_tokens if settings else 2048
        system_prompt = settings.system_prompt if settings else DEFAULT_SYSTEM_PROMPT

        # 4. Initialize LLM Provider
        provider = LLMFactory.get_provider(
            provider_type=provider_name,
            model_name=model_name,
            api_key=api_key,
            temperature=temperature,
            top_p=top_p,
            max_tokens=max_tokens
        )

        # 5. Build full conversation history context
        past_messages = self.chat_repo.list_messages(session_id)
        context_lines = []
        for msg in past_messages[:-1]:  # exclude the user message just added
            context_lines.append(f"{msg.role.capitalize()}: {msg.content}")

        context_str = "\n".join(context_lines)
        full_prompt = f"Context history:\n{context_str}\n\nUser: {prompt_content}\nAssistant:"

        # 6. Generate complete response
        assistant_content = await provider.generate_response(
            prompt=full_prompt,
            system_prompt=system_prompt
        )

        # 7. Persist assistant reply
        self.chat_repo.add_message(session_id=session_id, role="assistant", content=assistant_content)
        return assistant_content

    async def generate_chat_response_stream(
        self,
        session_id: UUID,
        user_id: UUID,
        prompt_content: str
    ) -> AsyncGenerator[str, None]:
        # 1. Fetch Session
        session = self.chat_repo.get_session(session_id)
        if not session:
            raise NotFoundError("Chat session not found")

        # 2. Persist user prompt message
        self.chat_repo.add_message(session_id=session_id, role="user", content=prompt_content)

        # 3. Retrieve settings
        settings = self.setting_repo.get_settings_by_user(user_id)
        provider_name = settings.provider if settings else session.provider
        model_name = settings.model_name if settings else "llama3.2:3b"
        api_key = settings.api_key if settings else None
        temperature = settings.temperature if settings else 0.7
        top_p = settings.top_p if settings else 0.9
        max_tokens = settings.max_tokens if settings else 2048
        system_prompt = settings.system_prompt if settings else DEFAULT_SYSTEM_PROMPT

        # 4. Initialize LLM Provider
        provider = LLMFactory.get_provider(
            provider_type=provider_name,
            model_name=model_name,
            api_key=api_key,
            temperature=temperature,
            top_p=top_p,
            max_tokens=max_tokens
        )

        # 5. Build conversation history context
        past_messages = self.chat_repo.list_messages(session_id)
        context_lines = []
        for msg in past_messages[:-1]:
            context_lines.append(f"{msg.role.capitalize()}: {msg.content}")

        context_str = "\n".join(context_lines)
        full_prompt = f"Context history:\n{context_str}\n\nUser: {prompt_content}\nAssistant:"

        # 6. Stream and compile response chunks
        accumulated_text = ""
        async for chunk in provider.generate_response_stream(prompt=full_prompt, system_prompt=system_prompt):
            if chunk:
                accumulated_text += chunk
                yield chunk

        # 7. Persist complete response
        if accumulated_text:
            self.chat_repo.add_message(session_id=session_id, role="assistant", content=accumulated_text)

