-- ============================================================================
-- FRAMVIX STUDIO — 0009 restore Supabase Auth Admin invitation compatibility
--
-- Supabase Auth's /invite flow may insert auth.users with invited_at = NULL.
-- The custom BEFORE INSERT trigger that required invited_at rejected legitimate
-- Auth Admin invitations. Remove it and use Supabase Auth's "Allow new users
-- to sign up" setting for invitation-only signup control instead.
--
-- User authorization remains safe:
--   * handle_new_auth_user() always assigns CLIENT.
--   * user_roles is not client-writable.
--   * ADMIN/STAFF roles must be assigned by the trusted project owner.
-- ============================================================================

DROP TRIGGER IF EXISTS require_invited_auth_user ON auth.users;

COMMENT ON FUNCTION public.handle_new_auth_user() IS
  'Provision profile and notification preferences for Auth-created users; always assign the default CLIENT role. Public signup must be disabled in Supabase Auth settings when the studio requires invitation-only accounts.';
