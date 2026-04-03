from __future__ import annotations

from app.schemas.visual_search import (
    AcceptedVisualSearchInput,
    VisualSearchRequestContext,
    VisualSearchResponse,
)


def build_placeholder_visual_search(
    request: VisualSearchRequestContext,
    accepted_input: AcceptedVisualSearchInput,
) -> VisualSearchResponse:
    return VisualSearchResponse(
        request=request,
        acceptedInput=accepted_input,
        message="Visual search accepted the input, but image similarity and catalog matching are not connected yet.",
    )
