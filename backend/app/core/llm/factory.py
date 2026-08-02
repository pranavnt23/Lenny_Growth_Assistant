from app.core.config import settings
from app.core.llm.base import BaseLLMProvider
from app.core.llm.gemini import GeminiProvider
from app.core.llm.ollama import OllamaProvider

class LLMFactory:
    @staticmethod
    def get_provider(
        provider_type: str,
        model_name: str = None,
        api_key: str = None,
        temperature: float = 0.7,
        top_p: float = 0.9,
        max_tokens: int = 2048
    ) -> BaseLLMProvider:
        """
        Dynamically initializes an LLM provider based on settings or falls back to system configuration.
        """
        provider_lower = provider_type.lower()
        if provider_lower == "gemini":
            key = api_key or settings.GEMINI_API_KEY
            if key:
                key = key.strip()
            model = model_name or "gemini-2.5-flash"
            return GeminiProvider(api_key=key, model_name=model, temperature=temperature, top_p=top_p, max_tokens=max_tokens)
        elif provider_lower == "ollama":
            model = model_name or settings.MODEL_NAME
            base_url = settings.OLLAMA_BASE_URL
            return OllamaProvider(base_url=base_url, model_name=model, temperature=temperature, top_p=top_p, max_tokens=max_tokens)
        else:
            # System defaults fallback selection
            if settings.GEMINI_API_KEY:
                key = settings.GEMINI_API_KEY.strip()
                return GeminiProvider(api_key=key, model_name="gemini-2.5-flash", temperature=temperature, top_p=top_p, max_tokens=max_tokens)
            else:
                return OllamaProvider(base_url=settings.OLLAMA_BASE_URL, model_name=settings.MODEL_NAME, temperature=temperature, top_p=top_p, max_tokens=max_tokens)
