# IRONA Commerce Platform

IRONA is a production-oriented e-commerce platform for bags and fashion accessories. The repository contains:

- `C:\Users\Mohamed Nizar\Downloads\project1.2\irona 3`: React + Vite storefront and admin UI
- `C:\Users\Mohamed Nizar\Downloads\project1.2\باك\SmartEcommerceAPI-master`: ASP.NET Core 8 API with business and data layers
- `C:\Users\Mohamed Nizar\Downloads\project1.2\ai-service`: FastAPI local AI foundation service with placeholder recommendations, visual search, and chat routes

## Architecture

- Frontend:
  - React 18, Vite, TypeScript, Tailwind CSS
  - Cookie-based session auth against the backend
  - Centralized API services for auth, products, categories, cart, orders, and profile
  - Feature flags keep AI/demo surfaces out of the production release path
- Backend:
  - ASP.NET Core 8
  - Layered business and data access architecture
  - SQL Server via Entity Framework Core
  - JWT issued by the API and stored in an `HttpOnly` cookie
  - Cloudinary-backed product image upload

## Production Changes Included

- Auth moved from frontend token storage to secure cookie-based sessions
- Checkout now stores a shipping address snapshot on each order
- Frontend product and category data contracts normalized to real backend DTOs
- Mock/local order persistence removed from the release path
- AI routes and widgets hidden behind feature flags with AI disabled by default
- Local AI integration foundation added across FastAPI, ASP.NET Core, and frontend service contracts
- Backend secrets removed from tracked config and moved to environment variables
- Swagger limited, CORS restricted, uploads validated, and rate limiting added

## Setup

### Frontend

1. Open `C:\Users\Mohamed Nizar\Downloads\project1.2\irona 3`
2. Copy `.env.example` to `.env`
3. Install dependencies with `npm install`
4. Start development with `npm run dev`

### Backend

1. Open `C:\Users\Mohamed Nizar\Downloads\project1.2\باك\SmartEcommerceAPI-master`
2. Copy `SmartE_Commerce\.env.example` values into your hosting environment or local user secrets
3. Ensure SQL Server is available and `ConnectionStrings__con` points to the target database
4. Apply EF Core migrations
5. Start the API with your normal `dotnet run` or published deployment command

### Local AI Service

1. Open `C:\Users\Mohamed Nizar\Downloads\project1.2\ai-service`
2. Copy `.env.example` to `.env` if you want to override defaults
3. Install dependencies with `pip install -r requirements.txt`
4. Start the service with `uvicorn app.main:app --reload --host 127.0.0.1 --port 8000`

## Environment Variables

Use these example files as the source of truth:

- Root combined reference: `C:\Users\Mohamed Nizar\Downloads\project1.2\.env.example`
- Frontend: `C:\Users\Mohamed Nizar\Downloads\project1.2\irona 3\.env.example`
- Backend: `C:\Users\Mohamed Nizar\Downloads\project1.2\باك\SmartEcommerceAPI-master\SmartE_Commerce\.env.example`
- AI service: `C:\Users\Mohamed Nizar\Downloads\project1.2\ai-service\.env.example`

## Database and Migrations

- Migration added for release hardening: `20260316093000_ReleaseHardening`
- New schema elements:
  - `Products.Brand`
  - `Order.Notes`
  - `OrderShippingAddress`

Recommended command flow once the .NET SDK is installed:

```powershell
dotnet ef database update --project SmartE_Commerce_Data --startup-project SmartE_Commerce
```

## Deployment

See `C:\Users\Mohamed Nizar\Downloads\project1.2\DEPLOYMENT.md` for:

- reverse proxy guidance
- secure cookie requirements
- migration and bootstrap steps
- frontend/backend deployment separation
- production checklist

## Verification Note

Local verification completed for the current repository state:

- `dotnet build SmartE_Commerce.sln` succeeded
- `npm install` and `npm run build` succeeded for the frontend
- `python -m compileall app` succeeded for `ai-service`
- FastAPI route import sanity check confirmed `/`, `/health`, `/recommendations/`, `/visual-search`, and `/chat`

Runtime verification against a live database and a running multi-service local stack is still separate from these build and import checks.
