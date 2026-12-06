-- ============================================================================
-- FRAMVIX STUDIO — 0006 Explicit Data API grants & default privilege hardening
-- Created for Supabase projects where public tables are not automatically
-- exposed to the Data API. RLS from 0002/0005 remains the row-level boundary.
-- No online payment gateway is configured.
-- ============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- Authenticated users can reach application tables; all rows/operations remain
-- controlled by the table-specific RLS policies created in migrations 0002/0005.
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.profiles,
  public.user_roles,
  public.clients,
  public.bookings,
  public.booking_events,
  public.projects,
  public.albums,
  public.media_assets,
  public.gallery_permissions,
  public.download_logs,
  public.inquiries,
  public.consent_versions,
  public.privacy_consents,
  public.cookie_registry,
  public.cookie_preferences,
  public.privacy_requests,
  public.grievance_requests,
  public.privacy_incidents,
  public.media_publication_permissions,
  public.notification_preferences,
  public.activity_logs,
  public.site_settings
TO authenticated;

-- Anonymous access is intentionally limited to public content reads and the
-- four narrowly-scoped public submission tables. Their RLS policies validate
-- every submitted row.
GRANT SELECT ON TABLE
  public.consent_versions,
  public.cookie_registry,
  public.site_settings
TO anon;

GRANT INSERT ON TABLE
  public.inquiries,
  public.cookie_preferences,
  public.privacy_requests,
  public.grievance_requests
TO anon;

-- Trusted server-side functions use service_role and bypass RLS. Keep this key
-- strictly in Edge Function secrets; it must never enter VITE_ frontend config.
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated, service_role;

-- Trusted Edge Functions use service_role for server-side operations.
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO service_role;

-- Trigger functions are not public RPC endpoints; their execute grants are needed
-- for insert/update paths that fire the associated database triggers.
GRANT EXECUTE ON FUNCTION public.set_updated_at() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.handle_new_auth_user() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.require_invited_auth_user() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.guard_client_media_asset_update() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.guard_client_self_update() TO authenticated, service_role;

-- The frontend may update only the profile fields exposed by the client portal.
-- The service_role still has the table-level privileges needed for server-side
-- account administration.
REVOKE UPDATE ON TABLE public.profiles FROM authenticated;
GRANT UPDATE (full_name, phone, last_login_at) ON TABLE public.profiles TO authenticated;

-- RLS helper functions are called by policies. Keep only the minimal public
-- lookup RPC callable by unauthenticated visitors; helper calls themselves
-- reveal only the current caller's role/client context.
REVOKE ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public FROM PUBLIC;
REVOKE ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public FROM anon, authenticated;

GRANT EXECUTE ON FUNCTION public.current_user_role() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_admin_or_staff() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.current_client_id() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.client_can_access_album(UUID) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.lookup_privacy_reference(TEXT) TO anon, authenticated, service_role;

-- Future tables/functions are opt-in: adding a table alone must not silently
-- expose it to browser roles on the Data API.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON TABLES FROM anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON SEQUENCES FROM anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC, anon, authenticated, service_role;

-- Keep service_role capable of trusted server-side operations on existing data.
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO service_role;

-- Explicitly keep future RLS helper functions private unless individually granted.
