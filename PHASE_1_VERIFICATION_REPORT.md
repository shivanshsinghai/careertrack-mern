# CareerTrack — Phase 1 Read-Only Verification Report

**Project:** CareerTrack — Smart Job Application Management System  
**Developer:** Shivansh Singh  
**Assessment Context:** Software Developer Intern — Frigga Cloud  
**Audit Date:** December 30, 2026  
**Audit Scope:** Read-only inspection of the repository at `/home/antigravity` (no source code modified, no new features added)

> **Status Legend**
> - **Implemented and verified** — Implemented in code and confirmed working via automated test execution and/or live browser verification.
> - **Implemented but not verified** — Implemented in code, linted/compiled cleanly, but not directly executed end-to-end (e.g., missing live credentials or specific UI path not exercised).
> - **Partially implemented** — Core capability exists, with notable gaps or missing companion UI/behavior.
> - **Not implemented** — Not present in the codebase.

---

## 1. Complete Implementation Summary

CareerTrack is structured as a three-package monorepo (`root`, `server/`, `client/`) with supporting documentation in `docs/` and `README.md`.

- **Backend (`server/`):** ES-module Node.js + Express 4 REST API using Mongoose 8, JWT authentication stored in HttpOnly cookies (with optional `Authorization: Bearer <token>` header support), `bcrypt` password hashing, Zod request validation, Helmet security headers, explicit CORS origin allow-listing, rate limiting (`express-rate-limit`), Morgan logging, and centralized error handling. Express app creation (`server/src/app.js`) is separated from DB connection and HTTP startup (`server/src/server.js`) to support Supertest integration testing.
- **Frontend (`client/`):** React 18 + Vite 6 + JavaScript SPA styled with Tailwind CSS v3, using React Router v7 for navigation, Axios (`withCredentials: true`) for API calls, Lucide React icons, and Recharts for dashboard status visualization. No `localStorage`, `sessionStorage`, or hardcoded mock dashboard data is used anywhere in `client/src` or `server/src` (verified via ripgrep scan).
- **Database Integration:** Real Mongoose schemas (`User`, `Application`) with compound indexes and strict owner scoping (`{ owner: req.user._id }`). Automated tests and browser verification ran against real MongoDB via `mongodb-memory-server`. **No live MongoDB Atlas connection has been verified** because no `server/.env` file or Atlas URI is present.
- **Verification Snapshot:**
  - ESLint (`server` + `client`): **Passed** (0 errors, 0 warnings; freshly re-run during this audit).
  - Production build (`vite build`): **Passed** (`client/dist/` built Dec 30, 2026 19:40 UTC; not re-run during audit to keep repo untouched).
  - Automated API integration tests (`vitest run`): **Passed 12/12 tests** across 2 test files (freshly re-run during this audit).
  - Live browser verification: Executed prior to 3 minor UI polish edits (`ApplicationModal.jsx`, `ToastContainer.jsx`, `StatCard.jsx`). Core login/register/CRUD/dashboard/filter/schedule/profile workflows passed; post-polish visual re-check and a few secondary UI interactions remain pending.
  - Security dependency audit (`npm audit`): Client **0 vulnerabilities**; Server **5 production vulnerabilities (2 high, 3 critical)** and **13 total including devDependencies (3 moderate, 2 high, 8 critical)**.

---

## 2. Project Folder Structure

Excluding `node_modules/`, `client/dist/`, `coverage/`, and host home dotfiles/directories (`.android`, `.cache`, `.gradle`, `.npm`, `.gemini`, `.bashrc`, `.bash_logout`, `.profile`):

```text
/home/antigravity/
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
├── docs/
│   ├── api.md
│   ├── architecture.md
│   └── code0-activities.md
├── client/
│   ├── .env.example
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vite.config.js
│   ├── public/
│   │   └── favicon.svg
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       ├── main.jsx
│       ├── components/
│       │   ├── ApplicationDetailDrawer.jsx
│       │   ├── ApplicationModal.jsx
│       │   ├── ConfirmDialog.jsx
│       │   ├── EmptyState.jsx
│       │   ├── LoadingSpinner.jsx
│       │   ├── PageHeader.jsx
│       │   ├── ProtectedRoute.jsx
│       │   ├── StatCard.jsx
│       │   ├── StatusBadge.jsx
│       │   └── ToastContainer.jsx
│       ├── context/
│       │   ├── AuthContext.jsx
│       │   └── ToastContext.jsx
│       ├── layouts/
│       │   ├── AuthLayout.jsx
│       │   └── DashboardLayout.jsx
│       ├── pages/
│       │   ├── ApplicationsPage.jsx
│       │   ├── DashboardPage.jsx
│       │   ├── InterviewsFollowUpsPage.jsx
│       │   ├── LoginPage.jsx
│       │   ├── NotFoundPage.jsx
│       │   ├── ProfilePage.jsx
│       │   └── RegisterPage.jsx
│       ├── services/
│       │   ├── api.js
│       │   ├── applicationService.js
│       │   └── authService.js
│       └── utils/
│           ├── constants.js
│           └── formatters.js
└── server/
    ├── .env.example
    ├── eslint.config.js
    ├── package.json
    ├── package-lock.json
    ├── vitest.config.js
    ├── src/
    │   ├── app.js
    │   ├── server.js
    │   ├── config/
    │   │   ├── db.js
    │   │   └── env.js
    │   ├── controllers/
    │   │   ├── applicationController.js
    │   │   └── authController.js
    │   ├── middleware/
    │   │   ├── auth.js
    │   │   ├── errorHandler.js
    │   │   ├── rateLimiter.js
    │   │   └── validate.js
    │   ├── models/
    │   │   ├── Application.js
    │   │   └── User.js
    │   ├── routes/
    │   │   ├── applicationRoutes.js
    │   │   ├── authRoutes.js
    │   │   └── index.js
    │   ├── utils/
    │   │   ├── ApiError.js
    │   │   ├── ApiResponse.js
    │   │   ├── asyncHandler.js
    │   │   ├── constants.js
    │   │   └── jwt.js
    │   └── validation/
    │       ├── applicationSchemas.js
    │       └── authSchemas.js
    └── tests/
        ├── applications.test.js
        ├── auth.test.js
        └── setup.js
```

> Note: `git status` reported `fatal: not a git repository (or any of the parent directories): .git`. Version control has not yet been initialized.

---

## 3. Installed Dependencies & Exact Versions

Versions below were read directly via `npm ls --depth=0` in each package directory.

### Root (`/home/antigravity/package.json`)
| Package | Installed Version | Type |
| --- | --- | --- |
| `concurrently` | `9.2.5` | devDependency |

### Backend (`server/package.json`)
| Package | Installed Version | Type |
| --- | --- | --- |
| `bcrypt` | `5.1.1` | dependency |
| `cookie-parser` | `1.4.7` | dependency |
| `cors` | `2.8.6` | dependency |
| `dotenv` | `16.6.1` | dependency |
| `express` | `4.22.3` | dependency |
| `express-rate-limit` | `7.5.1` | dependency |
| `helmet` | `8.3.1` | dependency |
| `jsonwebtoken` | `9.0.3` | dependency |
| `mongoose` | `8.24.15` | dependency |
| `morgan` | `1.12.1` | dependency |
| `zod` | `3.25.76` | dependency |
| `@eslint/js` | `9.39.5` | devDependency |
| `eslint` | `9.39.5` | devDependency |
| `globals` | `15.15.0` | devDependency |
| `mongodb-memory-server` | `10.4.3` | devDependency |
| `supertest` | `7.3.2` | devDependency |
| `vitest` | `2.1.9` | devDependency |

### Frontend (`client/package.json`)
| Package | Installed Version | Type |
| --- | --- | --- |
| `axios` | `1.23.0` | dependency |
| `lucide-react` | `0.469.0` | dependency |
| `react` | `18.3.1` | dependency |
| `react-dom` | `18.3.1` | dependency |
| `react-router-dom` | `7.18.8` | dependency |
| `recharts` | `2.15.4` | dependency |
| `@eslint/js` | `9.39.5` | devDependency |
| `@vitejs/plugin-react` | `4.7.0` | devDependency |
| `autoprefixer` | `10.7.1` | devDependency |
| `eslint` | `9.39.5` | devDependency |
| `eslint-plugin-react` | `7.37.5` | devDependency |
| `eslint-plugin-react-hooks` | `5.2.0` | devDependency |
| `eslint-plugin-react-refresh` | `0.4.26` | devDependency |
| `globals` | `15.15.0` | devDependency |
| `postcss` | `8.5.35` | devDependency |
| `tailwindcss` | `3.4.19` | devDependency |
| `vite` | `6.4.6` | devDependency |

---

## 4. Implemented Features & Completion Status

| Feature | Classification | Evidence & Notes |
| --- | --- | --- |
| User registration (API + UI) | Implemented and verified | `server/src/controllers/authController.js`, `client/src/pages/RegisterPage.jsx`; verified in `server/tests/auth.test.js` and browser run. |
| User login (API + UI) | Implemented and verified (API); Implemented but not verified (UI positive/negative paths) | `server/src/controllers/authController.js`, `client/src/pages/LoginPage.jsx`; login & wrong-password tested in `auth.test.js`. Browser run registered directly into `/dashboard`; login form was only attempted pre-CORS fix. |
| User logout (API + UI) | Implemented and verified (API); Implemented but not verified (UI button) | `authController.js`, `DashboardLayout.jsx`, `ProfilePage.jsx`; verified in `auth.test.js`. |
| Password hashing (`bcrypt`) | Implemented and verified | `server/src/models/User.js` (`SALT_ROUNDS = 12`); `$2b$` hash asserted in `auth.test.js`. |
| Protected routes & authenticated API | Implemented and verified | `server/src/middleware/auth.js`, `client/src/components/ProtectedRoute.jsx`; `401` checks in both test files and browser redirect to `/login`. |
| Cross-user ownership isolation | Implemented and verified | All queries in `applicationController.js` scoped by `{ owner: req.user._id }`; verified in `applications.test.js` (Alice vs Bob returns `404`). |
| Profile viewing & updating | Implemented and verified | `authController.js`, `ProfilePage.jsx`; verified in `auth.test.js` and browser run (`Location` update). |
| Password change (API + UI) | Implemented and verified (API); Implemented but not verified (UI form) | `authController.js`, `authSchemas.js`, `ProfilePage.jsx`; API verified in `auth.test.js`. UI form not submitted in browser run. |
| Add application (API + UI) | Implemented and verified | `applicationController.js`, `ApplicationModal.jsx`; verified in `applications.test.js` and browser run (3 apps added). |
| View application details drawer | Implemented and verified | `ApplicationDetailDrawer.jsx`; verified in browser run on `Frigga Cloud`. |
| Edit application (API + UI) | Implemented and verified (API); Implemented but not verified (UI edit modal) | `applicationController.js`, `ApplicationModal.jsx`; PATCH tested in `applications.test.js`. Edit modal UI not exercised in browser run. |
| Delete application with confirmation dialog | Implemented and verified (API); Implemented but not verified (UI dialog) | `applicationController.js`, `ConfirmDialog.jsx`, `ApplicationsPage.jsx`; DELETE tested in `applications.test.js`. UI confirmation modal was not clicked in browser run. |
| Inline / drawer status update | Implemented and verified | `PATCH /api/applications/:id/status`, `ApplicationsPage.jsx`, `ApplicationDetailDrawer.jsx`; verified in `applications.test.js` and browser run (`Applied` → `Assessment`). |
| Dashboard KPIs (live DB aggregation) | Implemented and verified | `getDashboardStats` in `applicationController.js`, `DashboardPage.jsx`; verified in `applications.test.js` and browser run. |
| Status distribution chart (Recharts) | Implemented and verified | `DashboardPage.jsx` (`BarChart`); rendered and updated live after status change in browser run. |
| Recent applications table (Dashboard) | Implemented and verified | `DashboardPage.jsx`; populated from API and persisted across reload. |
| Search by company or job title | Implemented and verified | `applicationController.js` (escaped regex), `ApplicationsPage.jsx` (300ms debounce); verified in tests & browser run. |
| Filter by status & employment type | Implemented and verified (status UI + API); Implemented but not verified (type UI) | `ApplicationsPage.jsx`, `applicationController.js`; both verified in `applications.test.js`; status filter verified in browser run. |
| Sort by application date | Implemented and verified (API); Implemented but not verified (UI dropdown) | `applicationController.js`, `ApplicationsPage.jsx`; `asc`/`desc` verified in `applications.test.js`. |
| Pagination controls | Partially implemented | Backend supports `page`, `limit`, and returns `meta.totalPages` (`applicationController.js`, `applicationSchemas.js`). Frontend hardcodes `limit: 100` in `ApplicationsPage.jsx` with no pagination UI. |
| Upcoming interviews list | Implemented and verified | `getSchedule` in `applicationController.js`, `InterviewsFollowUpsPage.jsx`; verified in tests & browser run. |
| Upcoming & overdue follow-ups | Implemented and verified | `getSchedule`, `getDashboardStats`, `DashboardPage.jsx`, `InterviewsFollowUpsPage.jsx`; verified in tests & browser run. |
| One-click "Mark done" follow-up clear | Implemented but not verified | `handleClearFollowUp` in `InterviewsFollowUpsPage.jsx` (calls `PATCH` with `{ followUpDate: null }`). Code exists; not clicked in browser run. |
| Auth rate limiting | Implemented but not verified | `server/src/middleware/rateLimiter.js` (`skip: () => process.env.NODE_ENV === 'test'`). Not load-tested outside test mode. |
| Live MongoDB Atlas connectivity | Implemented but not verified | `server/src/config/db.js`, `server/src/config/env.js`, `server/.env.example`; no `server/.env` / Atlas URI available. |
| Code0 genuine usage (3–5 activities) | Not implemented (placeholder only) | `docs/code0-activities.md` contains honest empty placeholders only. Antigravity is not Code0. |
| Post-polish UI re-check | Implemented but not verified | `ApplicationModal.jsx` pinned footer, `ToastContainer.jsx` top-right placement, and `StatCard.jsx` label sizing were edited after the last browser session. |

---

## 5. MongoDB Connection & Database Integration Status

- **Connection Layer:** `server/src/config/db.js` enables `mongoose.set('strictQuery', true)`, connects via `mongoose.connect(uri, { autoIndex: true, serverSelectionTimeoutMS: 10000 })`, and exposes `disconnectDatabase()`.
- **Startup Guard:** `server/src/server.js` invokes `validateEnv()` (`server/src/config/env.js`) before connecting; it fails fast if `MONGODB_URI` or `JWT_SECRET` is missing, and requires `JWT_SECRET.length >= 32` when `NODE_ENV === 'production'`.
- **Environment Files Present:** Only `server/.env.example` and `client/.env.example` exist. Neither `server/.env` nor `client/.env` exists in the workspace.
- **Current Verification Status:**
  - **Real Mongoose + MongoDB engine:** **Verified** using `mongodb-memory-server@10.4.3` (MongoDB `7.0.24` binary) in both Vitest integration tests and temporary browser verification.
  - **MongoDB Atlas (cloud):** **Not verified** — awaiting real `MONGODB_URI` credentials.
  - **Mock/localStorage fallback:** None present in application code.

---

## 6. Database Schemas & Relationships

### `User` Collection (`server/src/models/User.js`)
| Field | Type / Constraints | Default | Notes |
| --- | --- | --- | --- |
| `_id` | `ObjectId` | auto | Primary key |
| `name` | `String`, required, trim, min 2, max 80 | — | |
| `email` | `String`, required, unique, lowercase, trim, max 160 | — | Unique index enforced |
| `password` | `String`, required, min 8, `select: false` | — | Bcrypt hashed (`SALT_ROUNDS = 12`) in `pre('save')` hook; stripped in `toJSON` / `toObject` |
| `targetRole` | `String`, trim, max 100 | `""` | Optional |
| `location` | `String`, trim, max 100 | `""` | Optional |
| `bio` | `String`, trim, max 400 | `""` | Optional |
| `createdAt`, `updatedAt` | `Date` (`timestamps: true`) | auto | `__v` stripped on serialization |

Instance method: `comparePassword(candidatePassword)` via `bcrypt.compare`.

### `Application` Collection (`server/src/models/Application.js`)
| Field | Type / Constraints | Default | Notes |
| --- | --- | --- | --- |
| `_id` | `ObjectId` | auto | Primary key |
| `owner` | `ObjectId`, `ref: 'User'`, required, indexed | — | Ownership FK to `User._id` |
| `companyName` | `String`, required, trim, max 120 | — | |
| `jobTitle` | `String`, required, trim, max 140 | — | |
| `location` | `String`, required, trim, max 120 | — | |
| `employmentType` | `String`, enum `['Internship', 'Full-time', 'Part-time', 'Contract']`, required | `'Internship'` | |
| `applicationUrl` | `String`, trim, max 500 | `""` | Validated `http:`/`https:` at Zod layer |
| `applicationDate` | `Date`, required | `Date.now` | |
| `status` | `String`, enum `['Saved', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected', 'Withdrawn']`, required | `'Applied'` | |
| `interviewDate` | `Date` | `null` | Optional |
| `followUpDate` | `Date` | `null` | Optional |
| `notes` | `String`, trim, max 2000 | `""` | Optional |
| `createdAt`, `updatedAt` | `Date` (`timestamps: true`) | auto | `__v` stripped on `toJSON` |

**Relationship:** One-to-Many (`User` 1 → N `Application` via `Application.owner`).  
**Compound Indexes:** `{ owner: 1, applicationDate: -1 }`, `{ owner: 1, status: 1 }`, `{ owner: 1, employmentType: 1 }`, `{ owner: 1, interviewDate: 1 }`, `{ owner: 1, followUpDate: 1 }`.

---

## 7. Implemented REST API Endpoints

Mounted under `/api` via `server/src/routes/index.js`, `authRoutes.js`, and `applicationRoutes.js`. Consistent envelope via `server/src/utils/ApiResponse.js`: `{ success, message, data?, meta? }`.

| Method | Endpoint | Auth | Middleware / Validation | Status |
| --- | --- | --- | --- | --- |
| `GET` | `/api/health` | Public | `apiRateLimiter` | Implemented but not directly tested in Vitest |
| `POST` | `/api/auth/register` | Public | `authRateLimiter`, `validate(registerSchema)` | Implemented and verified |
| `POST` | `/api/auth/login` | Public | `authRateLimiter`, `validate(loginSchema)` | Implemented and verified |
| `POST` | `/api/auth/logout` | Public | Clears `careertrack_token` cookie | Implemented and verified |
| `GET` | `/api/auth/me` | Required | `authenticate` | Implemented and verified |
| `PATCH` | `/api/auth/profile` | Required | `authenticate`, `validate(updateProfileSchema)` | Implemented and verified |
| `PATCH` | `/api/auth/password` | Required | `authenticate`, `validate(changePasswordSchema)` | Implemented and verified |
| `GET` | `/api/applications` | Required | `authenticate`, `validate(listApplicationsQuerySchema)` | Implemented and verified |
| `POST` | `/api/applications` | Required | `authenticate`, `validate(createApplicationSchema)` | Implemented and verified |
| `GET` | `/api/applications/:id` | Required | `authenticate`, `validate(idParamSchema)` | Implemented and verified |
| `PATCH` | `/api/applications/:id` | Required | `authenticate`, `validate(updateApplicationSchema)` | Implemented and verified |
| `PATCH` | `/api/applications/:id/status` | Required | `authenticate`, `validate(updateStatusSchema)` | Implemented and verified |
| `DELETE` | `/api/applications/:id` | Required | `authenticate`, `validate(idParamSchema)` | Implemented and verified |
| `GET` | `/api/applications/stats/dashboard` | Required | `authenticate` | Implemented and verified |
| `GET` | `/api/applications/stats/schedule` | Required | `authenticate` | Implemented and verified |

---

## 8. Authentication & Authorization Implementation

- **Token Issuance & Cookies (`server/src/utils/jwt.js`):** Signs JWT with `{ sub: String(userId) }` and configurable `JWT_EXPIRES_IN` (default `'7d'`). Stores token in `careertrack_token` cookie with `httpOnly: true`, `sameSite` from `COOKIE_SAME_SITE` (default `'lax'`), `secure: process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production'`, `path: '/'`, and hardcoded `maxAge: 7 * 24 * 60 * 60 * 1000`.
- **Token Verification (`server/src/middleware/auth.js`):** Extracts token from `req.cookies.careertrack_token` first, falling back to `Authorization: Bearer <token>`. Verifies signature/expiration, queries `User.findById(decoded.sub)`, attaches `req.user`, and returns `401` on missing/invalid/expired tokens or deleted users.
- **Authorization / Ownership:** All `/api/applications/*` routes run `router.use(authenticate)` (`applicationRoutes.js`). Every DB query includes `owner: req.user._id`. Cross-user access returns `404` (avoiding record existence leakage).
- **Frontend Session Hydration (`client/src/context/AuthContext.jsx`):** Calls `GET /api/auth/me` on mount using Axios `withCredentials: true`. `ProtectedRoute.jsx` shows a loading spinner until hydration resolves, then redirects unauthenticated users to `/login` preserving `state.from`.
- **Trade-offs (documented in `docs/architecture.md`):** HttpOnly cookies mitigate XSS token theft; cross-origin production deployments require `COOKIE_SAME_SITE=none`, `COOKIE_SECURE=true`, and exact CORS allow-listing. Logout clears the cookie without a server-side token blocklist.

---

## 9. Frontend Pages & Components

### Layouts & Context
- `client/src/layouts/AuthLayout.jsx` — Split dark navy branding panel + form card (responsive on mobile).
- `client/src/layouts/DashboardLayout.jsx` — Fixed dark navy sidebar (`bg-navy-900`), active indigo nav state, mobile slide-out drawer, user avatar block, and sign-out button.
- `client/src/context/AuthContext.jsx` — Auth state (`user`, `loading`, `isAuthenticated`, `login`, `register`, `logout`, `refreshUser`, `updateUserState`).
- `client/src/context/ToastContext.jsx` — Global toast notification queue (`success`, `error`, `info`, auto-dismiss 4s).

### Pages (`client/src/pages/`)
- `LoginPage.jsx` (`/login`) — Email/password login form, password visibility toggle, inline alert, redirect support.
- `RegisterPage.jsx` (`/register`) — Name, email, optional target role, password, confirm password with client + server validation.
- `DashboardPage.jsx` (`/dashboard`) — 5 KPI cards, Recharts `BarChart`, upcoming/overdue follow-ups list, recent applications table, Add Application modal.
- `ApplicationsPage.jsx` (`/applications`) — Search bar, status & employment type filters, sort order, desktop table with inline status `<select>`, mobile card view, detail drawer, edit modal, delete confirmation.
- `InterviewsFollowUpsPage.jsx` (`/schedule`) — Tabbed view for Interviews (upcoming/past) and Follow-ups (overdue/upcoming) with edit and "Mark done" actions.
- `ProfilePage.jsx` (`/profile`) — Account summary card, personal info form, change password form, sign-out button.
- `NotFoundPage.jsx` (`*`) — 404 fallback page with link back to `/dashboard`.

### Reusable Components (`client/src/components/`)
- `ProtectedRoute.jsx`, `PageHeader.jsx`, `StatCard.jsx`, `StatusBadge.jsx`, `EmptyState.jsx`, `LoadingSpinner.jsx`, `ToastContainer.jsx`, `ConfirmDialog.jsx`, `ApplicationModal.jsx`, `ApplicationDetailDrawer.jsx`.

---

## 10. Frontend & Backend Integration Status

- **Dev Proxy (`client/vite.config.js`):** Proxies `/api` to `http://localhost:5000` with `changeOrigin: true`.
- **API Client (`client/src/services/api.js`):** Axios instance with `baseURL: import.meta.env.VITE_API_URL || '/api'`, `withCredentials: true`, `timeout: 15000`, and helpers `extractErrorMessage` / `extractFieldErrors`.
- **Service Modules:**
  - `authService.js`: `register`, `login`, `logout`, `getMe`, `updateProfile`, `changePassword`.
  - `applicationService.js`: `list`, `getById`, `create`, `update`, `updateStatus`, `remove`, `getDashboardStats`, `getSchedule`.
- **Status:** **Implemented and verified** for registration, session hydration, application create/list/search/filter/status-patch, dashboard stats, schedule fetch, and profile update. `remove`, `update` (full modal edit), `login` (UI), `logout` (UI), and `changePassword` (UI) are wired to verified backend endpoints but were not individually clicked in the browser run.

---

## 11. Input Validation & Error Handling Implementation

- **Server-side Validation (`server/src/validation/` + `middleware/validate.js`):**
  - `authSchemas.js`: Zod validation for email normalization, name length (2–80), password policy (8–128 chars, ≥1 letter and ≥1 number), optional profile fields, and password change (`newPassword !== currentPassword`).
  - `applicationSchemas.js`: Zod validation for 24-hex ObjectId params, required strings/lengths, status & employment type enums, `http:`/`https:` URL check, valid date coercion (optional dates transform `""`/`null`/`undefined` → `null`), non-empty PATCH refinement, and query param bounds (`page >= 1`, `limit 1–100`).
  - Note: Parsed query values are attached cleanly to `req.validatedQuery` without mutating `req.query`.
- **Client-side Validation:** Inline validation on `LoginPage.jsx`, `RegisterPage.jsx`, `ApplicationModal.jsx` (including URL protocol check), and `ProfilePage.jsx`; server field errors (`errors[]`) are mapped back to fields via `extractFieldErrors`.
- **Centralized Error Handling (`server/src/middleware/errorHandler.js`):**
  - `notFoundHandler` returns `404` `ApiError` for unknown routes.
  - Maps Mongoose `CastError` → `400`, duplicate key `11000` → `409`, `ValidationError` → `400`, `JsonWebTokenError`/`TokenExpiredError` → `401`, invalid JSON (`entity.parse.failed`) → `400`.
  - Masks `5xx` error messages in `production` and never includes stack traces in JSON responses.
  - `server/src/app.js` returns `ApiError(403, 'Origin not allowed by CORS.')` for disallowed CORS origins (logged via Morgan positioned before `cors()`).

---

## 12. Security Measures Implemented

- **Password Security:** `bcrypt` (12 salt rounds), `select: false`, `toJSON`/`toObject` deletion of `password` and `__v`.
- **JWT Cookie Security:** `httpOnly: true`, configurable `sameSite`, `secure` enabled when `COOKIE_SECURE=true` or `NODE_ENV=production`.
- **HTTP Headers:** `helmet()` enabled globally (`server/src/app.js`).
- **CORS:** Explicit allow-list parsed from `CLIENT_URL` (defaults to `http://localhost:5173,http://127.0.0.1:5173` in dev) with `credentials: true`.
- **Rate Limiting (`server/src/middleware/rateLimiter.js`):**
  - Auth endpoints (`/register`, `/login`): `25` requests per `15` min window.
  - General `/api`: `300` requests per `15` min window.
  - Note: Skipped when `NODE_ENV === 'test'`.
- **Injection & XSS Defenses:**
  - Strict `{ owner: req.user._id }` scoping on all application operations.
  - Regex metacharacter escaping (`escapeRegex`) on search strings.
  - Whitelisted field copying on profile/application `$set` updates.
  - Request body limit `1mb`.
  - Safe URL check (`getSafeUrl` on client + Zod URL check on server) blocking `javascript:` links; `rel="noopener noreferrer"` on external anchors.
- **Secrets Handling:** `.env` files are listed in `.gitignore`. Code scan confirmed zero hardcoded secrets, credentials, or Atlas URIs in `server/src` and `client/src`.
- **Dependency Audit Findings (`npm audit`, run during this audit):**
  - `client/`: **0 vulnerabilities**.
  - `server/` (`--omit=dev`): **5 vulnerabilities (2 high, 3 critical)**:
    - `mongodb` driver via `mongoose@8.24.15` (3 critical advisories: `GHSA-qmhq-mh7j-xr7c`, `GHSA-77w5-j825-v4qm`, `GHSA-c5cf-gf4q-92vj`; `npm audit` indicates breaking upgrade to `mongoose@9.14.2`).
    - `tar` via `@mapbox/node-pre-gyp` (transitive from `bcrypt@5.1.1`; critical advisories; non-breaking `npm audit fix` reported available).
    - `zod@3.25.76` (high advisory `GHSA-mrhx-c7xc-m3w5`; `npm audit` indicates breaking upgrade to `zod@4.6.7`).
  - `server/` (all deps incl. dev): **13 vulnerabilities (3 moderate, 2 high, 8 critical)** (adds `vitest`/`tinypool` dev advisories).

---

## 13. Actual Automated Test Results

Re-run live during this read-only audit via `npm --prefix server test` (`vitest run`):

```text
RUN  v2.1.9 /home/antigravity/server

✓ tests/applications.test.js (6 tests) 3781ms
  ✓ blocks unauthenticated access to all application endpoints
  ✓ supports full CRUD lifecycle and status updates (478ms)
  ✓ rejects invalid ObjectIds, invalid URLs, and invalid statuses (379ms)
  ✓ strictly isolates data between different authenticated users (701ms)
  ✓ supports search, status filter, employment type filter, and sorting (412ms)
  ✓ computes accurate dashboard statistics and schedule overdue indicators (385ms)

✓ tests/auth.test.js (6 tests) 5030ms
  ✓ registers a new user, hashes password, sets HttpOnly cookie, and hides password hash (447ms)
  ✓ rejects duplicate email registration with 409 (340ms)
  ✓ validates registration payload with Zod and returns 400
  ✓ logs in an existing user and rejects wrong password (989ms)
  ✓ protects /api/auth/me and returns user when authenticated (359ms)
  ✓ updates profile fields and changes password securely (1671ms)

Test Files  2 passed (2)
     Tests  12 passed (12)
  Duration  11.13s
```

- **Untested areas:** No frontend unit/component tests (Vitest/RTL), no tests for `GET /api/health`, CORS rejection status (`403`), rate limiting (`429`), pagination edge cases (`page > 1`, `limit`), or malformed JSON body (`400`).

---

## 14. Actual Linting & Production Build Results

- **ESLint (re-run live during this audit):**
  - `npm --prefix server run lint` (`eslint src tests`) → **Exit code 0**, 0 errors, 0 warnings.
  - `npm --prefix client run lint` (`eslint src`) → **Exit code 0**, 0 errors, 0 warnings.
- **Production Build (from pre-audit build artifact, Dec 30, 2026 19:40 UTC; not re-executed to avoid regenerating files):**
  - `npm run build` (`vite build`) → **Exit code 0**, built in `7.49s` (`2089` modules transformed).
  - Generated output verified present in `client/dist/`:
    - `client/dist/index.html` (`1,001` bytes)
    - `client/dist/favicon.svg` (`256` bytes)
    - `client/dist/assets/index-lpZvYBSa.css` (`31,477` bytes)
    - `client/dist/assets/index-BzYMXusM.js` (`731,389` bytes; Vite warned chunk exceeds 500 kB due to bundled Recharts)

---

## 15. Browser Verification Results

Executed via the `browser` subagent against `http://127.0.0.1:5173` (Vite dev server) proxying `/api` to the real Express app backed by a temporary `mongodb-memory-server` runner (since no Atlas credentials were provided).

- **Attempt 1 (caught real bug):**
  - Redirect to `/login` and clean layout passed; `POST /api/auth/register` and `/login` failed with `403` because `CLIENT_URL` only listed `http://localhost:5173` and excluded `http://127.0.0.1:5173`. Also flagged missing `/favicon.ico` (`404`) and footer link below fold on `/register` with error alert at `1280×712`.
  - Fixed by adding `http://127.0.0.1:5173` to default origins, moving Morgan before CORS, adding `client/public/favicon.svg`, and tightening `AuthLayout.jsx` padding.
- **Attempt 2 (all 8 core checks passed):**
  1. Unauthenticated redirect to `/login`; `/favicon.svg` returned `200 OK`; only expected initial `401` on `/api/auth/me`.
  2. Registered `Shivansh Singh` (`shivansh@friggatest.dev`, `Software Developer Intern`); toast displayed; redirected to `/dashboard` with all 0 KPIs.
  3. Added 3 applications (`Frigga Cloud` Interview w/ overdue follow-up, `CloudScale Labs` Applied w/ upcoming follow-up, `DataFlow Systems` Offer).
  4. Verified Dashboard KPIs (`Total=3`, `Submitted=3`, `Upcoming Interviews=1`, `Offers=1`, `Rejections=0`), Recharts bar chart, and Upcoming Follow-ups (`1 overdue follow-up`).
  5. On `/applications`: search (`"Frigga"`), clear search, filter by `"Offer"`, reset filters, inline status change (`Applied` → `Assessment`), and `Frigga Cloud` detail drawer verified.
  6. On `/schedule`: Interviews tab showed `Frigga Cloud` (`In 6 days`); Follow-ups tab showed `Frigga Cloud` under Overdue (`2 days overdue`) and `CloudScale Labs` under Upcoming (`In 5 days`).
  7. On `/profile`: verified details, updated Location to `Bengaluru, India`, confirmed toast and UI update.
  8. Reloaded `/dashboard`: confirmed persistence across reload and zero console errors.
- **Observed Screenshot & Post-Run Edits:** Screenshot inspection (`1280×712`) showed clean dark navy sidebar, indigo accents, Recharts chart, and overdue badge, plus minor polish items (scrolling modal footer, toast overlapping drawer button, KPI label wrapping). Those three files (`ApplicationModal.jsx`, `ToastContainer.jsx`, `StatCard.jsx`) were edited afterward and passed lint/build/test, **but were not re-verified visually in a browser**.

---

## 16. Missing Features, Bugs & Known Limitations

1. **Missing Live Database Verification:** No `server/.env` / MongoDB Atlas URI configured yet.
2. **Not a Git Repository:** `.git/` is not initialized; no commit history or remote configured.
3. **No Pagination UI:** `ApplicationsPage.jsx` fetches `limit: 100` without Previous/Next controls even though the API returns `meta.totalPages`.
4. **Cookie `maxAge` vs. `JWT_EXPIRES_IN`:** `server/src/utils/jwt.js` hardcodes cookie `maxAge` to 7 days rather than parsing `JWT_EXPIRES_IN`.
5. **Production HTTP Cookie Constraint:** `COOKIE_SECURE` automatically becomes `true` when `NODE_ENV=production` (`env.js`, `jwt.js`). Local production testing over plain HTTP (`http://localhost`) would drop auth cookies unless served via HTTPS.
6. **Stateless JWT Logout:** No server-side refresh token or revocation blocklist; logout only clears the client cookie.
7. **Bundle Size Warning:** Single client JS bundle is `731.39 kB` (`212.70 kB` gzip) because Recharts is not code-split via `React.lazy`.
8. **Dependency Audit Advisories:** `server/` has 5 prod vulnerabilities (2 high, 3 critical) across `mongodb` (via `mongoose@8`), `tar` (via `bcrypt@5`/`node-pre-gyp`), and `zod@3` — remediation requires evaluating `npm audit fix` (for `tar`) and breaking upgrades (`mongoose@9`, `zod@4`).
9. **Axios CORS Error Message UX:** During Attempt 1 of browser verification, rejected CORS `403` surfaced generic `"Request failed with status code 403"` in the UI alert.
10. **No Genuine Code0 Usage Logged Yet:** `docs/code0-activities.md` contains placeholders only.
11. **Missing Secondary Tests:** No frontend component tests and no backend tests for `/api/health`, `429` rate limit, or CORS `403`.
12. **Minor Table Wrapping:** Long company names wrap onto 2 lines in the `/applications` table at `1280×712`.

---

## 17. Pending Manual Verification Tasks

- [ ] Configure `server/.env` with a live MongoDB Atlas `MONGODB_URI` and a strong `JWT_SECRET`, then verify registration, CRUD, and dashboard stats against Atlas.
- [ ] Re-open the app in a browser after the post-verification edits to confirm:
  - Pinned Cancel / Save footer in `ApplicationModal.jsx` at `1280×712`.
  - Top-right toast positioning does not overlap the `ApplicationDetailDrawer` footer button.
  - KPI card label alignment on `/dashboard`.
- [ ] Manually test UI flows not clicked in the automated browser pass:
  - Login with valid and invalid credentials on `/login`.
  - Sign out via sidebar and profile page.
  - Edit an existing application via `ApplicationModal`.
  - Delete an application via `ConfirmDialog` (both Cancel and Delete).
  - Employment type filter and sort dropdown (`Newest`/`Oldest`) on `/applications`.
  - **"Mark done"** button on `/schedule` Follow-ups tab.
  - Change Password form on `/profile`.
  - Mobile responsive sidebar drawer and card view (`< 768px` viewport).
- [ ] Verify rate-limiting returns `429` on `/api/auth/login` after >25 rapid attempts outside `NODE_ENV=test`.
- [ ] Test CORS enforcement against an unapproved origin.
- [ ] Initialize Git, verify `.env` is excluded, and complete 3–5 genuine **Code0** activities documented in `docs/code0-activities.md`.

---

## 18. Assessment Requirement Compliance Table

| Requirement | Status | Evidence / Notes |
| --- | --- | --- |
| React + Vite + JS + Tailwind + Router + Axios + Lucide + Recharts | Implemented and verified | `client/package.json` |
| Node + Express + Mongoose + JWT + bcrypt + Zod + Helmet + CORS + Rate Limit | Implemented and verified | `server/package.json`, `server/src/app.js` |
| MongoDB Atlas integration | Implemented but not verified | Real Mongoose code ready; tested with `mongodb-memory-server` (no Atlas URI yet) |
| Testing with Vitest + Supertest | Implemented and verified | `server/tests/auth.test.js`, `server/tests/applications.test.js` (12/12 pass) |
| Auth: register, login, logout, hashing, protected routes, ownership | Implemented and verified | `authController.js`, `auth.js`, `ProtectedRoute.jsx` |
| All application fields, 7 statuses, 4 employment types | Implemented and verified | `Application.js`, `constants.js` |
| Full CRUD + delete confirmation dialog + status update | Implemented and verified (API); Partially verified (UI) | Delete & edit modals not clicked in browser session |
| Dashboard KPIs, chart, recent apps, follow-ups (no hardcoded data) | Implemented and verified | `DashboardPage.jsx`, `getDashboardStats` |
| Search, status filter, type filter, date sort | Implemented and verified | `applicationController.js`, `ApplicationsPage.jsx` |
| Interviews, follow-ups, overdue indicators | Implemented and verified | `getSchedule`, `InterviewsFollowUpsPage.jsx` |
| Responsive SaaS UI (dark navy sidebar, neutral bg, indigo accent) | Implemented and verified (desktop); Implemented but not verified (mobile) | `DashboardLayout.jsx`, `tailwind.config.js` |
| Required 6 pages (Login, Register, Dashboard, Applications, Schedule, Profile) | Implemented and verified | `client/src/pages/` |
| Monorepo (`client/`, `server/`, `docs/`, `README.md`, `.gitignore`) | Implemented and verified | Root tree verified |
| Decoupled `app.js` vs `server.js` | Implemented and verified | `server/src/app.js`, `server/src/server.js` |
| `.env.example` files, no committed/exposed secrets | Implemented and verified | `server/.env.example`, `client/.env.example`, scan clean |
| Genuine Code0 usage (3–5 activities, no fabrication) | Not implemented (placeholders ready) | `docs/code0-activities.md` |

---

## 19. Exact Commands to Run the Application

```bash
# 1. Install dependencies (root, server, client)
npm run install:all

# 2. Configure environment files
cp server/.env.example server/.env
cp client/.env.example client/.env
# Edit server/.env to set MONGODB_URI (Atlas) and a strong JWT_SECRET (>= 32 chars)

# 3. Start development servers (Express :5000 + Vite :5173)
npm run dev

# Or run separately:
npm run dev:server
npm run dev:client

# 4. Run automated API tests (uses mongodb-memory-server; no Atlas URI needed)
npm test

# 5. Run ESLint across server and client
npm run lint

# 6. Build frontend for production and start API server
npm run build
npm start
```

---

## 20. Recommended Next Steps

1. **Connect MongoDB Atlas:** Create `server/.env` with your Atlas URI and strong `JWT_SECRET`, then smoke-test `npm run dev` end-to-end.
2. **Complete Visual & UI Pass:** Run through the unchecked items in Section 17 (especially login, edit, delete confirmation, mobile drawer, password change, and post-polish modal/toast placement).
3. **Initialize Git:** Run `git init`, verify `git status` excludes `.env`, `node_modules/`, and `client/dist/`, and make an initial commit.
4. **Address Server Dependency Advisories:** Test `npm --prefix server audit fix` for `tar`, and evaluate upgrading `mongoose` / `zod` when compatible with your assessment timeline.
5. **Small Feature/Quality Enhancements (good candidates for genuine Code0 activities):**
   - Add pagination controls in `ApplicationsPage.jsx` using `meta.totalPages`.
   - Derive cookie `maxAge` from `JWT_EXPIRES_IN` in `server/src/utils/jwt.js`.
   - Add route-level `React.lazy` code-splitting to shrink the initial JS bundle below 500 kB.
   - Add tests for `/api/health`, CORS `403`, rate limiting `429`, and frontend components.
6. **Log Genuine Code0 Sessions:** Record actual prompts, changed files, and outcomes in `docs/code0-activities.md` once completed in Code0.
