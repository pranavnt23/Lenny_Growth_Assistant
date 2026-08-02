import google.generativeai as genai
from typing import AsyncGenerator
from app.core.llm.base import BaseLLMProvider
from app.core.exceptions import LLMProviderError

class GeminiProvider(BaseLLMProvider):
    def __init__(
        self,
        api_key: str,
        model_name: str = "gemini-2.5-flash",
        temperature: float = 0.7,
        top_p: float = 0.9,
        max_tokens: int = 2048
    ):

        if not api_key or not api_key.strip():
            raise LLMProviderError("Google Gemini API Key is missing. Please configure it in your Settings.")
        self.api_key = api_key.strip()
        self.model_name = model_name
        self.temperature = temperature
        self.top_p = top_p
        self.max_tokens = max_tokens
        genai.configure(api_key=self.api_key)


    async def generate_response(self, prompt: str, system_prompt: str = None) -> str:
        try:
            generation_config = genai.types.GenerationConfig(
                temperature=self.temperature,
                top_p=self.top_p,
                max_output_tokens=self.max_tokens,
            )
            model = genai.GenerativeModel(
                model_name=self.model_name,
                generation_config=generation_config,
                system_instruction=system_prompt
            )
            response = model.generate_content(prompt)
            return response.text
        except Exception as e:
            msg = str(e)
            if "API_KEY_INVALID" in msg or "API key not valid" in msg:
                raise LLMProviderError("The provided Gemini API Key is invalid. Please update it in the settings panel or .env file.")
            raise LLMProviderError(f"Gemini API call failed: {msg}")

    async def generate_response_stream(self, prompt: str, system_prompt: str = None) -> AsyncGenerator[str, None]:
        try:
            generation_config = genai.types.GenerationConfig(
                temperature=self.temperature,
                top_p=self.top_p,
                max_output_tokens=self.max_tokens,
            )
            model = genai.GenerativeModel(
                model_name=self.model_name,
                generation_config=generation_config,
                system_instruction=system_prompt
            )
            response = model.generate_content(prompt, stream=True)
            for chunk in response:
                if chunk.text:
                    yield chunk.text
        except Exception as e:
            msg = str(e)
            if "API_KEY_INVALID" in msg or "API key not valid" in msg:
                raise LLMProviderError("The provided Gemini API Key is invalid. Please update it in the settings panel or .env file.")
            raise LLMProviderError(f"Gemini streaming failed: {msg}")
            yield ""


