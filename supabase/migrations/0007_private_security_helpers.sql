-- ============================================================================
-- FRAMVIX STUDIO — 0007 move privileged helpers out of exposed public schema
-- Keeps RLS helper logic in a non-exposed schema. Public wrappers are invoker
-- mode only and delegate to private SECURITY DEFINER implementations.
-- ============================================================================

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO anon, authenticated, service_role;

ALTER FUNCTION public.current_user_role() SET SCHEMA private;
ALTER FUNCTION public.is_admin() SET SCHEMA private;
ALTER FUNCTION public.is_admin_or_staff() SET SCHEMA private;
ALTER FUNCTION public.current_client_id() SET SCHEMA private;
ALTER FUNCTION public.client_can_access_album(UUID) SET SCHEMA private;
ALTER FUNCTION public.lookup_privacy_reference(TEXT) SET SCHEMA private;

-- Invoker-mode wrappers maintain the current application/RLS function names.
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public, private
AS $$
  SELECT private.current_user_role();
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public, private
AS $$
  SELECT private.is_admin();
$$;

CREATE OR REPLACE FUNCTION public.is_admin_or_staff()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public, private
AS $$
  SELECT private.is_admin_or_staff();
$$;

CREATE OR REPLACE FUNCTION public.current_client_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public, private
AS $$
  SELECT private.current_client_id();
$$;

CREATE OR REPLACE FUNCTION public.client_can_access_album(target_album_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public, private
AS $$
  SELECT private.client_can_access_album(target_album_id);
$$;

CREATE OR REPLACE FUNCTION public.lookup_privacy_reference(ref_code TEXT)
RETURNS TABLE (
  kind TEXT,
  reference_number TEXT,
  status TEXT,
  submitted_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public, private
AS $$
  SELECT *
  FROM private.lookup_privacy_reference(ref_code);
$$;

-- Revoke default PUBLIC function execution from the new wrappers, then allow
-- only the API roles that use them in policies or the deliberate reference lookup.
REVOKE ALL ON FUNCTION public.current_user_role() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.is_admin_or_staff() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.current_client_id() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.client_can_access_album(UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.lookup_privacy_reference(TEXT) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.current_user_role() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_admin_or_staff() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.current_client_id() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.client_can_access_album(UUID) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.lookup_privacy_reference(TEXT) TO anon, authenticated, service_role;

-- Private implementations are callable by policy evaluation but not exposed as
-- direct PostgREST RPC endpoints because the private schema is not an exposed API schema.
REVOKE ALL ON FUNCTION private.current_user_role() FROM PUBLIC;
REVOKE ALL ON FUNCTION private.is_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION private.is_admin_or_staff() FROM PUBLIC;
REVOKE ALL ON FUNCTION private.current_client_id() FROM PUBLIC;
REVOKE ALL ON FUNCTION private.client_can_access_album(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION private.lookup_privacy_reference(TEXT) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION private.current_user_role() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.is_admin() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.is_admin_or_staff() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.current_client_id() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.client_can_access_album(UUID) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.lookup_privacy_reference(TEXT) TO anon, authenticated, service_role;

-- Eliminate the final mutable-search_path advisor warning for the simple trigger.
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;
