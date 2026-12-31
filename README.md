# CareerTrack — Smart Job Application Management System

**Developer:** Shivansh Singh  
**Context:** Technical Assessment — Software Developer Intern, Frigga Cloud

CareerTrack is a full-stack MERN application that centralizes job and internship applications, tracks interview and follow-up schedules, surfaces overdue follow-ups, and computes real-time dashboard analytics from MongoDB.

## Key Features

- **Authentication & Security** — Registration, login, logout, profile updates, password changes, `bcrypt` hashing (12 rounds), HttpOnly JWT cookies (with optional Bearer support), rate-limited auth endpoints, Helmet headers, explicit CORS allow-list, and Zod request validation.
- **Job Application CRUD** — Create, inspect, edit, quick-update status, and delete applications (with confirmation dialog) across 7 statuses (`Saved`, `Applied`, `Assessment`, `Interview`, `Offer`, `Rejected`, `Withdrawn`) and 4 employment types (`Internship`, `Full-time`, `Part-time`, `Contract`).
- **Live Dashboard Analytics** — Total applications, submitted count, upcoming interviews, offers, rejections, Recharts status distribution chart, upcoming follow-ups with overdue flags, and recent applications table calculated directly from authenticated MongoDB records.
- **Search and pagination** — Browse 10 applications per page. Search by company or job title, filter by status or employment type, and sort by application date. Changing the query returns you to page 1. Deleting the last item on a page takes you back to the last available page.
- **Interviews & Follow-ups Tracker** — Dedicated schedule view separating upcoming interviews, past dates, overdue follow-ups, and upcoming follow-ups with one-click follow-up completion.
- **Responsive SaaS UI** — Dark navy sidebar with collapsible mobile drawer, light neutral workspace, indigo primary accent, slide-over detail drawer, loading/empty states, and toast notifications.

## Screenshots

### Sign in to CareerTrack

![Sign-in form with empty email and password fields and a link to create an account](docs/screenshots/login.png)

### Job search dashboard

![Dashboard with application totals, a bar chart by status, and upcoming follow-ups](docs/screenshots/dashboard.png)

### Search and filter applications

![Applications table with company and role search, status and employment type filters, and date sorting](docs/screenshots/applications.png)

### Add a job application

![New application dialog with fields for job details, status, interview and follow-up dates, and notes](docs/screenshots/add-application.png)

### Interviews and follow-ups

![Upcoming interviews with company names, roles, dates, and edit buttons, plus a separate Follow-ups tab](docs/screenshots/interviews.png)

## Tech Stack

- **Frontend:** React 18.3, Vite 6, JavaScript, Tailwind CSS v3.4, React Router v7, Axios 1, Lucide React, Recharts 2.15
- **Backend:** Node.js, Express 4, Mongoose 9, JWT (`HS256`), bcrypt 6, Zod 4, Helmet 8, CORS, Express Rate Limit 7, Morgan
- **Database:** MongoDB Atlas (automated tests run against `mongodb-memory-server` 12)
- **Testing & Linting:** Vitest 5, Supertest 7, ESLint 9

## Prerequisites

- **Node.js:** `^22.12.0`, `^24.0.0`, or `>=26.0.0` (verified on `v22.23.5`) — required by `vitest@5`, `mongoose@9`, and `mongodb-memory-server@12`
- **npm:** `>=10.0.0` (verified on `12.2.2`)
- **MongoDB Atlas:** Free M0 cluster connection string for running against a live database

## Project Structure

```text
.
├── client/                  # React + Vite frontend
├── server/                  # Express + Mongoose REST API & tests
├── docs/
│   ├── architecture.md      # Design, data isolation & security trade-offs
│   ├── api.md               # Endpoint reference
│   └── code0-activities.md  # Contributions, verification results and limitations
├── package.json             # Root scripts for dev, build, test, and lint
├── .gitignore
└── README.md
```

## Architecture

The React pages use Axios services to call the Express API under `/api`. In development, Vite forwards these requests to port 5000. Express authenticates protected requests and validates input with Zod. Controllers use Mongoose to scope application queries to the signed-in user.

The Applications page sends filters, sort order, page and limit together. It uses the server's total to display the current range and ignores late responses from older queries. The dashboard requests a separate summary across the user's applications, so its counts cover more than the visible page.

## Quick Start

Run the commands from the repository root. The examples below assume a fresh checkout. Keep existing local configuration if you already have it.

### 1. Install Dependencies

```bash
npm run install:all
```

### 2. Configure Environment Variables

**Linux / macOS:**

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

**Windows (PowerShell):**

```powershell
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

Replace the placeholders in `server/.env`. Keep credentials out of Git and out of client variables, which are visible in the browser.

- `NODE_ENV` — Use `development` locally.
- `MONGODB_URI` — MongoDB Atlas SRV connection string (`mongodb+srv://<user>:<password>@<cluster>.mongodb.net/careertrack?retryWrites=true&w=majority`). Ensure your IP is allow-listed in Atlas **Network Access** and the database user has read/write access.
- `JWT_SECRET` — Strong random string (at least 32 characters in production).
- `JWT_EXPIRES_IN` — Token & cookie lifetime (default: `7d`; supports `s`, `m`, `h`, `d`).
- `PORT` — API port (default: `5000`).
- `CLIENT_URL` — Allowed frontend origin(s), comma-separated (default: `http://localhost:5173,http://127.0.0.1:5173`).
- `COOKIE_SECURE` — Set `true` behind HTTPS in production (`NODE_ENV=production` also enforces `true`).
- `COOKIE_SAME_SITE` — `lax` (same-site / Vite dev proxy) or `none` (cross-origin HTTPS with exact `CLIENT_URL` allow-list).

Optional variable in `client/.env`:
- `VITE_API_URL` — Defaults to `/api` (proxied to `http://localhost:5000` by Vite in development).

### 3. Run Development Servers

```bash
npm run dev
```

Or run them separately:

```bash
npm run dev:server   # Express API on http://localhost:5000
npm run dev:client   # Vite dev server on http://localhost:5173
```

### 4. Check the running app

Open [the health endpoint](http://localhost:5000/api/health). It checks the MongoDB connection and pings the database with a one-second budget. If it returns HTTP 503, check database availability and Atlas network access.

Open [CareerTrack](http://localhost:5173), register, and add an application with a follow-up date. Check the dashboard and schedule, then change the status and filter the Applications page by the new status.

## Tests, lint and production build

```bash
npm test                 # Backend only, using Vitest, Supertest and mongodb-memory-server
npm --prefix client test # Applications page component tests with jsdom and mocked Axios
npm run lint   # Runs ESLint on both server and client
npm run build  # Builds production bundle into client/dist
npm start      # Starts the Express API only
```

Serve `client/dist` separately for production. Route `/api` to Express on the same origin or set `VITE_API_URL` to the full API base URL before building.

## Contributions and verification

Shivansh Singh investigated the Atlas outage, restored access through the IP access list, resolved frontend dependency compatibility issues and independently verified the changes. CodeZero assisted with database readiness and error handling, server-side pagination in the UI, and backend and frontend regression tests.

The [development log](docs/code0-activities.md) records the following results from separate development runs.

| Area | Recorded result |
| --- | --- |
| Backend | 39 tests passed across four suites. Lint and Git whitespace checks passed. Outage and recovery tests simulated failures. |
| Live application | Creation, loading, search, filtering and sorting worked against MongoDB. List requests included `page=1` and `limit=10`. |
| Frontend | All 11 component tests passed, covering navigation, query changes, late responses, error recovery and deletion. Frontend lint and the production build passed. |
| Client dependencies | Full and production audits each reported zero vulnerabilities at the time of verification. |

Live browser testing still needs to cover multiple pages against the real API, narrow screens, keyboard navigation and screen reader announcements. The component tests use mocked network requests.

## Documentation

- [Architecture & Security Decisions](docs/architecture.md)
- [REST API Reference](docs/api.md)
- [Code0 development activities and evidence](docs/code0-activities.md)
