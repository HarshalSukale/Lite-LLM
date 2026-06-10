"""
Configuration module — single source of truth for all application settings.

Uses pydantic-settings to load values from environment variables and .env files.
Every setting has a sensible default so the app can start with zero configuration
for local development, but all secrets MUST be overridden in production.
"""

from pathlib import Path
from typing import Optional, List
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


BACKEND_ROOT = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    """
    Application settings loaded from environment variables.

    Hierarchy (highest priority first):
      1. Actual OS environment variables
      2. Values in the .env file
      3. Defaults defined below
    """

    # ── App ──────────────────────────────────────────────
    PROJECT_NAME: str = "Multi-LLM Gateway Platform"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    DEBUG: bool = True
    ENVIRONMENT: str = "development"  # development | staging | production
    LOG_LEVEL: str = "INFO"           # DEBUG | INFO | WARNING | ERROR

    # ── Security & Auth ─────────────────────────────────
    SECRET_KEY: str = Field(default="CHANGE_ME_IN_PRODUCTION_use_openssl_rand_hex_32")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours

    # ── CORS ────────────────────────────────────────────
    # Comma-separated origins for CORS. "*" allows everything (dev only).
    CORS_ORIGINS: str = "*"

    # ── Rate Limiting ───────────────────────────────────
    RATE_LIMIT: str = "60/minute"  # slowapi format

    # ── Database ────────────────────────────────────────
    DATABASE_URL: str = "sqlite:///./gateway.db"

    # ── LLM Request Defaults ────────────────────────────
    REQUEST_TIMEOUT: int = 120       # seconds per LLM call
    DEFAULT_MAX_TOKENS: int = 2048
    DEFAULT_TEMPERATURE: float = 0.7
    MAX_RETRIES: int = 2             # retries before giving up on a provider

    # ── Provider API Keys ───────────────────────────────
    OPENAI_API_KEY: Optional[str] = None
    ANTHROPIC_API_KEY: Optional[str] = None
    GEMINI_API_KEY: Optional[str] = None
    DEEPSEEK_API_KEY: Optional[str] = None
    XAI_API_KEY: Optional[str] = None
    NVIDIA_NIM_API_KEY: Optional[str] = None
    OLLAMA_API_BASE: str = "http://localhost:11434"

    model_config = SettingsConfigDict(
        env_file=BACKEND_ROOT / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # ── Helpers ─────────────────────────────────────────
    @property
    def cors_origins_list(self) -> List[str]:
        """Parse CORS_ORIGINS string into a list."""
        if self.CORS_ORIGINS == "*":
            return ["*"]
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",")]

    def get_configured_providers(self) -> List[str]:
        """Return a list of provider names that have API keys set."""
        providers = []
        if self.OPENAI_API_KEY:
            providers.append("openai")
        if self.ANTHROPIC_API_KEY:
            providers.append("anthropic")
        if self.GEMINI_API_KEY:
            providers.append("gemini")
        if self.DEEPSEEK_API_KEY:
            providers.append("deepseek")
        if self.XAI_API_KEY:
            providers.append("xai")
        if self.NVIDIA_NIM_API_KEY:
            providers.append("nvidia")
        # Ollama is always "available" (local)
        providers.append("ollama")
        return providers


# Singleton instance used across the application
settings = Settings()
