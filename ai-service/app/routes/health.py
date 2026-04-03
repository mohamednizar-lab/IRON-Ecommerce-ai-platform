from fastapi import APIRouter

from app.config import get_settings
from app.schemas.common import HealthResponse

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    settings = get_settings()

    return HealthResponse(
        service=settings.service_name,
        version=settings.service_version,
        placeholderMode=settings.placeholder_mode,
        message="Service is healthy and returning placeholder-safe responses.",
    )
