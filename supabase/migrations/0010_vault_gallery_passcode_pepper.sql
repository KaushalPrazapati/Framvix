-- ============================================================================
-- FRAMVIX STUDIO — 0010 encrypted gallery passcode pepper in Supabase Vault
-- A random 384-bit secret is generated inside Postgres and stored encrypted
-- using Supabase Vault. The decrypted value is callable only by service_role.
-- It is never selected into this migration's result or exposed to the browser.
-- ============================================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM vault.secrets
    WHERE name = 'framvix_gallery_passcode_pepper'
  ) THEN
    PERFORM vault.create_secret(
      encode(extensions.gen_random_bytes(48), 'base64'),
      'framvix_gallery_passcode_pepper',
      'Server-only pepper for FRAMVIX Studio gallery passcode hashing.'
    );
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_gallery_passcode_pepper()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, vault
AS $$
  SELECT decrypted_secret
  FROM vault.decrypted_secrets
  WHERE name = 'framvix_gallery_passcode_pepper'
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.get_gallery_passcode_pepper() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_gallery_passcode_pepper() TO service_role;

COMMENT ON FUNCTION public.get_gallery_passcode_pepper() IS
  'Server-only getter for the encrypted FRAMVIX gallery passcode pepper. EXECUTE is restricted to service_role; never expose via browser or authenticated user tokens.';
