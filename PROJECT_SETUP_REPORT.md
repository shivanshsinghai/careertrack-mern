# CareerTrack — Project Setup, Migration & Git Baseline Report

**Project:** CareerTrack — Smart Job Application Management System  
**Developer:** Shivansh Singh  
**Setup Date:** December 30, 2026  

---

## 1. Locations

| Item | Path |
| --- | --- |
| **Original project location** (preserved, untouched) | `/home/antigravity/` |
| **New dedicated project directory** | `/home/antigravity/projects/careertrack-mern/` |
| **Clean portable ZIP archive** | `/home/antigravity/projects/careertrack-mern.zip` (`193,385` bytes, `80` files) |
| **Git repository root** | `/home/antigravity/projects/careertrack-mern` |

---

## 2. Files Copied & Parity Check

`80` project files were copied via `rsync` with byte-for-byte parity verified (`diff -rq` and `cmp -s`):

- `client/` (source, `public/favicon.svg`, Tailwind/PostCSS/Vite/ESLint configs, `package.json`, `package-lock.json`, `.env.example`)
- `server/` (source, `tests/`, Vitest/ESLint configs, `package.json`, `package-lock.json`, `.env.example`)
- `docs/` (`api.md`, `architecture.md`, `code0-activities.md`)
- Root `package.json`, `package-lock.json`, `.gitignore`, `README.md`
- `PHASE_1_VERIFICATION_REPORT.md`, `PHASE_2_VERIFICATION_REPORT.md`, `PHASE_3_VERIFICATION_REPORT.md`

All original files in `/home/antigravity/` were left intact.

---

## 3. Files Excluded

Verified absent from both the migrated repository staging area and the ZIP archive:

- `node_modules/`, `client/node_modules/`, `server/node_modules/`
- `dist/`, `client/dist/`, `build/`
- `coverage/`
- Real `.env`, `.env.local`, `.env.*.local` files (none existed; `.env.example` files were **preserved**)
- Secret/cert files (`*.pem`, `*.key`, `*.crt`, `credentials*.json`, `secrets*.json`)
- Temporary DB files (`.mongodb-binaries/`, `*.mongodb`, `data/db/`)
- Logs (`*.log`) and OS files (`.DS_Store`, `Thumbs.db`)
- Unrelated home-directory files (`.android/`, `.bashrc`, `.bash_logout`, `.cache/`, `.gemini/`, `.gradle/`, `.local/`, `.npm/`, `.profile`)

---

## 4. Local Windows Accessibility & Transfer Instructions

- **Accessibility Status:** **NOT directly accessible from your local Windows computer or local VS Code.** This workspace runs inside a dedicated remote Linux virtual machine (`Linux devbox`, Ubuntu 24.04, user `antigravity`).
- **Clean ZIP Archive:** Ready at `/home/antigravity/projects/careertrack-mern.zip` (`193,385` bytes, `80` files, excludes `node_modules/`, `dist/`, `.git/`, real `.env`, and unrelated dotfiles).
- **How to Transfer to Your Local Windows PC:**
  1. Download `/home/antigravity/projects/careertrack-mern.zip` from the remote environment / IDE file explorer or via SCP/SFTP if you have direct remote access.
  2. (Alternative once Git identity is set and you choose to push): Create an empty GitHub repository, push `main` from `/home/antigravity/projects/careertrack-mern`, then run `git clone <repo-url>` on Windows.
  3. Extract the archive to a local folder, e.g.:
     ```powershell
     Expand-Archive -Path "$HOME\Downloads\careertrack-mern.zip" -DestinationPath "$HOME\Projects"
     ```

---

## 5. Git Initialization & Status

- **Repository root:** `git rev-parse --show-toplevel` → `/home/antigravity/projects/careertrack-mern`
- **Branch:** `main`
- **Staged files:** `80` clean project files (zero `node_modules`, `dist/`, `.env`, secrets, or unrelated dotfiles staged — verified both before and after `npm ci` + `npm run build`).
- **Initial commit status:** **Pending — Git identity not configured.**
  - Global `git config user.name` and `git config user.email` are both empty. Per instructions, **no identity was fabricated** and no commit was created.
- **Push status:** Not pushed to GitHub or published externally.

To complete the initial baseline commit once you provide or configure your identity:

```bash
git config user.name "Your Full Name"
git config user.email "you@example.com"
git add PROJECT_SETUP_REPORT.md
git commit -m "feat: implement CareerTrack MERN application with security hardening and automated tests"
```

---

## 6. Baseline Verification (Inside `/home/antigravity/projects/careertrack-mern`)

Clean lockfile installs executed via `npm ci && npm --prefix server ci && npm --prefix client ci`:
- Root: `25` packages installed, **`0` vulnerabilities**
- Server: `294` packages installed, **`0` vulnerabilities**
- Client: `373` packages installed, **`0` vulnerabilities**

| Command | Result | Details |
| --- | --- | --- |
| `npm test` | **PASS** (exit `0`) | `3` test files, **`25/25` tests passed** in `14.96s` (`vitest v5.1.2` + `mongodb-memory-server@12.1.0`) |
| `npm run lint` | **PASS** (exit `0`) | `0` errors, `0` warnings across `server` and `client` |
| `npm run build` | **PASS** (exit `0`) | Built `client/dist/` in `8.12s` (`2089` modules; `index-DbMbFNyf.js` `731.91 kB` / `212.88 kB` gzip; Recharts chunk-size advisory) |

---

## 7. MongoDB Atlas Configuration Status

- **Pending:** No `server/.env` or live Atlas credentials exist in either the original or migrated project directory.
- Both `server/.env.example` and `client/.env.example` are preserved and ready.

---

## 8. Exact Instructions for Opening & Running in Local VS Code (Windows PowerShell)

1. Extract `careertrack-mern.zip` to e.g. `C:\Users\<You>\Projects\careertrack-mern`.
2. Open VS Code:
   ```powershell
   code "$HOME\Projects\careertrack-mern"
   ```
3. Inside the VS Code terminal (PowerShell), verify Node.js (`^22.12.0`, `^24.0.0`, or `>=26.0.0`):
   ```powershell
   node -v
   npm -v
   ```
4. Install dependencies from the preserved lockfiles:
   ```powershell
   npm ci
   npm --prefix server ci
   npm --prefix client ci
   ```
5. Create local environment files from examples and fill in your Atlas URI + ≥32-char random `JWT_SECRET`:
   ```powershell
   Copy-Item server\.env.example server\.env
   Copy-Item client\.env.example client\.env
   ```
6. Run verification and start development servers:
   ```powershell
   npm test
   npm run lint
   npm run dev
   ```
7. (Optional) Initialize Git locally if you extracted from ZIP (since `.git/` is excluded from the ZIP):
   ```powershell
   git init -b main
   git add .
   git commit -m "feat: implement CareerTrack MERN application with security hardening and automated tests"
   ```

---

## 9. Remaining Blockers

1. **Git identity (`user.name` & `user.email`)** — Required before creating the initial baseline commit in `/home/antigravity/projects/careertrack-mern`.
2. **MongoDB Atlas credentials** — Needed in `server/.env` to verify live cloud database connectivity.
3. **Genuine Code0 activities (4 preserved tasks)** — Frontend pagination controls, frontend component tests, route-level code splitting, and client-side maintainability/error-handling improvements remain untouched for Code0.
4. **Local transfer** — Project currently resides on the remote Linux VM until downloaded via `careertrack-mern.zip` or cloned from a remote Git repository.
