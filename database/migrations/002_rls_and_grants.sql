-- ============================================================================
-- Migration 002: Row Level Security (RLS), is_admin(), and Role Grants
-- Run SECOND in Supabase SQL Editor (after 001_init_tables.sql).
-- ============================================================================

-- 1. Enable RLS on EVERY table (including admin_users and project_images)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resume ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- 2. Security helper function: true only when the signed-in auth.uid() is in admin_users
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = auth.uid()
  );
$$;

-- Lock down execute permissions on is_admin()
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- 3. Explicit Postgres GRANTs for Supabase Data API roles (least privilege)
-- Note: Supabase checks BOTH table GRANTs and RLS policies.
--   - `anon` gets SELECT only on public content tables (no writes, no admin_users).
--   - `authenticated` gets SELECT/INSERT/UPDATE/DELETE on content tables,
--     which are strictly restricted by RLS policies (`is_admin()`).
--   - `admin_users` grants NOTHING to `anon` or `authenticated`.
GRANT USAGE ON SCHEMA public TO anon, authenticated;

REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC, anon, authenticated;

GRANT SELECT ON
  public.profiles,
  public.site_settings,
  public.education,
  public.skills,
  public.projects,
  public.project_images,
  public.certifications,
  public.achievements,
  public.experience,
  public.milestones,
  public.learning_records,
  public.resume
TO anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.profiles,
  public.site_settings,
  public.education,
  public.skills,
  public.projects,
  public.project_images,
  public.certifications,
  public.achievements,
  public.experience,
  public.milestones,
  public.learning_records,
  public.resume
TO authenticated;

-- Ensure admin_users cannot be read or modified via public API roles
REVOKE ALL ON TABLE public.admin_users FROM PUBLIC, anon, authenticated;

-- 4. Public SELECT Policies (published = true, or public-by-nature tables)
DROP POLICY IF EXISTS "Public read profiles" ON public.profiles;
CREATE POLICY "Public read profiles"
  ON public.profiles FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public read site_settings" ON public.site_settings;
CREATE POLICY "Public read site_settings"
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public read published education" ON public.education;
CREATE POLICY "Public read published education"
  ON public.education FOR SELECT
  TO anon, authenticated
  USING (published = true);

DROP POLICY IF EXISTS "Public read published skills" ON public.skills;
CREATE POLICY "Public read published skills"
  ON public.skills FOR SELECT
  TO anon, authenticated
  USING (published = true);

DROP POLICY IF EXISTS "Public read published projects" ON public.projects;
CREATE POLICY "Public read published projects"
  ON public.projects FOR SELECT
  TO anon, authenticated
  USING (published = true);

DROP POLICY IF EXISTS "Public read published project_images" ON public.project_images;
CREATE POLICY "Public read published project_images"
  ON public.project_images FOR SELECT
  TO anon, authenticated
  USING (
    published = true
    AND EXISTS (
      SELECT 1
      FROM public.projects p
      WHERE p.id = project_images.project_id
        AND p.published = true
    )
  );

DROP POLICY IF EXISTS "Public read published certifications" ON public.certifications;
CREATE POLICY "Public read published certifications"
  ON public.certifications FOR SELECT
  TO anon, authenticated
  USING (published = true);

DROP POLICY IF EXISTS "Public read published achievements" ON public.achievements;
CREATE POLICY "Public read published achievements"
  ON public.achievements FOR SELECT
  TO anon, authenticated
  USING (published = true);

DROP POLICY IF EXISTS "Public read published experience" ON public.experience;
CREATE POLICY "Public read published experience"
  ON public.experience FOR SELECT
  TO anon, authenticated
  USING (published = true);

DROP POLICY IF EXISTS "Public read published milestones" ON public.milestones;
CREATE POLICY "Public read published milestones"
  ON public.milestones FOR SELECT
  TO anon, authenticated
  USING (published = true);

DROP POLICY IF EXISTS "Public read published learning_records" ON public.learning_records;
CREATE POLICY "Public read published learning_records"
  ON public.learning_records FOR SELECT
  TO anon, authenticated
  USING (published = true);

DROP POLICY IF EXISTS "Public read published resume" ON public.resume;
CREATE POLICY "Public read published resume"
  ON public.resume FOR SELECT
  TO anon, authenticated
  USING (published = true);

-- 5. Admin Full-Access Policies (authenticated role + is_admin() check)
DROP POLICY IF EXISTS "Admin all profiles" ON public.profiles;
CREATE POLICY "Admin all profiles"
  ON public.profiles FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin all site_settings" ON public.site_settings;
CREATE POLICY "Admin all site_settings"
  ON public.site_settings FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin all education" ON public.education;
CREATE POLICY "Admin all education"
  ON public.education FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin all skills" ON public.skills;
CREATE POLICY "Admin all skills"
  ON public.skills FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin all projects" ON public.projects;
CREATE POLICY "Admin all projects"
  ON public.projects FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin all project_images" ON public.project_images;
CREATE POLICY "Admin all project_images"
  ON public.project_images FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin all certifications" ON public.certifications;
CREATE POLICY "Admin all certifications"
  ON public.certifications FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin all achievements" ON public.achievements;
CREATE POLICY "Admin all achievements"
  ON public.achievements FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin all experience" ON public.experience;
CREATE POLICY "Admin all experience"
  ON public.experience FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin all milestones" ON public.milestones;
CREATE POLICY "Admin all milestones"
  ON public.milestones FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin all learning_records" ON public.learning_records;
CREATE POLICY "Admin all learning_records"
  ON public.learning_records FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin all resume" ON public.resume;
CREATE POLICY "Admin all resume"
  ON public.resume FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
