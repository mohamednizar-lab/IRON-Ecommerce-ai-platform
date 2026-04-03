from __future__ import annotations

from datetime import datetime, timezone
from uuid import uuid4

from pydantic import BaseModel, Field


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class EndpointDescriptor(BaseModel):
    method: str
    path: str
    description: str


class ServiceInfoResponse(BaseModel):
    service: str
    version: str
    environment: str
    placeholderMode: bool = True
    message: str
    endpoints: list[EndpointDescriptor]
    generatedAt: datetime = Field(default_factory=utc_now)


class HealthResponse(BaseModel):
    service: str
    version: str
    status: str = "ok"
    placeholderMode: bool = True
    message: str
    generatedAt: datetime = Field(default_factory=utc_now)


class BasePlaceholderResponse(BaseModel):
    feature: str
    placeholder: bool = True
    source: str = "local-ai-service"
    message: str
    requestId: str = Field(default_factory=lambda: uuid4().hex)
    generatedAt: datetime = Field(default_factory=utc_now)
