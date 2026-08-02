from abc import ABC, abstractmethod
from typing import AsyncGenerator

class BaseLLMProvider(ABC):
    """
    Abstract base class defining the contract for all Large Language Model providers.
    Supports standard response generation as well as server-sent streaming responses.
    """

    @abstractmethod
    async def generate_response(self, prompt: str, system_prompt: str = None) -> str:
        """
        Generates a complete response synchronously.
        """
        pass

    @abstractmethod
    async def generate_response_stream(self, prompt: str, system_prompt: str = None) -> AsyncGenerator[str, None]:
        """
        Generates response chunks asynchronously as they become available.
        """
        yield ""
