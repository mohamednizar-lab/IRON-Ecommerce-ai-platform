from __future__ import annotations

from pydantic import BaseModel, Field, field_validator

from app.schemas.common import BasePlaceholderResponse


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    conversationId: str | None = None
    customerId: str | None = None
    language: str | None = None
    context: dict[str, str] = Field(default_factory=dict)

    @field_validator("message")
    @classmethod
    def validate_message(cls, value: str) -> str:
        normalized = value.strip()
        if not normalized:
            raise ValueError("message must not be empty")

        return normalized


class ChatProductSuggestion(BaseModel):
    productId: int
    reason: str | None = None


class ChatResponse(BasePlaceholderResponse):
    feature: str = "chat"
    conversationId: str
    reply: str
    suggestions: list[ChatProductSuggestion] = Field(default_factory=list)
    citations: list[str] = Field(default_factory=list)
