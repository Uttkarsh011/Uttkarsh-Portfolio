# Phase 8: Database, Security & Read-Only API Guide

This document explains how the **Uttkarsh Portfolio** backend, PostgreSQL database, Row Level Security (RLS), and React frontend connect together, written for a Windows setup.

---

## 1. Architecture Overview

```text
+-----------------------+       HTTP GET (JSON)        +------------------------+
|  Browser (React/Vite) | ---------------------------> |  Express API (Node.js) |
|  client/              | <--------------------------- |  server/               |
|  VITE_API_BASE_URL    |   { success: true, data }    |  Helmet, CORS, Limit   |
+-----------------------+                              +-----------+------------+
                                                                   |
                                            SUPABASE_URL + SUPABASE_PUBLISHABLE_KEY
                                            (RLS strictly enforced on every query)
                                                                   v
                                                       +------------------------+
                                                       |   Supabase Platform    |
                                                       |  - Postgres + RLS      |
                                                       |  - Auth (Admin UID)    |
                                                       |  - Storage Buckets     |
                                                       +------------------------+
```

- **Why Express sits in the middle:** The browser never imports `@supabase/supabase-js` and never holds any Supabase key. React calls the Express API (`VITE_API_BASE_URL`), and Express talks to Supabase using only `SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_...`), enforcing strict column selection, validation, rate limiting, and CORS.

---

## 2. Folder Structure

- `database/migrations/` — Ordered SQL files (`001_init_tables.sql`, `002_rls_and_grants.sql`, `003_storage_buckets.sql`).
- `database/seed.sql` — Idempotent seed data copied from the verified static files.
- `database/README.md` & `database/ADMIN_SETUP.md` — SQL Editor run order and private admin UUID linking instructions.
- `server/src/config/` — `env.js` (startup validation) and `supabase.js` (publishable-key client).
- `server/src/services/` — Explicit-column Supabase queries (`profileService`, `projectsService`, `credentialsService`, `learningService`, `resumeService`).
- `server/src/controllers/` & `server/src/routes/` — Read-only `GET` endpoints under `/api`.
- `server/src/middleware/` — `notFoundHandler.js`, `errorHandler.js`, and unattached `verifyAdmin.js` (reserved for Phase 9).
- `client/src/services/` & `client/src/hooks/` — `apiClient.js`, `portfolioService.js`, and `usePortfolioData.js`.

---

## 3. Database Tables & Row Level Security (RLS)

### Public & Content Tables
| Table | Purpose | Public Access Rule (`anon` / `authenticated`) |
| :--- | :--- | :--- |
| `profiles` | Main developer identity, summary, interests, goals, contact links | Readable (`true`); admin-only writes |
| `site_settings` | Public site configuration JSON (`site_meta`, `learning_last_updated`) | Readable (`true`); admin-only writes |
| `education` | Academic background entries | Readable only when `published = true` |
| `skills` | Skills & categories (`level` stored internally; never selected by public API) | Readable only when `published = true` |
| `projects` | Projects (`slug`, `sort_order`, `title`, `github_url`, `status`, `case_study`, etc.) | Readable only when `published = true` |
| `project_images` | Extra gallery images linked to `projects` | Readable only when image **and** parent project are `published = true` |
| `certifications` | Certifications & courses | Readable only when `published = true` |
| `achievements` | Achievements, competitions & hackathons | Readable only when `published = true` |
| `experience` | Work/internship experience entries | Readable only when `published = true` |
| `milestones` | Learning journey timeline milestones | Readable only when `published = true` |
| `learning_records` | `currently_learning`, `completed_course`, `record`, and `goal` rows | Readable only when `published = true` |
| `resume` | Digital resume & PDF filename metadata | Readable only when `published = true` |
| `admin_users` | Stores `user_id` referencing `auth.users(id)` | **No public/API read or write access** (`REVOKE ALL`) |

### How RLS, `is_admin()`, and `admin_users` Protect Data
1. **RLS is enabled on every table** in `002_rls_and_grants.sql`, including `admin_users` and `project_images`.
2. **Least-privilege `GRANT`s:** The `anon` role is granted `SELECT` only (no `INSERT`, `UPDATE`, `DELETE`) on content tables, and **zero** privileges on `admin_users`.
3. **`public.is_admin()`:** A `SECURITY DEFINER` function with `SET search_path = ''` checks whether the logged-in user's `auth.uid()` exists in `public.admin_users`. Execution is revoked from `PUBLIC` and `anon` and granted only to `authenticated`.
4. **Storage Buckets (`003_storage_buckets.sql`):**
   - `project-images`: Public read, `5 MB` limit, images only (`jpeg`, `png`, `webp`, `gif`, `svg+xml`), admin-only uploads/edits/deletes.
   - `certificates`: Private bucket, `10 MB` limit, images + `application/pdf`, readable only by admin or when `storage_path` matches a `published = true` row in `certifications` or `achievements`, admin-only writes.

---

## 4. Environment Variables (Names Only)

| File | Variable Name | Purpose | Safe in Browser? |
| :--- | :--- | :--- | :--- |
| `server/.env` | `NODE_ENV` | Runtime mode (`development` or `production`) | Server only |
| `server/.env` | `PORT` | Express port (default `5000`) | Server only |
| `server/.env` | `CLIENT_ORIGIN` | Comma-separated allowed CORS origins (never `*`) | Server only |
| `server/.env` | `SUPABASE_URL` | Supabase project URL | Keep server-side only in this architecture |
| `server/.env` | `SUPABASE_PUBLISHABLE_KEY` | Publishable key (`sb_publishable_...`) keeping RLS active | Keep server-side only in this architecture |
| `client/.env` | `VITE_API_BASE_URL` | Express API base URL (default `http://localhost:5000`) | Yes (public URL only; zero Supabase keys) |

**Never share or commit:** `sb_secret_...`, `service_role` keys, database passwords, `.env` files, or personal Auth UUIDs.

---

## 5. Step-by-Step Windows Setup

1. **Install dependencies:**
   ```powershell
   cd server
   npm install
   cd ..\client
   npm install
   ```
2. **Create a Supabase project** at `https://supabase.com/dashboard`.
3. **Run SQL files in order** in Supabase **SQL Editor -> New query**:
   1. `database/migrations/001_init_tables.sql`
   2. `database/migrations/002_rls_and_grants.sql`
   3. `database/migrations/003_storage_buckets.sql`
   4. `database/seed.sql`
4. **Create and link your admin user:**
   - Under **Authentication -> Users**, create your admin account and copy its **User UID**.
   - Run the single `INSERT INTO public.admin_users (user_id) ...` statement from `database/ADMIN_SETUP.md` in the SQL Editor.
5. **Create `.env` files locally (never commit):**
   ```powershell
   Copy-Item server\.env.example server\.env
   Copy-Item client\.env.example client\.env
   ```
   Fill `server/.env` with your `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`, and set `VITE_API_BASE_URL=http://localhost:5000` in `client/.env`.
6. **Start backend and frontend in separate PowerShell windows:**
   ```powershell
   # Terminal 1 (Backend)
   cd server
   npm run dev

   # Terminal 2 (Frontend)
   cd client
   npm run dev
   ```

---

## 6. Read-Only API Endpoints

All endpoints (except `/api/health`) wrap data in `{ "success": true, "data": ... }`, and errors return `{ "success": false, "message": "..." }`.

| Endpoint | Description | Example Response Summary |
| :--- | :--- | :--- |
| `GET /api/health` | Server health check (unchanged from Phase 1) | `{"success":true,"message":"Server is running"}` |
| `GET /api/profile` | Public profile (`profiles` table) | `{"success":true,"data":{"name":"Uttkarsh Bhandari","title":"Software Engineer | AI/ML",...}}` |
| `GET /api/education` | Published education entries | `{"success":true,"data":[{"degree":"B.Tech","field":"Artificial Intelligence and Machine Learning","institution":"MITS Gwalior","currentYearLabel":"3rd year (2026–27)","status":"Current"}]}` |
| `GET /api/skills` | Grouped skills (names only, no `level`) | `{"success":true,"data":[{"category":"Programming","skills":["Python","C++"]},...]}` |
| `GET /api/projects` | Published projects ordered by `sort_order` | `{"success":true,"data":[{"slug":"agentic-rag","title":"Agentic RAG","status":"On GitHub",...}]}` |
| `GET /api/projects/:slug` | Single published project (`400` bad slug, `404` missing) | `{"success":true,"data":{"slug":"agentic-rag","images":[]}}` |
| `GET /api/certifications` | Published certifications & courses | `{"success":true,"data":[]}` |
| `GET /api/achievements` | Published achievements & hackathons | `{"success":true,"data":[]}` |
| `GET /api/experience` | Published experience entries | `{"success":true,"data":[]}` |
| `GET /api/learning` | Grouped learning lists + `lastUpdated` (`null` if empty) | `{"success":true,"data":{"currentlyLearning":[],"milestones":[],"completedCourses":[],"records":[],"goals":[],"lastUpdated":null}}` |
| `GET /api/resume` | Combined resume payload for web & PDF | `{"success":true,"data":{"meta":{"fileName":"Uttkarsh_Bhandari_Resume.pdf"},"header":{...},"education":[...],"skillGroups":[...]}}` |
| `GET /api/site-settings` | Public site metadata settings | `{"success":true,"data":[{"key":"site_meta",...},{"key":"learning_last_updated",...}]}` |

---

## 7. Troubleshooting

- **`Missing required environment variable: SUPABASE_URL` (or `SUPABASE_PUBLISHABLE_KEY`):**
  Ensure `server/.env` exists (not just `.env.example`) and both keys have non-empty values, then restart `npm run dev` in `server/`.
- **CORS error in browser console:**
  Make sure `CLIENT_ORIGIN` in `server/.env` matches the exact browser origin (for example `http://localhost:5173`, with no trailing `/` and no `*`).
- **Empty arrays `[]` returned on `/api/projects` or `/api/skills`:**
  Verify `database/seed.sql` was executed in Supabase SQL Editor and rows have `published = true`.
- **Permission denied (`42501` / `401`) on API reads:**
  Confirm `002_rls_and_grants.sql` ran completely so `anon` has `USAGE ON SCHEMA public` and `SELECT` grants, and RLS is enabled with public `SELECT` policies.
- **Sections show `"Try again"` in the browser:**
  Check that the Express server is running on port `5000` (`http://localhost:5000/api/health`) and `client/.env` sets `VITE_API_BASE_URL=http://localhost:5000` (restart Vite after editing `client/.env`).

---

## 8. Security Checklist

- [x] `server/.env` and `client/.env` are excluded by `.gitignore` and absent from Git history.
- [x] Zero Supabase packages or keys exist in `client/src` or `client/dist`.
- [x] Backend uses only `SUPABASE_PUBLISHABLE_KEY` (no `sb_secret_` or `service_role` key).
- [x] RLS is enabled on every `public` table and `admin_users` is inaccessible via the Data API.
- [x] `helmet`, strict `CLIENT_ORIGIN` CORS allow-list, `10kb` JSON body cap, `trust proxy`, and `/api` rate limiting are enabled.
- [x] No write endpoints exist in Phase 8 (`verifyAdmin` remains an unattached skeleton for Phase 9).

## Before Deployment (Phase 10)

Before deploying frontend and backend to production in Phase 10, plan to configure:
1. **Backend host (e.g., Render):** Set `NODE_ENV=production`, `PORT`, `CLIENT_ORIGIN` (your deployed frontend HTTPS URL, comma-separated if multiple), `SUPABASE_URL`, and `SUPABASE_PUBLISHABLE_KEY`; verify `trust proxy` (`1`) behind the host proxy and Node version compatibility (tested on Node `v25.8.0`; pin an LTS/supported Node engine in `server/package.json` if needed).
2. **Frontend host (e.g., Vercel / Netlify):** Set `VITE_API_BASE_URL` to your deployed HTTPS backend URL and ensure SPA fallback routing redirects unknown paths to `index.html` (so refreshing `/projects/agentic-rag` works in production).
3. **Supabase Dashboard:** Update **Authentication -> URL Configuration** (`Site URL` and `Redirect URLs`) to include the deployed frontend origin before enabling Phase 9 login, and note free-tier sleep/cold-start delays on Render/Supabase when testing first-load timeouts (`10s` client timeout).
