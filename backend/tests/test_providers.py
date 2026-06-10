"""
Tests for the provider registry and GET /api/v1/providers endpoint.
"""

from app.providers import (
    MODEL_MAP,
    PROVIDER_CATALOG,
    FALLBACK_CHAINS,
    resolve_litellm_model,
    get_default_model,
    get_fallbacks,
)


# ── Unit tests for the registry module ──────────────────

class TestModelMap:
    def test_openai_model_resolves(self):
        """OpenAI models should resolve without a prefix."""
        assert resolve_litellm_model("openai", "gpt-4o") == "gpt-4o"

    def test_anthropic_model_resolves(self):
        """Anthropic models should resolve with anthropic/ prefix."""
        result = resolve_litellm_model("anthropic", "claude-3-5-sonnet")
        assert result == "anthropic/claude-3-5-sonnet-20241022"

    def test_gemini_model_resolves(self):
        """Gemini models should resolve with gemini/ prefix."""
        assert resolve_litellm_model("gemini", "gemini-1.5-pro") == "gemini/gemini-1.5-pro"

    def test_deepseek_model_resolves(self):
        assert resolve_litellm_model("deepseek", "deepseek-chat") == "deepseek/deepseek-chat"

    def test_unknown_returns_none(self):
        """An unregistered provider/model pair should return None."""
        assert resolve_litellm_model("unknown_provider", "fake-model") is None

    def test_model_map_has_minimum_entries(self):
        """We should have at least 10 model mappings."""
        assert len(MODEL_MAP) >= 10


class TestProviderCatalog:
    def test_catalog_has_all_providers(self):
        """Catalog should list at least 7 providers."""
        assert len(PROVIDER_CATALOG) >= 7

    def test_each_provider_has_models(self):
        """Every provider entry must have at least one model."""
        for p in PROVIDER_CATALOG:
            assert len(p["models"]) >= 1, f"{p['id']} has no models"

    def test_each_provider_has_id_and_name(self):
        for p in PROVIDER_CATALOG:
            assert "id" in p
            assert "name" in p


class TestFallbacks:
    def test_openai_has_fallbacks(self):
        fb = get_fallbacks("openai")
        assert len(fb) >= 1

    def test_unknown_provider_returns_empty(self):
        assert get_fallbacks("nonexistent") == []


class TestDefaultModel:
    def test_openai_default_is_gpt4o(self):
        assert get_default_model("openai") == "gpt-4o"

    def test_unknown_returns_none(self):
        assert get_default_model("nonexistent") is None


# ── API endpoint tests ──────────────────────────────────

class TestProvidersEndpoint:
    def test_list_providers_returns_200(self, client):
        response = client.get("/api/v1/providers")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "success"
        assert isinstance(data["data"], list)

    def test_list_fallbacks_returns_200(self, client):
        response = client.get("/api/v1/providers/fallbacks")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "success"
        assert isinstance(data["data"], dict)
