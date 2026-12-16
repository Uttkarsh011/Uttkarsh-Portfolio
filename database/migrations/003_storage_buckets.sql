-- ============================================================================
-- Migration 003: Supabase Storage Buckets & storage.objects RLS Policies
-- Run THIRD in Supabase SQL Editor (after 002_rls_and_grants.sql).
--
-- Note: Supabase enables RLS on `storage.objects` by default.
-- Do NOT run `ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY` here,
-- because `storage.objects` is owned by `supabase_storage_admin`.
-- ============================================================================

-- 1. Create / update buckets with MIME and file size restrictions
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'project-images',
  'project-images',
  true,
  5242880, -- 5 MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'certificates',
  'certificates',
  false,
  10485760, -- 10 MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 2. Storage Policies for `project-images`
-- Public read; admin-only write/update/delete
DROP POLICY IF EXISTS "Public read project-images" ON storage.objects;
CREATE POLICY "Public read project-images"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'project-images');

DROP POLICY IF EXISTS "Admin upload project-images" ON storage.objects;
CREATE POLICY "Admin upload project-images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'project-images'
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "Admin update project-images" ON storage.objects;
CREATE POLICY "Admin update project-images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'project-images'
    AND public.is_admin()
  )
  WITH CHECK (
    bucket_id = 'project-images'
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "Admin delete project-images" ON storage.objects;
CREATE POLICY "Admin delete project-images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'project-images'
    AND public.is_admin()
  );

-- 3. Storage Policies for `certificates`
-- Public/anon read ONLY if the file matches a published certification or achievement row;
-- Admins can read, upload, update, and delete any certificate file.
DROP POLICY IF EXISTS "Public read published certificates" ON storage.objects;
CREATE POLICY "Public read published certificates"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (
    bucket_id = 'certificates'
    AND (
      EXISTS (
        SELECT 1
        FROM public.certifications c
        WHERE c.storage_path = storage.objects.name
          AND c.published = true
      )
      OR EXISTS (
        SELECT 1
        FROM public.achievements a
        WHERE a.storage_path = storage.objects.name
          AND a.published = true
      )
    )
  );

DROP POLICY IF EXISTS "Admin read certificates" ON storage.objects;
CREATE POLICY "Admin read certificates"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'certificates'
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "Admin upload certificates" ON storage.objects;
CREATE POLICY "Admin upload certificates"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'certificates'
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "Admin update certificates" ON storage.objects;
CREATE POLICY "Admin update certificates"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'certificates'
    AND public.is_admin()
  )
  WITH CHECK (
    bucket_id = 'certificates'
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "Admin delete certificates" ON storage.objects;
CREATE POLICY "Admin delete certificates"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'certificates'
    AND public.is_admin()
  );
