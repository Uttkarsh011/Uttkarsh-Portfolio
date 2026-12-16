# Database Setup Guide (Supabase SQL Editor)

Follow these steps in order using your Supabase project's **SQL Editor** (`https://supabase.com/dashboard` -> open your project -> **SQL Editor** -> **New query**).

---

## Step 1 — Run the SQL Files in Exact Order

Open each file below from your local `database/` folder, copy its entire contents, paste into a new SQL Editor query, and click **Run** (wait for `Success` before moving to the next file):

1. **`database/migrations/001_init_tables.sql`**
   - Creates all 13 tables (`profiles`, `education`, `skills`, `projects`, `project_images`, `certifications`, `achievements`, `experience`, `milestones`, `learning_records`, `resume`, `site_settings`, `admin_users`), indexes, constraints, and `updated_at` triggers.
2. **`database/migrations/002_rls_and_grants.sql`**
   - Enables Row Level Security (RLS) on **every** table, creates `public.is_admin()`, applies least-privilege `GRANT` rules (`anon` gets `SELECT` only; `admin_users` gets zero API grants), and creates public + admin RLS policies.
3. **`database/migrations/003_storage_buckets.sql`**
   - Creates the `project-images` (public read, 5 MB, image MIME types) and `certificates` (private, 10 MB, image/PDF MIME types) buckets plus `storage.objects` RLS policies.
4. **`database/seed.sql`**
   - Inserts your verified profile, 1 education row, 22 skills, 3 GitHub projects, resume metadata, and site settings. Leaves certifications, achievements, experience, milestones, learning records, and project images empty.
5. **Link your admin user ID** — follow [ADMIN_SETUP.md](./ADMIN_SETUP.md) without saving your user ID inside any file in this repo.

---

## Step 2 — Verify Everything Created Cleanly

Run these quick read-only verification checks in a new SQL Editor query:

### A. Check all 13 tables exist and have RLS enabled (`rowsecurity = true`)
```sql
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;
```
Confirm every table shows `rowsecurity = true`.

### B. Check seeded row counts
```sql
SELECT 'profiles' AS table_name, count(*) FROM public.profiles
UNION ALL SELECT 'education', count(*) FROM public.education
UNION ALL SELECT 'skills', count(*) FROM public.skills
UNION ALL SELECT 'projects', count(*) FROM public.projects
UNION ALL SELECT 'certifications', count(*) FROM public.certifications
UNION ALL SELECT 'achievements', count(*) FROM public.achievements
UNION ALL SELECT 'experience', count(*) FROM public.experience
UNION ALL SELECT 'milestones', count(*) FROM public.milestones
UNION ALL SELECT 'learning_records', count(*) FROM public.learning_records
UNION ALL SELECT 'project_images', count(*) FROM public.project_images;
```
Expected counts:
- `profiles`: `1`
- `education`: `1`
- `skills`: `22`
- `projects`: `3`
- `certifications`, `achievements`, `experience`, `milestones`, `learning_records`, `project_images`: `0`

### C. Check Storage buckets
Go to **Storage** in the Supabase left sidebar and confirm both buckets appear:
- `project-images`
- `certificates`
