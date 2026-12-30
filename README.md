# CareerTrack — Smart Job Application Management System

**Developer:** Shivansh Singh  
**Context:** Technical Assessment — Software Developer Intern, Frigga Cloud

CareerTrack is a full-stack MERN application that centralizes job and internship applications, tracks interview and follow-up schedules, surfaces overdue follow-ups, and computes real-time dashboard analytics from MongoDB.

## Key Features

- **Authentication & Security** — Registration, login, logout, profile updates, password changes, `bcrypt` hashing (12 rounds), HttpOnly JWT cookies (with optional Bearer support), rate-limited auth endpoints, Helmet headers, explicit CORS allow-list, and Zod request validation.
- **Job Application CRUD** — Create, inspect, edit, quick-update status, and delete applications (with confirmation dialog) across 7 statuses (`Saved`, `Applied`, `Assessment`, `Interview`, `Offer`, `Rejected`, `Withdrawn`) and 4 employment types (`Internship`, `Full-time`, `Part-time`, `Contract`).
- **Live Dashboard Analytics** — Total applications, submitted count, upcoming interviews, offers, rejections, Recharts status distribution chart, upcoming follow-ups with overdue flags, and recent applications table calculated directly from authenticated MongoDB records.
- **Search, Filtering & Sorting** — Debounced search by company or job title, filter by status and employment type, and sort by application date.
- **Interviews & Follow-ups Tracker** — Dedicated schedule view separating upcoming interviews, past dates, overdue follow-ups, and upcoming follow-ups with one-click follow-up completion.
- **Responsive SaaS UI** — Dark navy sidebar with collapsible mobile drawer, light neutral workspace, indigo primary accent, slide-over detail drawer, loading/empty states, and toast notifications.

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
│   └── code0-activities.md  # Placeholder log for genuine Code0 activities
├── package.json             # Root scripts for dev, build, test, and lint
├── .gitignore
└── README.md
```

## Quick Start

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

Edit `server/.env` with your MongoDB Atlas URI and a strong random JWT secret:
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

### 4. Testing, Linting & Production Build

```bash
npm test       # Runs Vitest + Supertest integration suite against mongodb-memory-server
npm run lint   # Runs ESLint on both server and client
npm run build  # Builds production bundle into client/dist
npm start      # Starts production API server (requires server/.env with HTTPS in prod)
```

## Documentation

- [Architecture & Security Decisions](docs/architecture.md)
- [REST API Reference](docs/api.md)
- [Code0 Activities Log (Placeholders)](docs/code0-activities.md)
