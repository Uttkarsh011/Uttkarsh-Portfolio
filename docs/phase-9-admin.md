# Phase 9 — Admin Dashboard, Storage Uploads & GitHub Progress

This document covers the architecture, endpoints, security controls, and local/production workflows for **Phase 9**.

---

## 1. Architecture Summary

- **Public vs Admin Bundle Isolation:**
  - All admin authentication, API requests, storage uploads, and CRUD views live strictly inside `client/src/admin/` and are lazy-loaded via `React.lazy()` in `client/src/App.jsx`.
  - The public visitor main JavaScript bundle contains **zero** Supabase client SDK code or Supabase credentials.
  - `@supabase/supabase-js` and `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY` are loaded on demand only when opening `/admin/login` or `/admin/*`.
- **Authenticated Admin Writes via Per-Request RLS:**
  - Every `/api/admin/*` route passes through `server/src/middleware/verifyAdmin.js`.
  - The Express server extracts the caller's `Authorization: Bearer <token>`, creates a per-request Supabase client using **only** `SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_...`) and that Bearer token, verifies `getUser()` and `rpc('is_admin')`, and runs all queries/writes through `req.supabase`.
  - No `service_role` or `sb_secret_` key is used anywhere. PostgreSQL Row Level Security (`is_admin()`) remains the authoritative database boundary.
- **No Public Admin Discovery:**
  - The public navigation bar keeps **7 links** (`Home`, `About`, `Skills`, `Projects`, `Progress`, `Resume`, `Contact`) with no `/admin` links anywhere in public components or footer.
  - Admin pages inject `<meta name="robots" content="noindex, nofollow" />` (`useAdminNoIndex`) and production hosting adds `X-Robots-Tag: noindex, nofollow` and `Disallow: /admin` in `robots.txt`.

---

## 2. Admin Routes & Endpoints

### Frontend Routes (Lazy Loaded)
- `/admin/login` — Email & password login (3-attempt 30-second client cooldown + generic failure message).
- `/admin` — Admin Overview with published/total counts across all collections.
- `/admin/profile` — Edit Hero/About bio, technical interests, career goals, and social links.
- `/admin/projects` — Full project CRUD, publish toggle, structured case study editor, cover image upload (`project-images`), and project gallery (`project_images`).
- `/admin/skills` — Skill CRUD (`name`, `category`, `sortOrder`, `published` only — proficiency levels remain intentionally excluded).
- `/admin/education` — Education CRUD.
- `/admin/certifications` — Certifications & courses CRUD + private certificate upload (`certificates` bucket).
- `/admin/achievements` — Achievements, competitions & hackathons CRUD + private certificate upload (`certificates` bucket).
- `/admin/experience` — Experience CRUD with bullet-list highlights.
- `/admin/learning` — Tabbed management for Currently Learning, Milestones, Completed Courses, Learning Records, and Technical Goals.
- `/admin/resume` — PDF filename, optional headline/summary overrides, and publish toggle.
- `/admin/settings` — Site settings JSON/string metadata editor.

### Protected Backend Endpoints (`/api/admin/*`)
Rate-limited (`60` requests / 15 min) and strictly Zod-validated (`server/src/validators/adminSchemas.js` using `.strict()` objects, max lengths, HTTP/HTTPS URL checks, real calendar dates, safe storage paths, and rejection of raw HTML tags):
- `GET /api/admin/me` — Confirms authenticated admin session (`{ id, email }`).
- `GET /api/admin/overview` — Returns `{ total, published }` counts per resource.
- `GET` / `PUT /api/admin/profile`
- `GET` / `PUT /api/admin/resume`
- `GET /api/admin/site-settings`, `PUT /api/admin/site-settings/:key`
- Collections (`education`, `skills`, `projects`, `certifications`, `achievements`, `experience`, `milestones`, `learning-records`):
  - `GET /api/admin/:resource`
  - `POST /api/admin/:resource`
  - `PUT /api/admin/:resource/:id`
  - `PATCH /api/admin/:resource/:id/publish` (`{ published: boolean }`)
  - `DELETE /api/admin/:resource/:id`
- Project gallery images:
  - `GET` / `POST /api/admin/projects/:id/images`
  - `DELETE /api/admin/projects/:id/images/:imageId`

---

## 3. Direct Browser Uploads & Storage Rules

- **`project-images` bucket:** Public read, max `5 MB`, allowed image MIME types (`jpeg`, `png`, `webp`, `gif`, `svg`).
- **`certificates` bucket:** Private read, max `10 MB`, allowed types (`jpeg`, `png`, `webp`, `pdf`).
- Client (`adminStorageService.js`) validates both MIME type and binary magic bytes before upload, generates a `crypto.randomUUID()` filename (never trusting user filenames), and cleans up old replaced/deleted objects.
- Public `/api/certifications` and `/api/achievements` resolve short-lived (`1 hour`) signed URLs on the server **only** for published records that specify a `storage_path`.

---

## 4. Progress Dashboard & Public GitHub API (`#progress`)

- Backend endpoint: `GET /api/github` (`server/src/services/githubService.js`), rate-limited (`30` requests / 15 min) and cached in memory for **15 minutes**.
- Uses unauthenticated public GitHub REST endpoints (`8s` timeout) for `GITHUB_USERNAME` (or the username parsed from `profiles.github_url`).
- Returns real repository metadata, repository language counts, recent public events, and `fetchedAt`.
- **Honest Data Guarantees:**
  - `contributionsNote`: always `"Not available"` (GitHub contribution calendars require authenticated GraphQL access).
  - `commitsNote`: always `"Not available"`.
  - Learning progress continues to display `"Manually updated"` alongside real `updated_at` timestamps when records exist.

---

## 5. Required Environment Variables for Admin UI (`client/.env`)

To use `/admin/login` and file uploads in the admin UI, set these two non-secret publishable variables in `client/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_publishable_key
```

> Never put a secret (`sb_secret_...` or `service_role`) key into `client/.env` or `server/.env`. Only the publishable key is used.
