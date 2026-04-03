from fastapi import APIRouter, Query

from app.schemas.recommendations import RecommendationRequestContext, RecommendationResponse
from app.services.recommendations import build_recommendations

router = APIRouter(prefix="/recommendations", tags=["recommendations"])


@router.get("/", response_model=RecommendationResponse)
def get_recommendations(
    userId: str | None = None,
    productId: int | None = None,
    sessionId: str | None = None,
    limit: int = Query(default=8, ge=1, le=20),
) -> RecommendationResponse:
    request = RecommendationRequestContext(
        userId=userId,
        productId=productId,
        sessionId=sessionId,
        limit=limit,
    )

    return build_recommendations(request)
