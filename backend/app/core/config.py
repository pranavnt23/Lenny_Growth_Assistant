from pydantic_settings import BaseSettings
from pydantic import Field

class Settings(BaseSettings):
    DATABASE_URL: str = Field(default="postgresql://postgres.auzyobxlbbpcmzvfdnbh:vdetbmkhgvyresaedytgtyfyufyjfhfngjhfvghbhjbh@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres")
    OLLAMA_BASE_URL: str = Field(default="http://localhost:11434")
    MODEL_NAME: str = Field(default="llama3.2:3b")
    GEMINI_API_KEY: str = Field(default="")

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
