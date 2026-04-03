from __future__ import annotations

from uuid import uuid4

from app.schemas.chat import ChatRequest, ChatResponse


def build_placeholder_chat_response(request: ChatRequest) -> ChatResponse:
    conversation_id = request.conversationId or uuid4().hex

    return ChatResponse(
        conversationId=conversation_id,
        message="Store assistant routing is ready, but live catalog grounding is not connected yet.",
        reply=(
            "The local store assistant foundation is connected, but product-aware answers, live price checks, "
            "and stock lookups are still placeholders for now."
        ),
    )
