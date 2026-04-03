from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.schemas.visual_search import (
    AcceptedVisualSearchInput,
    VisualSearchRequestContext,
    VisualSearchResponse,
)
from app.services.visual_search import build_placeholder_visual_search

router = APIRouter(tags=["visual-search"])


@router.post("/visual-search", response_model=VisualSearchResponse)
async def visual_search(
    image: UploadFile | None = File(default=None),
    imageUrl: str | None = Form(default=None),
    sessionId: str | None = Form(default=None),
    limit: int = Form(default=12, ge=1, le=30),
) -> VisualSearchResponse:
    normalized_image_url = imageUrl.strip() if imageUrl is not None else None
    normalized_image_url = normalized_image_url or None

    if image is None and normalized_image_url is None:
        raise HTTPException(status_code=400, detail="Either an uploaded image or imageUrl is required.")

    if image is not None and normalized_image_url is not None:
        raise HTTPException(status_code=400, detail="Provide either an uploaded image or imageUrl, not both.")

    request = VisualSearchRequestContext(sessionId=sessionId, limit=limit)

    accepted_input = AcceptedVisualSearchInput(sourceType="unknown")

    if image is not None:
        contents = await image.read()
        accepted_input = AcceptedVisualSearchInput(
            sourceType="upload",
            fileName=image.filename or "uploaded-image",
            contentType=image.content_type,
            sizeBytes=len(contents),
        )
    elif normalized_image_url:
        accepted_input = AcceptedVisualSearchInput(
            sourceType="url",
            imageUrl=normalized_image_url,
        )

    return build_placeholder_visual_search(request, accepted_input)
