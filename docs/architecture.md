# CareerTrack — Architecture & Security Decisions

## Monorepo Structure

```
/
├── client/                 # React + Vite + Tailwind CSS frontend
│   └── src/
│       ├── components/     # Reusable UI primitives, modals, drawers
│       ├── context/        # AuthContext & ToastContext
│       ├── layouts/        # AuthLayout & DashboardLayout (dark navy sidebar)
│       ├── pages/          # Login, Register, Dashboard, Applications, Schedule, Profile
│       ├── services/       # Axios API client & endpoint modules
│       └── utils/          # Constants, formatters, URL safety checks
├── server/                 # Node.js + Express + Mongoose REST API
│   ├── src/
│   │   ├── config/         # Environment loader & MongoDB connection
│   │   ├── controllers/    # Request handlers (auth & applications)
│   │   ├── middleware/     # JWT auth, Zod validation, rate limiter, error handler
│   │   ├── models/         # User & Application Mongoose schemas + indexes
│   │   ├── routes/         # Express routers
│   │   ├── utils/          # ApiError, ApiResponse, asyncHandler, jwt, constants
│   │   ├── validation/     # Zod schemas
│   │   ├── app.js          # Decoupled Express app factory (for Supertest)
│   │   └── server.js       # Env check, DB connect, HTTP server startup
│   └── tests/              # Vitest + Supertest + mongodb-memory-server tests
└── docs/                   # Architecture, API reference, and Code0 placeholders
```

## Authentication & Token Storage Trade-offs

CareerTrack signs JWTs (`HS256`, configurable expiration via `JWT_EXPIRES_IN`) and stores them in an **HttpOnly cookie** (`careertrack_token`) by default rather than `localStorage`.

- **Why HttpOnly Cookies**: Protects the session token from being read by malicious client-side scripts (XSS mitigation). The browser attaches it automatically on credentialed requests (`withCredentials: true`).
- **Cookie Expiration & Algorithm**: JWTs are explicitly signed and verified with `HS256`. Cookie `maxAge` is parsed dynamically from `JWT_EXPIRES_IN` (default `7d`) so browser cookie lifetime matches token expiration.
- **CSRF Defense-in-Depth**: State-changing requests (`POST`, `PUT`, `PATCH`, `DELETE`) carrying the auth cookie are checked by `server/src/middleware/csrf.js`. Explicit `Origin` (or `Referer` origin) is validated first against `env.clientOrigins` so documented cross-origin HTTPS deployments (`COOKIE_SAME_SITE=none`, `COOKIE_SECURE=true`, explicit `CLIENT_URL`) continue to work safely while untrusted origins and origin-less `Sec-Fetch-Site: cross-site` requests return `403`.
- **Trade-off**: Cross-site deployments where the frontend and backend live on different top-level domains require `COOKIE_SAME_SITE=none`, `COOKIE_SECURE=true`, and exact CORS origin matching. In local development, Vite proxies `/api` to `http://localhost:5000`, keeping requests same-origin.
- **API Client Flexibility**: The authentication middleware also accepts `Authorization: Bearer <token>` headers to simplify automated testing or future non-browser clients.
- **Revocation Trade-off**: Because JWTs are stateless, logout clears the client cookie but does not maintain a server-side token blocklist. Short token lifetimes or a Redis/MongoDB refresh-token store would be the recommended next step for strict instant revocation.

## Data Isolation & Query Safety

- Every application query (`find`, `findOne`, `findOneAndUpdate`, `findOneAndDelete`, `countDocuments`, `aggregate`) explicitly scopes by `{ owner: req.user._id }`.
- Accessing another user's application ID returns `404 Not Found` rather than `403 Forbidden`, avoiding leaking whether a given record ID exists.
- Search inputs are regex-escaped before constructing `RegExp` queries to prevent ReDoS or malformed patterns.
- Update payloads are explicitly whitelisted before applying `$set` operations (preventing mass assignment of `owner`, `_id`, or internal timestamps).
- External job posting URLs are validated on both client and server to allow only `http:` and `https:` protocols (preventing `javascript:` XSS links).
- Optional date fields (`interviewDate`, `followUpDate`) on `PATCH` use a dedicated schema that preserves omitted fields (`undefined`) while still allowing explicit clearing via `null` or `""`.

## Security Controls

- **Passwords**: Hashed with `bcrypt` v6 (12 salt rounds), capped at 72 UTF-8 bytes in Zod validation to prevent silent bcrypt truncation, excluded from Mongoose queries via `select: false`, and stripped in `toJSON` / `toObject` transforms.
- **Headers**: Secured via `helmet()`.
- **CORS**: Explicit origin allow-list configured via `CLIENT_URL` with `credentials: true`. Disallowed origins return `403`.
- **Rate Limiting**: Stricter limiter on `/api/auth/register` and `/api/auth/login` (25 requests / 15 min) and general API limiter (300 requests / 15 min).
- **Validation**: All bodies, query strings, and MongoDB ObjectId params are validated with Zod before reaching controllers.
- **Error Handling**: Centralized middleware maps CastError, duplicate key (`11000`), ValidationError, and JWT errors to consistent JSON responses and suppresses stack traces and internal error details in production.
