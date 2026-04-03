# Deployment Notes

## Recommended Topology

- Deploy the frontend and backend behind the same site or a shared parent domain.
- Terminate TLS at the reverse proxy.
- Forward HTTPS headers to the ASP.NET Core app.
- Serve the frontend from a stable origin listed in `Cors__AllowedOrigins`.

## Reverse Proxy And Cookies

Secure session cookies are enabled for production. For them to work correctly:

- use HTTPS in production
- keep `JWT__RequireSecureCookie=true`
- preserve the `Set-Cookie` header from the API
- forward `X-Forwarded-Proto` and `X-Forwarded-For`
- avoid cross-site API calls unless you intentionally redesign cookie policy and CORS

## Backend Deployment Steps

1. Set all backend environment variables from `SmartE_Commerce\.env.example`.
2. Publish the API.
3. Run EF Core migrations against the production database.
4. Keep `Swagger__Enabled=false` unless temporarily needed in a protected environment.
5. Keep `Features__AiEnabled=false` for the current release.
6. Leave `AdminBootstrap__Enabled=false` after first-time bootstrap.

## Frontend Deployment Steps

1. Set `VITE_API_URL` to the production API base URL.
2. Keep `VITE_ENABLE_AI=false`.
3. Build with `npm run build`.
4. Serve the generated static assets through your CDN or web server.

## First-Time Admin Bootstrap

Only enable admin bootstrap for an initial controlled deployment:

1. Set `AdminBootstrap__Enabled=true`
2. Provide `AdminBootstrap__Email` and `AdminBootstrap__Password`
3. Start the API once and verify the admin account is created
4. Immediately set `AdminBootstrap__Enabled=false`

## Production Checklist

- HTTPS enabled
- Secure cookie policy enabled
- Explicit CORS origins configured
- Database connection string provided through environment variables
- JWT secret stored outside source control
- Cloudinary credentials stored outside source control
- Swagger disabled
- AI feature flags disabled
- Default admin bootstrap disabled after setup
- Migrations applied
- Uploaded image validation verified
