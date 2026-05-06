"""
MedVision AI Pro 2.0 — Configuration
"""
from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    # OpenAI / Anthropic
    openai_api_key: str = ""
    anthropic_api_key: str = ""
    ai_provider: str = "openai"          # "openai" | "anthropic"
    ai_model: str = "gpt-4o"

    # App
    app_env: str = "development"
    secret_key: str = "change-me-in-production"
    allowed_origins: str = "http://localhost:3000,http://localhost:5173"

    # Database (SQLite default, swap to postgres in prod)
    database_url: str = "sqlite:///./medvision.db"

    # Limits
    max_report_length: int = 10000
    max_tokens: int = 4000

    class Config:
        env_file = ".env"
        case_sensitive = False


@lru_cache()
def get_settings() -> Settings:
    return Settings()
