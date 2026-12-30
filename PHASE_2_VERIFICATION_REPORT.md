# CareerTrack — Phase 2 Verification Report

**Project:** CareerTrack — Smart Job Application Management System  
**Developer:** Shivansh Singh  
**Assessment Context:** Software Developer Intern — Frigga Cloud  
**Verification Date:** December 30, 2026  

---

## 1. Executive Summary

Phase 2 completed dependency vulnerability remediation, application security hardening, backend test expansion, graceful MongoDB startup verification, and full desktop (`1280×720`) + mobile (`390×844`) browser QA against an isolated MongoDB instance (`mongodb-memory-server@12.1.0`, MongoDB `8.3.16`).

- **Dependency Vulnerabilities:** Reduced from **13 total server vulnerabilities** (`5` in production: `2` high, `3` critical) to **`0` vulnerabilities** across root, server (prod & dev), and client — verified via fresh `npm audit --json`.
- **Automated Tests:** Expanded from **12/12** passing tests (2 files) to **25/25** passing tests (3 files) on `vitest v5.1.2`.
- **Lint & Build:** Both `server` and `client` ESLint passed with exit code `0`. Fresh `vite build` passed in `7.29s`.
- **Browser QA:** Verified all previously untested desktop and mobile workflows. One UX bug (stale `state.from` redirect after signing out from `/profile`) was identified and fixed in `AuthContext.jsx` + `ProtectedRoute.jsx`; visual re-test of that fix is marked pending below.
- **MongoDB Atlas:** No live `server/.env` or Atlas URI was provided, so live Atlas connectivity remains **Pending**. Graceful startup failure for missing/invalid `MONGODB_URI` was directly verified (exit code `1`).

---

## 2. Issues Identified

1. **Server dependency advisories (Critical / High / Moderate):**
   - `mongodb` driver (via `mongoose@8.24.15`): `GHSA-qmhq-mh7j-xr7c`, `GHSA-77w5-j825-v4qm`, `GHSA-c5cf-gf4q-92vj` (3 critical).
   - `tar` (via `@mapbox/node-pre-gyp`, transitive from `bcrypt@5.1.1`): 35 advisories (critical) + `@mapbox/node-pre-gyp` (high).
   - `zod@3.25.76`: `GHSA-mrhx-c7xc-m3w5` (high).
   - Dev-only advisories via `vitest@2.1.9` (`@vitest/mocker`, `esbuild`, `tinypool`, `vite`, `vite-node`) and `mongodb-memory-server@10.4.3` (3 moderate, 5 critical).
2. **JWT algorithm not pinned:** `jwt.sign` / `jwt.verify` in `server/src/utils/jwt.js` did not explicitly enforce `HS256`.
3. **Hardcoded cookie `maxAge`:** `getCookieOptions()` hardcoded 7 days instead of parsing `JWT_EXPIRES_IN`.
4. **No explicit `SameSite` allow-list validation or CSRF origin check:** Cookie-authenticated state-changing requests relied on `SameSite=Lax` and CORS alone without explicit `Sec-Fetch-Site` / `Origin` / `Referer` CSRF defense.
5. **bcrypt 72-byte password truncation risk:** `authSchemas.js` allowed passwords up to 128 characters even though `bcrypt` truncates input beyond 72 UTF-8 bytes.
6. **Ambiguous optional date schema on partial `PATCH`:** `applicationSchemas.js` reused a schema transforming `undefined` to `null` instead of separating create vs. partial-update optional date parsing.
7. **Empty `PATCH /api/auth/profile` payload accepted:** `updateProfileSchema` lacked a non-empty refinement.
8. **Deprecated Mongoose option & hook style:** `{ new: true }` and `pre('save', async function(next) ...)` needed updating for Mongoose 9 compatibility.
9. **Rate limiting untestable under `NODE_ENV=test`:** `rateLimiter.js` unconditionally skipped when `NODE_ENV === 'test'`.
10. **Logout redirect bug (found in Browser QA):** Signing out while on `/profile` caused `ProtectedRoute` to capture `state: { from: /profile }`, redirecting the next login back to `/profile` instead of `/dashboard`.
11. **Minor cosmetic findings (non-blocking):**
    - Top-right toast briefly overlaps the top-right `"Add Application"` button (on `/dashboard`) or drawer `"Close details"` icon (on `/applications`) during its 4s display window.
    - On 1280px 5-column KPI grid, `"Total Applications"` and `"Upcoming Interviews"` wrap onto 2 lines, shifting their numeric values slightly lower than single-line cards.

---

## 3. Issues Fixed

- Upgraded `bcrypt`, `mongoose`, `zod`, `vitest`, and `mongodb-memory-server` intentionally (without blind `npm audit fix --force`) and updated `User.js`, controllers, and Zod schemas for full v9/v4 compatibility.
- Pinned JWT signing and verification to `HS256`, added `parseExpiresInMs()` so cookie `maxAge` tracks `JWT_EXPIRES_IN`, and validated `COOKIE_SAME_SITE` (forcing `secure: true` when `sameSite === 'none'`).
- Added defense-in-depth CSRF middleware (`server/src/middleware/csrf.js`) rejecting `Sec-Fetch-Site: cross-site`, disallowed `Origin`, and disallowed `Referer` on cookie-authenticated `POST`/`PUT`/`PATCH`/`DELETE` requests.
- Enforced bcrypt's 72-byte UTF-8 limit on register, login, and password change schemas (`authSchemas.js`). Added `.max(160)` on login email and non-empty check on `updateProfileSchema`.
- Split `createOptionalDateSchema` and `updateOptionalDateSchema` in `applicationSchemas.js` so omitted optional dates remain `undefined` on partial `PATCH` while explicit `null` or `""` still clears them.
- Replaced deprecated `{ new: true }` with `{ returnDocument: 'after' }` in `applicationController.js` and `authController.js`, and switched `User.js` `pre('save')` to a callback-free async hook.
- Added explicit `ENABLE_RATE_LIMIT_IN_TEST=true` hook in `rateLimiter.js` so integration tests can verify `429` behavior without weakening production defaults.
- Fixed stale post-logout `state.from` redirect via `manualLogout` flag in `AuthContext.jsx` and `ProtectedRoute.jsx`.
- Updated `docs/architecture.md` with accurate security and trade-off documentation.

---

## 4. Files Modified / Added

### Created
- `server/src/middleware/csrf.js`
- `server/tests/security-and-edge-cases.test.js`
- `PHASE_2_VERIFICATION_REPORT.md`

### Modified
- `server/package.json` & `server/package-lock.json`
- `server/src/app.js`
- `server/src/models/User.js`
- `server/src/utils/jwt.js`
- `server/src/middleware/rateLimiter.js`
- `server/src/validation/authSchemas.js`
- `server/src/validation/applicationSchemas.js`
- `server/src/controllers/authController.js`
- `server/src/controllers/applicationController.js`
- `client/src/context/AuthContext.jsx`
- `client/src/components/ProtectedRoute.jsx`
- `docs/architecture.md`

---

## 5. Dependency Versions Changed (`server/`)

Root (`concurrently@9.2.5`) and `client/` packages were unchanged (already 0 vulnerabilities).

| Package | Before | After | Reason / Compatibility |
| --- | --- | --- | --- |
| `bcrypt` | `5.1.1` | `6.0.0` | Drops vulnerable `@mapbox/node-pre-gyp` / `tar` chain (Node `>= 18`) |
| `mongoose` | `8.24.15` | `9.14.2` | Pulls patched `mongodb` driver; Node `>= 20.19.0` (verified on `v22.23.5`) |
| `zod` | `3.25.76` | `4.6.7` | Patches `GHSA-mrhx-c7xc-m3w5`; schemas updated to Zod 4 `error` API |
| `vitest` (dev) | `2.1.9` | `5.1.2` | Patches `vitest`/`@vitest/mocker`/`vite`/`esbuild`/`tinypool` chain (Node `^22.12.0`) |
| `mongodb-memory-server` (dev) | `10.4.3` | `12.1.0` | Patches dev advisories; Node `>= 20.19.0` (downloads MongoDB `8.3.16`) |

*Note:* Native install scripts for `bcrypt@6.0.0` and `mongodb-memory-server@12.1.0` were approved via `npm --prefix server install-scripts approve` and rebuilt cleanly.

---

## 6. Vulnerability Counts Before vs. After Remediation

Verified via `npm audit --json`:

| Scope | Before (Phase 1 / Baseline) | After (Phase 2) |
| --- | --- | --- |
| Root | `0` total | **`0` total** |
| Client | `0` total | **`0` total** |
| Server (`--omit=dev`) | `5` total (`2` high, `3` critical) | **`0` total** |
| Server (all incl. dev) | `13` total (`3` moderate, `2` high, `8` critical) | **`0` total** |

---

## 7. Actual Automated Test Results

Executed live after all edits (`npm test` → `vitest run`):

```text
RUN  v5.1.2 /home/antigravity/server

✓ tests/auth.test.js (6 tests) 4439ms
✓ tests/security-and-edge-cases.test.js (13 tests) 3803ms
✓ tests/applications.test.js (6 tests) 3094ms

Test Files  3 passed (3)
     Tests  25 passed (25)
  Duration  14.17s
```

---

## 8. New Test Cases Added (`server/tests/security-and-edge-cases.test.js`)

1. `GET /api/health` returns `200 OK` with `status: 'ok'` and valid ISO timestamp.
2. Rejects invalid, unsigned (`alg: 'none'`), expired, and orphaned (deleted-user) JWT tokens with `401`.
3. Enforces bcrypt 72-byte password limit on registration and password change (`400`).
4. Parses `JWT_EXPIRES_IN` (`30s`, `15m`, `2h`, `7d`, `3600`) into matching cookie `maxAge` ms.
5. Clears auth cookie cleanly on `POST /api/auth/logout`.
6. Rejects disallowed CORS origins (`403`) and sets allow-origin/credentials headers for configured origins.
7. Blocks cross-site cookie-authenticated mutations via `csrfProtection` (`Sec-Fetch-Site: cross-site` and disallowed `Referer` → `403`).
8. Returns `400` (`Invalid JSON request payload.`) with no stack trace on malformed JSON.
9. Enforces auth rate limiting (`429`) when `ENABLE_RATE_LIMIT_IN_TEST=true`.
10. Validates pagination bounds (`page=0`, `limit=101` → `400`) and accurate `meta` counts across pages.
11. Preserves omitted `interviewDate` and `followUpDate` on partial `PATCH`, while explicit `followUpDate: null` clears only `followUpDate`.
12. Prevents `owner` mass assignment on `PATCH /:id` and rejects invalid status patch (`400`).
13. Verifies UTC today boundaries (`interviewDate === today` is upcoming, `followUpDate === today` is not overdue) and excludes `Withdrawn` records from follow-up/interview alerts.

---

## 9. Browser Verification Results (Desktop `1280×720`)

Executed via the `browser` subagent against `http://127.0.0.1:5173` proxying to the live Express API backed by an isolated `mongodb-memory-server` (MongoDB `8.3.16`).

| Workflow | Status | Notes |
| --- | --- | --- |
| Registration & top-right toast | **Verified (Pass)** | Redirected to `/dashboard`; toast appeared top-right |
| Post-polish modal footer | **Verified (Pass)** | `Cancel` / `Add Application` remained pinned visibly while form scrolled |
| Dashboard KPI alignment & counts | **Verified (Pass)** | Top-aligned (`Total=3`, `Submitted=2`, `Upcoming Interviews=1`, `Offers=0`, `Rejections=0`); 2-line labels wrap slightly lower on numeric values |
| Employment type filter (`Full-time`) | **Verified (Pass)** | Narrowed to `DesignCraft Studio`; reset restored all 3 |
| Date sorting (`Oldest` / `Newest`) | **Verified (Pass)** | Order updated accurately (`Dec 20` vs `Dec 28` first) |
| Edit existing application | **Verified (Pass)** | Updated `CloudScale Labs` title/location; follow-up date (`Jan 4, 2027`) preserved |
| Cancel deletion dialog | **Verified (Pass)** | Dialog opened, Cancel kept `DesignCraft Studio` intact |
| Confirm deletion dialog | **Verified (Pass)** | Deleted `DesignCraft Studio`, total updated to `2` with toast |
| Toast vs. drawer button overlap | **Verified (Pass)** | Top-right toast did not overlap bottom-right `"Edit Application"` button (briefly overlays top-right close `X` icon during 4s toast) |
| Mark follow-up as done (`/schedule`) | **Verified (Pass)** | Cleared `Frigga Cloud` overdue follow-up; count updated `2 → 1` |
| Change password (`/profile`) | **Verified (Pass)** | Updated `Password123 → NewPassword456` with success toast |
| Logout | **Verified (Pass)** | Signed out cleanly and redirected to `/login` |
| Login with invalid credentials | **Verified (Pass)** | Displayed `"Invalid email or password."` inline alert |
| Login with valid credentials | **Verified (Minor Bug Fixed Post-Run)** | Auth succeeded with persisted data (`Total=2`). Redirected back to `/profile` (last visited route before logout); fixed afterwards in `AuthContext.jsx` + `ProtectedRoute.jsx` |

*Console/Network note:* Initial `401` on `/api/auth/me` and intentional bad-password `401` on `/api/auth/login` occurred as expected. Earlier `403` errors appeared only on browser steps where `http://127.0.0.1:5173` was omitted from the browser sandbox's declared URL list; once declared, zero unexpected console errors occurred.

---

## 10. Mobile Verification Results (`390×844`)

| Workflow | Status | Notes |
| --- | --- | --- |
| Mobile navigation drawer | **Verified (Pass)** | Hamburger opened 256px dark navy drawer with all 4 nav links; clicking `Applications` navigated and auto-closed drawer |
| Mobile application cards | **Verified (Pass)** | Desktop table hidden; cards (`CloudScale Labs`, `Frigga Cloud`) rendered with `body/main` width `390px`, zero horizontal overflow, clean `Details`/`Edit`/`Delete` buttons |
| Screenshot evidence | Captured | `final_step_64.png` visually inspected (clean spacing, crisp alignment, readable typography) |

---

## 11. Actual Linting Results

- `npm --prefix server run lint` (`eslint src tests`) → **Passed** (exit code `0`, 0 errors, 0 warnings).
- `npm --prefix client run lint` (`eslint src`) → **Passed** (exit code `0`, 0 errors, 0 warnings).

---

## 12. Fresh Production Build Results

Executed via `npm run build` (`vite build`):

```text
vite v6.4.6 building for production...
✓ 2089 modules transformed.
dist/index.html                   1.00 kB │ gzip:   0.54 kB
dist/assets/index-lpZvYBSa.css   31.48 kB │ gzip:   5.88 kB
dist/assets/index-C9T-VchS.js   731.47 kB │ gzip: 212.74 kB
✓ built in 7.29s
```

Non-blocking advisory: single JS bundle exceeds 500 kB due to Recharts (preserved as a good candidate for future code-splitting).

---

## 13. MongoDB Atlas Verification Status

- **Live Atlas Connectivity:** **Pending** — no `server/.env` or `client/.env` exists in the workspace, and no Atlas credentials were supplied.
- **Configuration Readiness:** `server/.env.example`, `client/.env.example`, `server/src/config/env.js`, and `server/src/config/db.js` are verified accurate.
- **Graceful Failure Handling (Verified):**
  - Running `server/src/server.js` with missing `MONGODB_URI`/`JWT_SECRET` exited with code `1` and clear message naming both missing variables.
  - Running `server/src/server.js` with unreachable URI (`mongodb://127.0.0.1:27999/...`) exited with code `1` (`connect ECONNREFUSED 127.0.0.1:27999`).

---

## 14. Remaining Security Concerns

- **Stateless JWT Logout:** Logout clears the cookie, but there is no server-side token blocklist/revocation store (accepted MVP trade-off documented in `docs/architecture.md`).
- **Cookie `secure` on Plain-HTTP Production:** `NODE_ENV=production` automatically forces `COOKIE_SECURE=true`, so production deployments must terminate HTTPS.
- **Cross-origin Cookie Deployment:** If frontend and backend deploy on different domains, `COOKIE_SAME_SITE=none`, `COOKIE_SECURE=true`, and exact `CLIENT_URL` must be configured together.
- **No Frontend Unit/XSS Tests Yet:** Client-side escaping relies on React JSX defaults and `getSafeUrl()` without dedicated component tests.

---

## 15. Known Limitations

- Post-fix visual re-verification of the `manualLogout` redirect behavior in `AuthContext.jsx` / `ProtectedRoute.jsx` has not yet been re-run in a browser (it passed lint and production build).
- Top-right toast briefly overlaps the top-right action button (`Add Application` on `/dashboard`) or drawer close icon (`X` on `/applications`) for 4 seconds.
- Dashboard 5-column KPI labels wrap on 2 lines for longer titles at `1280px`.
- Frontend `/applications` requests `limit: 100` without pagination UI controls (API supports full pagination).
- Single JS bundle size (`731.47 kB`) without `React.lazy` code-splitting.
- Repository is not yet initialized with `git init`.

---

## 16. Pending Code0 Activities

Per Frigga Cloud assessment guidelines, **no Code0 usage has been fabricated** and Antigravity is not Code0. Accurate placeholders remain in `docs/code0-activities.md`. Suitable genuine Code0 tasks include:
1. Adding pagination UI controls to `ApplicationsPage.jsx` using `meta.totalPages`.
2. Adding frontend component tests (Vitest + React Testing Library) for `ApplicationModal` / `ConfirmDialog`.
3. Adding route-level `React.lazy` code-splitting to bring the initial JS chunk under 500 kB.
4. Polishing KPI card label layout and toast placement / offset inside drawers.
5. Reviewing maintainability and error-handling UX across client forms.

---

## 17. Recommended Next Steps

1. Create `server/.env` with your MongoDB Atlas `MONGODB_URI` and a ≥32-char random `JWT_SECRET`, then smoke-test `npm run dev` against Atlas.
2. Perform a quick manual browser spot-check verifying logout from `/profile` → login lands on `/dashboard`.
3. Initialize Git (`git init`), verify `.env` and `node_modules/` are ignored, and commit the Phase 2 baseline.
4. Complete 3–5 genuine **Code0** activities and record them accurately in `docs/code0-activities.md`.

---

## 18. Phase 2 Acceptance Checklist

- [x] Baseline dependency audits run for root, server, and client.
- [x] Vulnerable dependencies upgraded cleanly (0 vulnerabilities across all scopes).
- [x] Auth, JWT (`HS256`), cookie `maxAge`, `SameSite`, CSRF origin check, and bcrypt 72-byte cap hardened.
- [x] Partial `PATCH` preserves omitted optional date fields (`interviewDate`, `followUpDate`).
- [x] Automated backend test suite expanded (`12 → 25` passing tests).
- [x] Missing/invalid MongoDB startup failures verified graceful (exit code `1`).
- [x] Desktop (`1280×720`) and mobile (`390×844`) browser workflows verified end-to-end.
- [x] Final regression suite (`lint`, `build`, `test`, `audit`) passed with exit code `0`.
- [x] `PHASE_2_VERIFICATION_REPORT.md` generated with accurate evidence.
- [ ] Live MongoDB Atlas connection verified (pending real credentials).
- [ ] Quick browser re-check of `manualLogout` redirect fix.
- [ ] Git repository initialized and genuine Code0 activities completed.
