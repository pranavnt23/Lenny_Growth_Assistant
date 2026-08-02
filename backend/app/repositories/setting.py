from typing import Optional
from uuid import UUID
from sqlalchemy.orm import Session
from app.models.setting import LLMSetting
from app.repositories.base import BaseRepository

class SettingRepository(BaseRepository):
    def get_settings_by_user(self, user_id: UUID) -> Optional[LLMSetting]:
        return self.db.query(LLMSetting).filter(LLMSetting.user_id == user_id).first()

    def save_settings(
        self,
        user_id: UUID,
        provider: str,
        model_name: str,
        api_key: Optional[str] = None,
        temperature: float = 0.7,
        top_p: float = 0.9,
        max_tokens: int = 2048,
        system_prompt: Optional[str] = None
    ) -> LLMSetting:
        settings = self.get_settings_by_user(user_id)
        if not settings:
            settings = LLMSetting(user_id=user_id)
            self.db.add(settings)

        settings.provider = provider
        settings.model_name = model_name
        if api_key is not None:
            settings.api_key = api_key
        settings.temperature = temperature
        settings.top_p = top_p
        settings.max_tokens = max_tokens
        if system_prompt is not None:
            settings.system_prompt = system_prompt

        self.db.commit()
        self.db.refresh(settings)
        return settings

