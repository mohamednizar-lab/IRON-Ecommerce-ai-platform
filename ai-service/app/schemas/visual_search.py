from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.common import BasePlaceholderResponse


class AcceptedVisualSearchInput(BaseModel):
    sourceType: Literal["upload", "url", "unknown"]
    fileName: str | None = None
    contentType: str | None = None
    sizeBytes: int | None = None
    imageUrl: str | None = None


class VisualSearchRequestContext(BaseModel):
    sessionId: str | None = None
    limit: int = Field(default=12, ge=1, le=30)


class VisualSearchMatch(BaseModel):
    productId: int
    score: float = Field(ge=0.0, le=1.0)
    reason: str | None = None


class VisualSearchResponse(BasePlaceholderResponse):
    feature: str = "visualSearch"
    request: VisualSearchRequestContext
    acceptedInput: AcceptedVisualSearchInput
    detectedLabels: list[str] = Field(default_factory=list)
    matches: list[VisualSearchMatch] = Field(default_factory=list)
    similarItems: list[VisualSearchMatch] = Field(default_factory=list)
