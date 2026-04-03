# IRONA Local AI Service

This service provides a lightweight FastAPI foundation for future local AI features without shipping any heavy model dependencies yet.

## Current Scope

- `GET /`
- `GET /health`
- `GET /recommendations/`
- `POST /visual-search`
- `POST /chat`

All responses are explicitly marked as placeholders so the frontend and ASP.NET backend can integrate safely before recommendation ranking, image similarity, or catalog-grounded chat are implemented.

## Run Locally

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

## Environment

Copy `.env.example` to `.env` if you want to override defaults. The service currently reads:

- `AI_SERVICE_NAME`
- `AI_SERVICE_VERSION`
- `AI_SERVICE_ENVIRONMENT`
- `AI_SERVICE_HOST`
- `AI_SERVICE_PORT`
- `AI_PLACEHOLDER_MODE`

## Placeholder Contracts

### Recommendations

`GET /recommendations/?userId=...&productId=...&sessionId=...&limit=8`

Returns an empty recommendation list with request echo metadata.

### Visual Search

`POST /visual-search`

Accepts either:

- multipart field `image`
- multipart field `imageUrl`

Send exactly one of them per request.

Optional form fields:

- `sessionId`
- `limit`

Returns accepted-input metadata plus empty match lists.

### Chat

`POST /chat`

Accepts JSON:

```json
{
  "message": "Do you have similar bags?",
  "conversationId": "optional-session-id",
  "customerId": "optional-customer-id",
  "language": "en",
  "context": {
    "surface": "storefront"
  }
}
```

Returns a structured placeholder assistant reply plus room for future citations and product suggestions.
