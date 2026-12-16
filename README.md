# Uttkarsh Portfolio

Personal developer portfolio for **Uttkarsh Bhandari** (**Software Engineer | AI/ML**), built with a dark futuristic neon-lime aesthetic and a decoupled full-stack architecture.

## Architecture Overview

```text
Browser (React + Vite)
   ├── Public pages: VITE_API_BASE_URL (Express GET API — zero Supabase SDK in main bundle)
   └── Admin (/admin/*): Lazy-loaded admin chunk (Supabase Auth + direct Storage uploads)
   ▼
Express API Server (server/)
   │  Helmet, allow-listed CORS, 10 KB JSON limit, /api + /api/admin + /api/github rate limits
   │  Public GETs + cached GitHub stats + Zod-validated /api/admin writes via per-request req.supabase
   ▼
Supabase Platform
   ├── PostgreSQL + Row Level Security (RLS), is_admin(), admin_users
   ├── Supabase Auth (admin user identity)
   └── Supabase Storage (project-images, certificates buckets)
```

## Folder Structure

```text
uttkarsh-portfolio/
├── client/                     # React + Vite frontend (JavaScript/JSX, Tailwind CSS)
│   ├── public/
│   ├── src/
│   │   ├── admin/              # Lazy-loaded Admin Auth, API client, Storage uploads, CRUD pages
│   │   ├── components/         # Shared UI, layout, resume PDF, lazy GitHub chart, status cards
│   │   ├── data/               # Seed source & schema reference files + static nav/siteMeta
│   │   ├── hooks/              # usePortfolioData (cached fetch + AbortController), useScrollSpy
│   │   ├── pages/              # HomePage, ProjectCaseStudy, NotFoundPage
│   │   ├── sections/           # Hero, About, Skills, Projects, Education, Certifications, Learning, Progress, Resume, Contact
│   │   ├── services/           # apiClient.js, portfolioService.js, healthService.js
│   │   ├── styles/             # Design tokens and global CSS
│   │   ├── tests/              # Vitest + React Testing Library + axe-core tests
│   │   └── utils/              # Scroll and class-name helpers
│   ├── vercel.json / netlify.toml
│   └── .env.example
├── server/                     # Node.js + Express API
│   ├── src/
│   │   ├── config/             # env.js, supabase.js (publishable key + per-request user client)
│   │   ├── controllers/        # healthController.js, portfolioController.js, adminController.js, githubController.js
│   │   ├── middleware/         # errorHandler.js, notFoundHandler.js, verifyAdmin.js
│   │   ├── routes/             # index.js, healthRoutes.js, portfolioRoutes.js, adminRoutes.js, githubRoutes.js
│   │   ├── services/           # Public query services, adminService.js, githubService.js
│   │   ├── validators/         # Zod schemas (adminSchemas.js)
│   │   ├── utils/              # httpError.js
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/                  # node:test + Supertest API tests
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
  - `GITHUB_USERNAME` — Optional public GitHub username for `/api/github` (no token required).
- **`client/.env`** (see `client/.env.example`):
  - `VITE_API_BASE_URL` — Base URL of the Express API (default `http://localhost:5000`).
  - `VITE_SUPABASE_URL` — Supabase project URL (used ONLY inside the lazy-loaded `/admin/*` chunk).
  - `VITE_SUPABASE_PUBLISHABLE_KEY` — Supabase publishable key (`sb_publishable_...`, used ONLY inside the lazy-loaded `/admin/*` chunk). **Never** use a secret or `service_role` key anywhere.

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

## Testing & Verification

```powershell
# Server automated tests (mocked Supabase + Supertest + Zod/CORS/Rate-Limit checks)
cd server
npm test

# Client automated tests (Vitest + Testing Library + axe-core accessibility)
cd ..\client
npm test
npm run build
```

## Documentation & Deployment

- **Phase 8 Database, API & Security Guide:** [docs/phase-8-database.md](./docs/phase-8-database.md)
- **Phase 9 Admin & GitHub Progress Guide:** [docs/phase-9-admin.md](./docs/phase-9-admin.md)
- **Phase 10 Production Deployment Guide:** [docs/deployment.md](./docs/deployment.md)
- **Render Blueprint:** [render.yaml](./render.yaml) | **Vercel Config:** [client/vercel.json](./client/vercel.json) | **Netlify Config:** [client/netlify.toml](./client/netlify.toml)
