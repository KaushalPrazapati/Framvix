-- Explicit deny policy for API roles on the private passcode-attempt table.
-- The service-role-only SECURITY DEFINER RPC remains the sole application path.
CREATE POLICY gallery_passcode_attempts_deny_api_access
  ON private.gallery_passcode_attempts
  FOR ALL TO anon, authenticated
  USING (FALSE)
  WITH CHECK (FALSE);
