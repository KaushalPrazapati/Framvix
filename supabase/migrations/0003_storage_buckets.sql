-- ============================================================================
-- FRAMVIX STUDIO — 0003 Private & Public Storage Buckets + Policies
-- CRITICAL: Private originals & previews NEVER live in public buckets.
-- ============================================================================

-- 1. Private buckets for client galleries (signed URL access only)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'framvix-previews',
    'framvix-previews',
    FALSE,
    26214400, -- 25 MB max for web-optimized previews / compressed teasers
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/quicktime']
  ),
  (
    'framvix-originals',
    'framvix-originals',
    FALSE,
    524288000, -- 500 MB max for original RAW/high-res JPG/4K film files
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/tiff', 'video/mp4', 'video/quicktime', 'application/zip']
  )
ON CONFLICT (id) DO NOTHING;

-- 2. Storage RLS Policies
-- Only ADMIN and STAFF may upload, update, or delete inside private buckets.
CREATE POLICY storage_private_staff_insert ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id IN ('framvix-previews', 'framvix-originals')
    AND public.is_admin_or_staff()
  );

CREATE POLICY storage_private_staff_update ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id IN ('framvix-previews', 'framvix-originals')
    AND public.is_admin_or_staff()
  );

CREATE POLICY storage_private_staff_delete ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id IN ('framvix-previews', 'framvix-originals')
    AND public.is_admin_or_staff()
  );

CREATE POLICY storage_private_staff_select ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id IN ('framvix-previews', 'framvix-originals')
    AND public.is_admin_or_staff()
  );

-- Note: Clients NEVER list or directly read storage.objects!
-- Clients receive short-lived signed URLs from the `sign-media-url` Edge Function
-- only after verifying client assignment, expiry, optional passcode, and permissions.
