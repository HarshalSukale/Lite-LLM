"""
Provider Registry — the single source of truth for all LLM providers.

WHY A REGISTRY MATTERS:
  Without a registry, provider information gets scattered across route handlers,
  service classes, and config files. When you add a new provider you'd have to
  hunt through 5+ files. With a registry:
    1. Adding a new provider = adding one dict entry here.
    2. Route handlers, services, and fallback logic all read from this module.
    3. The MODEL_MAP, display metadata, and LiteLLM formatting rules live together.

HOW COMPANIES DO IT:
  At scale, this registry would be stored in a database or a YAML config fetched
  at startup. For our project, a Python dict is perfect — it's fast, type-safe,
  and version-controlled.
"""

from typing import Dict, List, Any, Optional
from app.core.config import settings


# ───────────────────────────────────────────────────────────────
# MODEL MAP
# ───────────────────────────────────────────────────────────────
# Maps a human-friendly "provider/model" pair to the exact string
# that LiteLLM expects. LiteLLM uses provider-prefixed model names
# (e.g. "deepseek/deepseek-chat") while OpenAI models have no prefix.
#
# SCALABILITY: to add a new model, just add one line here.
# ───────────────────────────────────────────────────────────────

MODEL_MAP: Dict[str, str] = {
    # OpenAI — no prefix needed, LiteLLM recognises them natively
    "openai/gpt-4o":               "gpt-4o",
    "openai/gpt-4o-mini":          "gpt-4o-mini",
    "openai/gpt-3.5-turbo":        "gpt-3.5-turbo",

    # Anthropic Claude
    "anthropic/claude-3-5-sonnet":         "anthropic/claude-3-5-sonnet-20241022",
    "anthropic/claude-3-5-haiku":          "anthropic/claude-3-5-haiku-20241022",
    "anthropic/claude-3-opus":             "anthropic/claude-3-opus-20240229",

    # Google Gemini
    "gemini/gemini-2.5-flash":     "gemini/gemini-2.5-flash",
    "gemini/gemini-2.5-pro":       "gemini/gemini-2.5-pro",
    "gemini/gemini-2.0-flash":     "gemini/gemini-2.0-flash",

    # DeepSeek
    "deepseek/deepseek-chat":      "deepseek/deepseek-chat",
    "deepseek/deepseek-coder":     "deepseek/deepseek-coder",

    # xAI / Grok
    "xai/grok-beta":               "xai/grok-beta",

    # NVIDIA NIM
    "nvidia/llama-3.1-8b-instruct": "nvidia_nim/meta/llama-3.1-8b-instruct",

    # Ollama (local)
    "ollama/llama3":               "ollama/llama3",
    "ollama/mistral":              "ollama/mistral",
}


# ───────────────────────────────────────────────────────────────
# PROVIDER CATALOG
# ───────────────────────────────────────────────────────────────
# Rich metadata used by the GET /providers endpoint and the frontend.
# `is_configured` is computed dynamically at request-time using the
# helper below, NOT hardcoded to True.
# ───────────────────────────────────────────────────────────────

PROVIDER_CATALOG: List[Dict[str, Any]] = [
    {
        "id": "openai",
        "name": "OpenAI",
        "icon": "⚡",
        "models": [
            {"id": "gpt-4o",        "name": "GPT-4o",        "context_window": 128_000},
            {"id": "gpt-4o-mini",    "name": "GPT-4o Mini",    "context_window": 128_000},
            {"id": "gpt-3.5-turbo",  "name": "GPT-3.5 Turbo",  "context_window": 16_385},
        ],
    },
    {
        "id": "anthropic",
        "name": "Anthropic Claude",
        "icon": "🎨",
        "models": [
            {"id": "claude-3-5-sonnet", "name": "Claude 3.5 Sonnet", "context_window": 200_000},
            {"id": "claude-3-5-haiku",  "name": "Claude 3.5 Haiku",  "context_window": 200_000},
            {"id": "claude-3-opus",     "name": "Claude 3 Opus",     "context_window": 200_000},
        ],
    },
    {
        "id": "gemini",
        "name": "Google Gemini",
        "icon": "✨",
        "models": [
            {"id": "gemini-2.5-flash", "name": "Gemini 2.5 Flash", "context_window": 1_048_576},
            {"id": "gemini-2.5-pro",   "name": "Gemini 2.5 Pro",   "context_window": 1_048_576},
            {"id": "gemini-2.0-flash", "name": "Gemini 2.0 Flash", "context_window": 1_048_576},
        ],
    },
    {
        "id": "deepseek",
        "name": "DeepSeek",
        "icon": "🧠",
        "models": [
            {"id": "deepseek-chat",  "name": "DeepSeek V3",    "context_window": 64_000},
            {"id": "deepseek-coder", "name": "DeepSeek Coder", "context_window": 64_000},
        ],
    },
    {
        "id": "xai",
        "name": "Grok / xAI",
        "icon": "🛸",
        "models": [
            {"id": "grok-beta", "name": "Grok Beta", "context_window": 128_000},
        ],
    },
    {
        "id": "nvidia",
        "name": "NVIDIA NIM",
        "icon": "🟢",
        "models": [
            {"id": "llama-3.1-8b-instruct", "name": "Llama 3.1 8B (NIM)", "context_window": 8_192},
        ],
    },
    {
        "id": "ollama",
        "name": "Ollama (Local)",
        "icon": "🦙",
        "models": [
            {"id": "llama3",  "name": "Llama 3 Local",  "context_window": 8_192},
            {"id": "mistral", "name": "Mistral Local",  "context_window": 8_192},
        ],
    },
]


# ───────────────────────────────────────────────────────────────
# FALLBACK CHAINS
# ───────────────────────────────────────────────────────────────
# When a primary provider fails (rate-limit, downtime, auth error),
# we try these alternatives in order.
#
# Format: { "provider_id": [ ("fallback_provider", "fallback_model"), ... ] }
# ───────────────────────────────────────────────────────────────

FALLBACK_CHAINS: Dict[str, List[Dict[str, str]]] = {
    "openai": [
        {"provider": "anthropic", "model": "claude-3-5-sonnet"},
        {"provider": "gemini",    "model": "gemini-2.5-flash"},
    ],
    "anthropic": [
        {"provider": "openai",  "model": "gpt-4o"},
        {"provider": "gemini",  "model": "gemini-2.5-flash"},
    ],
    "gemini": [
        {"provider": "openai",  "model": "gpt-4o-mini"},
    ],
    "deepseek": [
        {"provider": "openai",  "model": "gpt-4o-mini"},
        {"provider": "gemini",  "model": "gemini-2.5-flash"},
    ],
    "xai": [
        {"provider": "openai",  "model": "gpt-4o-mini"},
    ],
    "nvidia": [
        {"provider": "openai",  "model": "gpt-3.5-turbo"},
    ],
}


# ───────────────────────────────────────────────────────────────
# HELPER FUNCTIONS
# ───────────────────────────────────────────────────────────────

def resolve_litellm_model(provider: str, model: str) -> Optional[str]:
    """
    Convert a user-facing (provider, model) pair to the LiteLLM model string.

    Returns None if the pair is not registered.
    """
    key = f"{provider}/{model}"
    return MODEL_MAP.get(key)


def is_provider_configured(provider_id: str) -> bool:
    """Check if a provider has its API key set in the environment."""
    return provider_id in settings.get_configured_providers()


def get_provider_catalog_with_status() -> List[Dict[str, Any]]:
    """Return PROVIDER_CATALOG enriched with live is_configured status."""
    configured = settings.get_configured_providers()
    enriched = []
    for provider in PROVIDER_CATALOG:
        entry = {**provider, "is_configured": provider["id"] in configured}
        enriched.append(entry)
    return enriched


def get_default_model(provider: str) -> Optional[str]:
    """Return the first model id for a given provider."""
    for p in PROVIDER_CATALOG:
        if p["id"] == provider and p["models"]:
            return p["models"][0]["id"]
    return None


def get_fallbacks(provider: str) -> List[Dict[str, str]]:
    """Return the fallback chain for a provider."""
    return FALLBACK_CHAINS.get(provider, [])
