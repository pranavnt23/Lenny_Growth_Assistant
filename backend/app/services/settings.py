from typing import Optional
from uuid import UUID
from sqlalchemy.orm import Session
from app.repositories.setting import SettingRepository
from app.models.setting import LLMSetting

class SettingsService:
    def __init__(self, db: Session):
        self.db = db
        self.setting_repo = SettingRepository(db)

    def get_user_settings(self, user_id: UUID) -> LLMSetting:
        """
        Retrieves setting preferences for the user.
        If no settings record exists, automatically generates sensible production defaults.
        """
        settings = self.setting_repo.get_settings_by_user(user_id)
        if not settings:
            settings = self.setting_repo.save_settings(
                user_id=user_id,
                provider="ollama",
                model_name="llama3.2:3b",
                api_key="",
                temperature=0.7,
                top_p=0.9,
                max_tokens=2048,
                system_prompt=""
            )
        return settings

    def update_user_settings(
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
        """
        Updates the LLM configuration settings.
        """
        return self.setting_repo.save_settings(
            user_id=user_id,
            provider=provider,
            model_name=model_name,
            api_key=api_key,
            temperature=temperature,
            top_p=top_p,
            max_tokens=max_tokens,
            system_prompt=system_prompt
        )
