from __future__ import annotations

from pydantic import BaseModel, Field

from app.schemas.common import BasePlaceholderResponse


class RecommendationRequestContext(BaseModel):
    userId: str | None = None
    productId: int | None = None
    sessionId: str | None = None
    limit: int = Field(default=8, ge=1, le=20)


class RecommendationItem(BaseModel):
    productId: int
    score: float = Field(ge=0.0, le=1.0)
    reason: str | None = None


class RecommendationResponse(BasePlaceholderResponse):
    feature: str = "recommendations"
    request: RecommendationRequestContext
    recommendations: list[RecommendationItem] = Field(default_factory=list)
