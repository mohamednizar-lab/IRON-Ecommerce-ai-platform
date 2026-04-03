from fastapi import FastAPI

from app.config import get_settings
from app.routes.chat import router as chat_router
from app.routes.health import router as health_router
from app.routes.recommendations import router as recommendations_router
from app.routes.visual_search import router as visual_search_router
from app.schemas.common import EndpointDescriptor, ServiceInfoResponse

settings = get_settings()

app = FastAPI(
    title=settings.service_name,
    version=settings.service_version,
    summary="Local AI integration foundation for IRONA.",
)

app.include_router(health_router)
app.include_router(recommendations_router)
app.include_router(visual_search_router)
app.include_router(chat_router)


@app.get("/", response_model=ServiceInfoResponse)
def root() -> ServiceInfoResponse:
    return ServiceInfoResponse(
        service=settings.service_name,
        version=settings.service_version,
        environment=settings.environment,
        placeholderMode=settings.placeholder_mode,
        message=(
            "Local AI foundation routes are available. Recommendations can use live catalog similarity "
            "and personalized behavior signals when the backend APIs are configured, while other AI features remain placeholder-safe."
        ),
        endpoints=[
            EndpointDescriptor(method="GET", path="/", description="Service summary"),
            EndpointDescriptor(method="GET", path="/health", description="Readiness probe"),
            EndpointDescriptor(method="GET", path="/recommendations/", description="Catalog and behavior-based recommendations"),
            EndpointDescriptor(method="POST", path="/visual-search", description="Visual search placeholder"),
            EndpointDescriptor(method="POST", path="/chat", description="Store assistant placeholder"),
        ],
    )
