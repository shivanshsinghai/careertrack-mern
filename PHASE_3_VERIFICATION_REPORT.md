# CareerTrack — Phase 3 Final Polish & Baseline Verification Report

**Project:** CareerTrack — Smart Job Application Management System  
**Developer:** Shivansh Singh  
**Assessment Context:** Software Developer Intern — Frigga Cloud  
**Verification Date:** December 30, 2026  

---

## 1. Summary of Improvements

Phase 3 resolved the remaining cosmetic UI polish issues from Phase 2, verified the `manualLogout` redirect fix in a live browser, caught and fixed a real CSRF/cross-origin configuration contradiction, fixed a mobile card overflow bug for long company names, added verified Node.js `engines` constraints across all manifests, hardened `.gitignore`, updated `README.md` with upgraded versions and cross-platform setup commands, and documented a safe Git migration plan without initializing Git in the home directory.

The 4 reserved Code0 tasks (frontend pagination controls, frontend component tests, route-level code splitting, and client-side maintainability/error-handling improvements) were intentionally **not** implemented.

---

## 2. Files Modified

- `client/src/components/ToastContainer.jsx`
- `client/src/components/StatCard.jsx`
- `client/src/pages/ApplicationsPage.jsx`
- `client/src/pages/DashboardPage.jsx`
- `server/src/middleware/csrf.js`
- `server/tests/security-and-edge-cases.test.js`
- `package.json`
- `server/package.json`
- `client/package.json`
- `.gitignore`
- `README.md`
- `docs/architecture.md`
- `PHASE_3_VERIFICATION_REPORT.md` (created)

---

## 3. UI Fixes

1. **Non-blocking Toast Placement (`ToastContainer.jsx`):**
   - Moved toasts to bottom-left (`bottom-4 left-4 right-4 sm:right-auto sm:w-full sm:max-w-sm lg:left-[17rem]`), placed `pointer-events-none` on the wrapper and `pointer-events-auto` on individual cards.
   - Prevents overlap with the top-right `"Add Application"` button AND the right-side `ApplicationDetailDrawer` close (`X`) and `"Edit Application"` buttons.
2. **Equal-Height Dashboard KPI Cards & Aligned Baselines (`StatCard.jsx`):**
   - Switched to `h-full flex flex-col justify-between` with a reserved 2-line label slot (`min-h-[2rem] leading-4`) and reserved subtitle line (`min-h-[1rem]`).
   - All 5 KPI cards share identical height and every numeric value sits on the same horizontal baseline even when labels wrap.
3. **Long Company Name & Title Truncation (`ApplicationsPage.jsx`, `DashboardPage.jsx`):**
   - Desktop `/applications` table: constrained company/title cell to `max-w-[240px]` with `truncate`, `shrink-0` external link icon, and `title` hover tooltips.
   - Dashboard recent applications table: constrained company (`max-w-[220px]`) and role (`max-w-[260px]`) cells with `truncate` and `title` tooltips.
   - Mobile `/applications` card: fixed a real overflow bug caught during Phase 3 mobile QA by adding `min-w-0 flex-1` on the text container, `block w-full truncate` + `title` on the company `<button>`, `overflow-hidden` on `<article>`, and `shrink-0` wrapper around `<StatusBadge />`.

---

## 4. Desktop & Mobile Verification

Executed via the `browser` subagent against `http://127.0.0.1:5173` proxying `/api` to the real Express API backed by an isolated `mongodb-memory-server` (MongoDB `8.3.16`).

### Desktop (`1280×720`)
| Check | Result | Measured Evidence |
| --- | --- | --- |
| KPI card equal height | **PASS** | All 5 cards: `y: 112`, `height: 132px` |
| KPI numeric baseline alignment | **PASS** | All 5 values: `y: 177`, `height: 24px` |
| Bottom-left toast placement vs `"Add Application"` | **PASS** | Toast at `x: 272, y: 652, w: 384, h: 52` (16px right of `256px` sidebar); `"Add Application"` at `x: 1077.5, y: 42` |
| Long company name truncation (desktop table) | **PASS** | Truncated cleanly to `"International Global Clou..."` (`width: 180px` inside `max-w-[240px]` cell); table wrapper `958px` inside `1024px` main |
| Toast vs. detail drawer controls | **PASS** | Toast `x: 272..656, y: 652..704`; drawer Close `X` at `x: 1224, y: 20`; Edit button at `x: 1095.25, y: 668`. Zero overlap (`false` / `false`) |

### Mobile (`390×844`)
| Check | Result | Measured Evidence |
| --- | --- | --- |
| `/dashboard` mobile layout | **PASS** | All 5 KPI cards stacked at `x: 16, width: 350, height: 124`; zero overflow (`right: 366 <= 390`) |
| `/applications` initial pass | **FAIL (Caught & Fixed)** | Long company `<button>` expanded to `536.125px` without `block w-full`, overflowing card (`350px`) behind badge |
| `/applications` re-verification after fix | **PASS** | `html`/`body`/`main` width `390px`; card `x: 16, w: 358`; company button `x: 33, w: 236.14` (`"International Global Cloud E..."`); badge `x: 281.14, w: 75.86` (`12px` clean gap, `overlap: false`). Zero console errors, zero horizontal scrollbar |
| Screenshot evidence | Captured | `final_step_40.png` visually inspected |

*Console errors:* Only the expected initial `401` on `GET /api/auth/me` while logged out; zero unexpected console errors.

---

## 5. Logout Redirect Regression Test Results

| Scenario | Result | Observed Flow |
| --- | --- | --- |
| Unauthenticated intended-destination preservation | **PASS** | Logged out → open `/applications` → redirected to `/login` → sign in → landed on `/applications` (`h1: "Applications"`) |
| `manualLogout` redirect regression | **PASS** | Navigate to `/profile` → click `"Sign out"` → redirected to `/login` (`"You have been signed out."` toast) → log in again → landed on `/dashboard` (`h1: "Welcome back, Shivansh"`), NOT `/profile` |

---

## 6. Supported Node.js Version

Inspected actual `engines.node` metadata from installed packages under `server/node_modules/` and `client/node_modules/`:

- Strictest constraint (`vitest@5.1.2`): `^22.12.0 || ^24.0.0 || >=26.0.0`
- `mongoose@9.14.2` & `mongodb-memory-server@12.1.0`: `>=20.19.0`
- `react-router-dom@7.18.8`: `>=20.0.0`
- `vite@6.4.6`: `^18.0.0 || ^20.0.0 || >=22.0.0`
- **Verified runtime in this environment:** Node.js `v22.23.5`, npm `12.2.2`

Added matching `engines` fields to:
- Root `package.json`: `"node": "^22.12.0 || ^24.0.0 || >=26.0.0"`, `"npm": ">=10.0.0"`
- `server/package.json`: `"node": "^22.12.0 || ^24.0.0 || >=26.0.0"`, `"npm": ">=10.0.0"`
- `client/package.json`: `"node": ">=20.0.0"`, `"npm": ">=10.0.0"`

---

## 7. Environment & Installation Readiness

- Root scripts (`install:all`, `dev`, `dev:server`, `dev:client`, `build`, `start`, `test`, `lint`) use `npm --prefix` and `concurrently` — compatible across Windows PowerShell, Linux, and macOS.
- `server/package.json` uses `node --watch src/server.js` for dev reload — native to Node 22 and cross-platform.
- Updated `README.md` with:
  - Exact upgraded versions (`Mongoose 9`, `bcrypt 6`, `Zod 4`, `Vitest 5`, `mongodb-memory-server 12`, `React 18.3`, `Vite 6`, `Tailwind CSS v3.4`, `Recharts 2.15`).
  - Verified Node.js and npm prerequisites.
  - Both Linux/macOS (`cp`) and Windows PowerShell (`Copy-Item`) env setup commands.
  - MongoDB Atlas SRV connection string, Network Access allow-list, and user permission guidance.
  - Clear `CLIENT_URL`, `JWT_EXPIRES_IN`, `COOKIE_SECURE`, and `COOKIE_SAME_SITE` documentation.
- Verified `.env.example` files remain intact with zero real credentials.

---

## 8. Security Configuration Findings

- **CSRF vs. Cross-Origin Deployment Contradiction (Found & Fixed):**
  - Previously, `server/src/middleware/csrf.js` rejected `Sec-Fetch-Site: cross-site` *before* checking `env.clientOrigins`. In a documented cross-origin HTTPS deployment (e.g., frontend on Vercel and API on Render with `COOKIE_SAME_SITE=none`, `COOKIE_SECURE=true`, and exact `CLIENT_URL`), modern browsers attach `Sec-Fetch-Site: cross-site` alongside the valid `Origin` header — so all legitimate cookie-authenticated mutations would have been blocked with `403`.
  - **Fix:** Validate explicit `Origin` (or `Referer` origin) against `env.clientOrigins` first, and fall back to blocking `Sec-Fetch-Site: cross-site` when neither `Origin` nor `Referer` is present. Untrusted origins and untrusted referers remain rejected with `403`.
  - Verified via new assertions in `server/tests/security-and-edge-cases.test.js` (untrusted origin `403`, untrusted referer `403`, origin-less `cross-site` `403`, allow-listed cross-origin `201`).
- **Cookie & JWT Expiration Consistency:** `parseExpiresInMs()` derives cookie `maxAge` directly from `JWT_EXPIRES_IN`; both signing and verification pin `HS256`.
- **Production Cookie Settings:** `NODE_ENV=production` enforces `COOKIE_SECURE=true`; `COOKIE_SAME_SITE=none` also forces `secure: true`. Plain-HTTP production hosts cannot store Secure cookies (HTTPS termination required).
- **Environment Validation:** `server/src/config/env.js` requires `MONGODB_URI`, `JWT_SECRET`, and `>=32` chars for `JWT_SECRET` in production.
- **Secret Exclusion:** Hardened `.gitignore` now excludes `.env`, `.env.*` (explicitly preserving `.env.example`, `server/.env.example`, `client/.env.example`), `*.pem`, `*.key`, `*.crt`, `credentials*.json`, `secrets*.json`, `.mongodb-binaries/`, `*.mongodb`, `data/db/`, `tmp/`, and `temp/`.

---

## 9. Git Readiness Status

- **Status: DO NOT `git init` IN `/home/antigravity` (Blocked by Shared Home Directory)**
- Inspection of `/home/antigravity` confirmed it is the OS user home directory containing unrelated folders and dotfiles (`.android/`, `.bash_logout`, `.bashrc`, `.cache/`, `.gemini/`, `.gradle/`, `.local/`, `.npm/`, `.profile`).
- Per Task 5 instructions, **Git was NOT initialized** in `/home/antigravity`, and nothing was staged or pushed.
- **Safe Migration Plan (to execute when ready):**
  1. Create a dedicated directory, e.g., `mkdir -p ~/projects/careertrack`.
  2. Copy/move **only** project files into it: `client/`, `server/`, `docs/`, `package.json`, `package-lock.json`, `.gitignore`, `README.md`, `PHASE_1_VERIFICATION_REPORT.md`, `PHASE_2_VERIFICATION_REPORT.md`, `PHASE_3_VERIFICATION_REPORT.md` (exclude `node_modules/`, `client/dist/`, and any real `.env`).
  3. Inside `~/projects/careertrack`, run `git init`, verify `git status` shows no `.env`, secrets, `node_modules`, or unrelated dotfiles, then commit the baseline.
  4. Run `npm run install:all` if needed (or move `node_modules` cleanly; lockfiles are preserved).

---

## 10. Actual Test Results

Executed via `npm test` (`vitest run` on `v5.1.2`):

```text
✓ tests/auth.test.js (6 tests) 4442ms
✓ tests/security-and-edge-cases.test.js (13 tests) 3869ms
✓ tests/applications.test.js (6 tests) 3151ms

Test Files  3 passed (3)
     Tests  25 passed (25)
  Duration  14.49s
```

---

## 11. Lint & Build Results

- **ESLint (`npm run lint`):** Passed (exit code `0`, 0 errors, 0 warnings across `server` and `client`).
- **Production Build (`npm run build`):**
  ```text
  vite v6.4.6 building for production...
  ✓ 2089 modules transformed.
  dist/index.html                   1.00 kB │ gzip:   0.54 kB
  dist/assets/index-q_-BEmqZ.css   31.85 kB │ gzip:   5.98 kB
  dist/assets/index-DbMbFNyf.js   731.91 kB │ gzip: 212.88 kB
  ✓ built in 6.96s
  ```
  Non-blocking advisory: single JS bundle exceeds 500 kB due to Recharts (route-level code-splitting intentionally reserved for Code0).

---

## 12. Dependency Audit Results

Fresh `npm audit --json` results:

| Scope | Vulnerabilities |
| --- | --- |
| Root | `0` (`info:0, low:0, moderate:0, high:0, critical:0`) |
| Server (production, `--omit=dev`) | `0` (`info:0, low:0, moderate:0, high:0, critical:0`) |
| Server (all incl. dev) | `0` (`info:0, low:0, moderate:0, high:0, critical:0`) |
| Client | `0` (`info:0, low:0, moderate:0, high:0, critical:0`) |

---

## 13. MongoDB Atlas Status

- **Pending** — no `server/.env` or live Atlas credentials exist in this workspace.
- Verified with real MongoDB (`8.3.16`) via `mongodb-memory-server@12.1.0` for all 25 backend tests and browser QA, and verified graceful exit code `1` on missing/unreachable URIs in Phase 2.

---

## 14. Remaining Limitations

- Live MongoDB Atlas connection not yet tested against a cloud cluster.
- Workspace is the home directory `/home/antigravity`; project files should be moved to a dedicated folder before `git init`.
- Stateless JWT logout clears the cookie without a server-side revocation blocklist.
- `server/package.json` retains one legacy `"esbuild@0.21.5": true` entry in `allowScripts` (harmless leftover from Vitest 2).
- Minor note on `/applications` desktop table: `<table>` min-width is `977.25px` inside a `958px` scrollable wrapper at `1280px` (`~19px` horizontal scroll possible within the table container).

---

## 15. Pending Code0 Activities

Intentionally preserved and **not** implemented in Phase 3 (placeholders in `docs/code0-activities.md`; zero Code0 usage fabricated):

1. **Frontend pagination controls** in `ApplicationsPage.jsx` consuming `meta.totalPages` / `page`.
2. **Frontend component tests** (Vitest + React Testing Library).
3. **Route-level code splitting** (`React.lazy` + `Suspense`) to bring the initial JS bundle under 500 kB.
4. **Client-side maintainability & error-handling improvements** (e.g., error boundary, shared form helpers).

---

## 16. Final Recommendations

1. Move the CareerTrack files into a dedicated directory (e.g., `~/projects/careertrack`) and run `git init` + initial baseline commit.
2. Create `server/.env` with your real MongoDB Atlas `MONGODB_URI` and a random ≥32-char `JWT_SECRET`, then run `npm run dev` to confirm Atlas connectivity.
3. Complete 3–5 genuine **Code0** activities using the preserved tasks in Section 15 and record accurate prompts/outcomes in `docs/code0-activities.md`.
4. Deploy backend and frontend over HTTPS, matching `CLIENT_URL`, `COOKIE_SECURE=true`, and `COOKIE_SAME_SITE` (`lax` for same-site proxy, `none` for cross-origin).
