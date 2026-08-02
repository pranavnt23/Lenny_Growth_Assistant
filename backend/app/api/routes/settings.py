from fastapi import APIRouter, Depends, HTTPException
from app.api.dependencies import get_current_user, get_settings_service
from app.models.user import User
from app.schemas.setting import LLMSettingUpdate, LLMSettingResponse
from app.services.settings import SettingsService
from app.core.exceptions import LennyAssistantException

router = APIRouter(prefix="/settings", tags=["settings"])

@router.get("", response_model=LLMSettingResponse)
def get_user_settings(
    settings_service: SettingsService = Depends(get_settings_service),
    current_user: User = Depends(get_current_user)
):
    try:
        return settings_service.get_user_settings(current_user.id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.put("", response_model=LLMSettingResponse)
def update_user_settings_put(
    payload: LLMSettingUpdate,
    settings_service: SettingsService = Depends(get_settings_service),
    current_user: User = Depends(get_current_user)
):
    return _perform_update(payload, settings_service, current_user.id)

@router.post("", response_model=LLMSettingResponse)
def update_user_settings_post(
    payload: LLMSettingUpdate,
    settings_service: SettingsService = Depends(get_settings_service),
    current_user: User = Depends(get_current_user)
):
    return _perform_update(payload, settings_service, current_user.id)

def _perform_update(payload: LLMSettingUpdate, settings_service: SettingsService, user_id):
    try:
        # Prevent Gemini selected without API Key set unless it's configured in system env
        if payload.provider.lower() == "gemini" and not payload.api_key:
            from app.core.config import settings as app_settings
            if not app_settings.GEMINI_API_KEY:
                raise HTTPException(status_code=400, detail="Gemini provider requires an API Key.")

        updated = settings_service.update_user_settings(
            user_id=user_id,
            provider=payload.provider,
            model_name=payload.model_name,
            api_key=payload.api_key,
            temperature=payload.temperature,
            top_p=payload.top_p,
            max_tokens=payload.max_tokens,
            system_prompt=payload.system_prompt
        )
        return updated
    except LennyAssistantException as le:
        raise HTTPException(status_code=le.status_code, detail=le.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

