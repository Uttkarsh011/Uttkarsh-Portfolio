# Uttkarsh Portfolio

Personal developer portfolio for **Uttkarsh Bhandari** (**Software Engineer | AI/ML**), built with a dark futuristic neon-lime aesthetic and a decoupled full-stack architecture.

## Architecture Overview

```text
Browser (React + Vite)
   │  VITE_API_BASE_URL (HTTP GET requests only — no Supabase keys in browser)
   ▼
Express API Server (server/)
   │  Helmet, allow-listed CORS, 10 KB JSON limit, /api rate limit, trust proxy
   │  Uses SUPABASE_URL + SUPABASE_PUBLISHABLE_KEY (RLS stays enforced)
   ▼
Supabase Platform
   ├── PostgreSQL + Row Level Security (RLS), is_admin(), admin_users
   ├── Supabase Auth (admin user identity, Phase 9)
   └── Supabase Storage (project-images, certificates buckets)
```

## Folder Structure

```text
uttkarsh-portfolio/
├── client/                     # React + Vite frontend (JavaScript/JSX, Tailwind CSS)
│   ├── public/
│   ├── src/
│   │   ├── components/         # Shared UI, layout, resume PDF, loading/error states
│   │   ├── data/               # Seed source & schema reference files + static nav/siteMeta
│   │   ├── hooks/              # usePortfolioData (cached fetch + AbortController), useScrollSpy
│   │   ├── pages/              # HomePage, ProjectCaseStudy, SectionPage
│   │   ├── sections/           # Hero, About, Skills, Projects, Education, Certifications, Learning, Resume
│   │   ├── services/           # apiClient.js, portfolioService.js, healthService.js
│   │   ├── styles/             # Design tokens and global CSS
│   │   └── utils/              # Scroll and class-name helpers
│   └── .env.example
├── server/                     # Node.js + Express read-only API
│   ├── src/
│   │   ├── config/             # env.js, supabase.js (publishable key client)
│   │   ├── controllers/        # healthController.js, portfolioController.js
│   │   ├── middleware/         # errorHandler.js, notFoundHandler.js, verifyAdmin.js (Phase 9 skeleton)
│   │   ├── routes/             # index.js, healthRoutes.js, portfolioRoutes.js
│   │   ├── services/           # Supabase query & mapping services
│   │   ├── utils/              # httpError.js
│   │   ├── app.js
│   │   └── server.js
│   └── .env.example
├── database/
│   ├── migrations/             # 001_init_tables.sql, 002_rls_and_grants.sql, 003_storage_buckets.sql
│   ├── seed.sql                # Verified seed data (safe to re-run)
│   ├── README.md               # SQL Editor run order & verification queries
│   └── ADMIN_SETUP.md          # Private admin_users linking guide
├── docs/
│   └── phase-8-database.md     # Full Phase 8 database, API, security & troubleshooting guide
├── .gitignore
└── README.md
```

## Environment Variables (Names Only)

Never commit `.env` files or paste real keys into repository files. Both `server/.env` and `client/.env` are ignored by `.gitignore`.

- **`server/.env`** (see `server/.env.example`):
  - `NODE_ENV` — `development` locally, `production` when deployed.
  - `PORT` — Express listening port (`5000` by default).
  - `CLIENT_ORIGIN` — Comma-separated allowed frontend origins (default `http://localhost:5173`, never `*`).
  - `SUPABASE_URL` — Your Supabase project URL.
  - `SUPABASE_PUBLISHABLE_KEY` — Your Supabase publishable key (`sb_publishable_...`), which keeps RLS active.
- **`client/.env`** (see `client/.env.example`):
  - `VITE_API_BASE_URL` — Base URL of the Express API (default `http://localhost:5000`). **No Supabase keys belong in `client/`.**

## Windows Quick Start

### 1. Database Setup (One-Time in Supabase Dashboard)
Follow [database/README.md](./database/README.md) and [docs/phase-8-database.md](./docs/phase-8-database.md) to run `001_init_tables.sql`, `002_rls_and_grants.sql`, `003_storage_buckets.sql`, and `seed.sql` in order in the Supabase SQL Editor, then link your Auth user UUID in `admin_users`.

### 2. Backend (`server/`)
```powershell
cd server
npm install
Copy-Item .env.example .env
# Edit server\.env with your SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY
npm run dev
```
- Runs on `http://localhost:5000` (port printed cleanly at startup).
- Test health check: `GET http://localhost:5000/api/health` -> `{"success":true,"message":"Server is running"}`.

### 3. Frontend (`client/`)
```powershell
cd client
npm install
Copy-Item .env.example .env
# Ensure client\.env has VITE_API_BASE_URL=http://localhost:5000
npm run dev
```
- Opens at `http://localhost:5173`.
- Production build: `npm run build`.

## Documentation & Next Phase

- **Phase 8 Database, API & Security Guide:** [docs/phase-8-database.md](./docs/phase-8-database.md)
- **Before Deployment:** See the *"Before Deployment (Phase 10)"* checklist in [docs/phase-8-database.md](./docs/phase-8-database.md#before-deployment-phase-10).
