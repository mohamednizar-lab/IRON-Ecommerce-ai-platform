from __future__ import annotations

import os
from functools import lru_cache


def _read_bool(name: str, default: bool) -> bool:
    value = os.getenv(name)
    if value is None:
        return default

    return value.strip().lower() in {"1", "true", "yes", "on"}


class Settings:
    def __init__(self) -> None:
        self.service_name = os.getenv("AI_SERVICE_NAME", "IRONA Local AI Service")
        self.service_version = os.getenv("AI_SERVICE_VERSION", "0.1.0")
        self.environment = os.getenv("AI_SERVICE_ENVIRONMENT", "development")
        self.host = os.getenv("AI_SERVICE_HOST", "127.0.0.1")
        self.port = int(os.getenv("AI_SERVICE_PORT", "8000"))
        self.placeholder_mode = _read_bool("AI_PLACEHOLDER_MODE", True)
        self.catalog_api_base_url = self._normalize_base_url(
            os.getenv("AI_CATALOG_API_BASE_URL")
            or os.getenv("AI_BACKEND_API_BASE_URL")
            or "http://localhost:5020/api"
        )
        self.catalog_products_path = (os.getenv("AI_CATALOG_PRODUCTS_PATH", "Product/GetProducts")).lstrip("/")
        self.catalog_timeout_seconds = max(int(os.getenv("AI_CATALOG_TIMEOUT_SECONDS", "10")), 1)
        self.backend_api_key = os.getenv("AI_BACKEND_API_KEY", "IRONA_LOCAL_AI_BRIDGE_2026").strip()
        self.recommendation_user_context_path = (
            os.getenv("AI_RECOMMENDATION_USER_CONTEXT_PATH", "ai/recommendations/user-context")
        ).lstrip("/")

    @staticmethod
    def _normalize_base_url(value: str | None) -> str:
        if not value:
            return ""

        trimmed = value.strip()
        return trimmed if trimmed.endswith("/") else f"{trimmed}/"


@lru_cache
def get_settings() -> Settings:
    return Settings()
