# IRONA Frontend

This is the React + Vite storefront and admin frontend for IRONA.

## Environment

Copy `C:\Users\Mohamed Nizar\Downloads\project1.2\irona 3\.env.example` to `.env` and configure:

- `VITE_API_URL`
- `VITE_ENABLE_AI`

## Commands

```powershell
npm install
npm run dev
npm run build
```

## Release Notes

- Auth uses secure backend cookies with `withCredentials` enabled
- Orders, cart, products, categories, and profile are API-driven
- AI and demo routes remain in the codebase but are disabled by default
- Local storage is reserved for non-sensitive UI preferences such as theme and language
