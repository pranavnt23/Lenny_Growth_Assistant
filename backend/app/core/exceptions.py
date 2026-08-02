class LennyAssistantException(Exception):
    """Base exception class for all Lenny Growth Assistant errors."""
    def __init__(self, message: str, status_code: int = 500):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


class LLMProviderError(LennyAssistantException):
    """Exception raised when an LLM provider connection or response generation fails."""
    def __init__(self, message: str):
        super().__init__(message, status_code=502)


class DatabaseError(LennyAssistantException):
    """Exception raised when database query executions fail."""
    def __init__(self, message: str):
        super().__init__(message, status_code=500)


class NotFoundError(LennyAssistantException):
    """Exception raised when a requested resource is missing."""
    def __init__(self, message: str):
        super().__init__(message, status_code=404)


class ValidationError(LennyAssistantException):
    """Exception raised when validation checks fail on input payloads."""
    def __init__(self, message: str):
        super().__init__(message, status_code=400)
