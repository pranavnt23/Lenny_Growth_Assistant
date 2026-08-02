import httpx
import json
from typing import AsyncGenerator
from app.core.llm.base import BaseLLMProvider
from app.core.exceptions import LLMProviderError

class OllamaProvider(BaseLLMProvider):
    def __init__(
        self,
        base_url: str,
        model_name: str = "llama3.2:3b",
        temperature: float = 0.7,
        top_p: float = 0.9,
        max_tokens: int = 2048
    ):
        self.base_url = base_url.rstrip("/")
        self.model_name = model_name
        self.temperature = temperature
        self.top_p = top_p
        self.max_tokens = max_tokens

    async def generate_response(self, prompt: str, system_prompt: str = None) -> str:
        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        payload = {
            "model": self.model_name,
            "messages": messages,
            "stream": False,
            "options": {
                "temperature": self.temperature,
                "top_p": self.top_p,
                "num_predict": self.max_tokens
            }
        }

        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                response = await client.post(f"{self.base_url}/api/chat", json=payload)
                if response.status_code != 200:
                    raise LLMProviderError(f"Ollama server returned error status: {response.status_code}")
                data = response.json()
                return data.get("message", {}).get("content", "")
        except httpx.RequestError as e:
            raise LLMProviderError(f"Failed to connect to Ollama: {str(e)}")
        except Exception as e:
            raise LLMProviderError(f"Ollama operation failed: {str(e)}")

    async def generate_response_stream(self, prompt: str, system_prompt: str = None) -> AsyncGenerator[str, None]:
        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        payload = {
            "model": self.model_name,
            "messages": messages,
            "stream": True,
            "options": {
                "temperature": self.temperature,
                "top_p": self.top_p,
                "num_predict": self.max_tokens
            }
        }

        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                async with client.stream("POST", f"{self.base_url}/api/chat", json=payload) as response:
                    if response.status_code != 200:
                        raise LLMProviderError(f"Ollama server returned error status: {response.status_code}")
                    async for line in response.aiter_lines():
                        if not line.strip():
                            continue
                        try:
                            data = json.loads(line)
                            chunk = data.get("message", {}).get("content", "")
                            if chunk:
                                yield chunk
                        except json.JSONDecodeError:
                            continue
        except httpx.RequestError as e:
            raise LLMProviderError(f"Ollama connection interrupted: {str(e)}")
            yield ""
        except Exception as e:
            raise LLMProviderError(f"Ollama streaming operation failed: {str(e)}")
            yield ""

