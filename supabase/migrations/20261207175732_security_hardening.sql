-- FRAMVIX Studio security and database hardening.
-- Restrictive and additive only: no production rows or media are deleted.

-- Publication-consent authority belongs to studio staff, not the client
-- whose photographs are linked to the publication permission.
DROP POLICY IF EXISTS pub_permissions_manage_own_or_staff ON public.media_publication_permissions;
DROP POLICY IF EXISTS pub_permissions_select_own_or_staff ON public.media_publication_permissions;
CREATE POLICY pub_permissions_select_own_or_staff
  ON public.media_publication_permissions FOR SELECT TO authenticated
  USING (client_id = (SELECT private.current_client_id()) OR (SELECT private.is_admin_or_staff()));
CREATE POLICY pub_permissions_staff_insert
  ON public.media_publication_permissions FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.is_admin_or_staff()));
CREATE POLICY pub_permissions_staff_update
  ON public.media_publication_permissions FOR UPDATE TO authenticated
  USING ((SELECT private.is_admin_or_staff()))
  WITH CHECK ((SELECT private.is_admin_or_staff()));
CREATE POLICY pub_permissions_staff_delete
  ON public.media_publication_permissions FOR DELETE TO authenticated
  USING ((SELECT private.is_admin_or_staff()));

-- Validate every permission's client/project/album/media relationship server-side.
CREATE OR REPLACE FUNCTION private.enforce_publication_permission_scope()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = pg_catalog, public, private
AS $$
DECLARE
  expected_project_id UUID;
  expected_client_id UUID;
  expected_album_id UUID;
BEGIN
  IF NEW.media_id IS NOT NULL THEN
    SELECT a.id, a.project_id, p.client_id
      INTO expected_album_id, expected_project_id, expected_client_id
    FROM public.media_assets m
    JOIN public.albums a ON a.id = m.album_id
    JOIN public.projects p ON p.id = a.project_id
    WHERE m.id = NEW.media_id;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Publication permission media item does not exist' USING ERRCODE = '23503';
    END IF;
    IF NEW.album_id IS NULL THEN
      NEW.album_id := expected_album_id;
    ELSIF NEW.album_id IS DISTINCT FROM expected_album_id THEN
      RAISE EXCEPTION 'Publication permission media does not belong to the supplied album' USING ERRCODE = '23514';
    END IF;
  ELSIF NEW.album_id IS NOT NULL THEN
    SELECT a.project_id, p.client_id
      INTO expected_project_id, expected_client_id
    FROM public.albums a
    JOIN public.projects p ON p.id = a.project_id
    WHERE a.id = NEW.album_id;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Publication permission album does not exist' USING ERRCODE = '23503';
    END IF;
  ELSIF NEW.project_id IS NOT NULL THEN
    SELECT p.id, p.client_id
      INTO expected_project_id, expected_client_id
    FROM public.projects p
    WHERE p.id = NEW.project_id;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Publication permission project does not exist' USING ERRCODE = '23503';
    END IF;
  ELSE
    RAISE EXCEPTION 'Publication permission must be scoped to a project, album, or media item' USING ERRCODE = '23514';
  END IF;

  IF NEW.project_id IS NULL THEN
    NEW.project_id := expected_project_id;
  ELSIF NEW.project_id IS DISTINCT FROM expected_project_id THEN
    RAISE EXCEPTION 'Publication permission project does not match its album/media' USING ERRCODE = '23514';
  END IF;

  IF NEW.client_id IS DISTINCT FROM expected_client_id THEN
    RAISE EXCEPTION 'Publication permission client does not own the linked project' USING ERRCODE = '23514';
  END IF;

  IF NEW.website_publication THEN
    IF NEW.consent_confirmed_at IS NULL THEN
      RAISE EXCEPTION 'Website publication requires a recorded consent attestation' USING ERRCODE = '23514';
    END IF;
    IF NEW.consent_confirmed_at > NOW() + INTERVAL '1 minute' THEN
      RAISE EXCEPTION 'Consent attestation timestamp cannot be in the future' USING ERRCODE = '23514';
    END IF;
    IF NEW.minors_present AND NOT NEW.minor_or_guardian_consent_confirmed THEN
      RAISE EXCEPTION 'Guardian consent is required when minors are present' USING ERRCODE = '23514';
    END IF;
    IF NULLIF(BTRIM(NEW.permission_notes), '') IS NULL THEN
      RAISE EXCEPTION 'Website publication requires a reference to the retained consent evidence' USING ERRCODE = '23514';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION private.enforce_publication_permission_scope() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.enforce_publication_permission_scope() TO authenticated, service_role;
DROP TRIGGER IF EXISTS trg_enforce_publication_permission_scope ON public.media_publication_permissions;
CREATE TRIGGER trg_enforce_publication_permission_scope
  BEFORE INSERT OR UPDATE ON public.media_publication_permissions
  FOR EACH ROW EXECUTE FUNCTION private.enforce_publication_permission_scope();

-- Privacy consent is an append-only ledger: prior grants/withdrawals/declines
-- cannot be rewritten by users or staff. New events are recorded as new rows.
DROP POLICY IF EXISTS privacy_consents_staff_update ON public.privacy_consents;

-- Stable auth/role lookups are wrapped in SELECT so Postgres can cache each
-- statement-level result instead of re-evaluating it for every row.
DROP POLICY IF EXISTS activity_logs_auth_insert_own ON public.activity_logs;
CREATE POLICY activity_logs_auth_insert_own
  ON public.activity_logs FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) IS NOT NULL
    AND actor_user_id = (SELECT auth.uid())
    AND (actor_role IS NULL OR actor_role = (SELECT private.current_user_role()))
  );
ALTER POLICY activity_logs_staff_read ON public.activity_logs TO authenticated
  USING ((SELECT private.is_admin_or_staff()));

DROP POLICY IF EXISTS clients_select_own_or_staff ON public.clients;
CREATE POLICY clients_select_own_or_staff
  ON public.clients FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT private.is_admin_or_staff()));
DROP POLICY IF EXISTS clients_staff_manage ON public.clients;
DROP POLICY IF EXISTS clients_update_own_profile ON public.clients;
CREATE POLICY clients_staff_insert
  ON public.clients FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.is_admin_or_staff()));
CREATE POLICY clients_staff_or_client_update
  ON public.clients FOR UPDATE TO authenticated
  USING (
    (SELECT private.is_admin_or_staff())
    OR (user_id = (SELECT auth.uid())
        AND (SELECT private.current_user_role()) = 'CLIENT'
        AND access_enabled = TRUE)
  )
  WITH CHECK (
    (SELECT private.is_admin_or_staff())
    OR (user_id = (SELECT auth.uid())
        AND (SELECT private.current_user_role()) = 'CLIENT'
        AND access_enabled = TRUE)
  );
CREATE POLICY clients_staff_delete
  ON public.clients FOR DELETE TO authenticated
  USING ((SELECT private.is_admin_or_staff()));

DROP POLICY IF EXISTS cookie_preferences_public_insert_safe ON public.cookie_preferences;
CREATE POLICY cookie_preferences_public_insert_safe
  ON public.cookie_preferences FOR INSERT TO anon, authenticated
  WITH CHECK (
    necessary = TRUE
    AND char_length(visitor_token) BETWEEN 16 AND 200
    AND char_length(consent_version) BETWEEN 1 AND 40
    AND (user_id IS NULL OR user_id = (SELECT auth.uid()))
  );
DROP POLICY IF EXISTS cookie_preferences_select_own_or_admin ON public.cookie_preferences;
CREATE POLICY cookie_preferences_select_own_or_admin
  ON public.cookie_preferences FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT private.is_admin_or_staff()));

DROP POLICY IF EXISTS grievance_requests_public_insert_safe ON public.grievance_requests;
CREATE POLICY grievance_requests_public_insert_safe
  ON public.grievance_requests FOR INSERT TO anon, authenticated
  WITH CHECK (
    status = 'OPEN'
    AND assigned_to IS NULL
    AND resolution_notes IS NULL
    AND resolved_at IS NULL
    AND (user_id IS NULL OR user_id = (SELECT auth.uid()))
    AND char_length(TRIM(BOTH FROM reference_number)) BETWEEN 4 AND 40
    AND char_length(TRIM(BOTH FROM complainant_name)) BETWEEN 2 AND 120
    AND char_length(TRIM(BOTH FROM complainant_email)) BETWEEN 5 AND 254
    AND char_length(TRIM(BOTH FROM subject)) BETWEEN 3 AND 180
    AND char_length(TRIM(BOTH FROM description)) BETWEEN 10 AND 5000
  );
DROP POLICY IF EXISTS grievance_requests_select_own_or_staff ON public.grievance_requests;
CREATE POLICY grievance_requests_select_own_or_staff
  ON public.grievance_requests FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT private.is_admin_or_staff()));
ALTER POLICY grievance_requests_staff_update ON public.grievance_requests TO authenticated
  USING ((SELECT private.is_admin_or_staff()))
  WITH CHECK ((SELECT private.is_admin_or_staff()));

-- Separate command policies avoid the broad ALL-policy overlap with SELECT.
DROP POLICY IF EXISTS inquiries_staff_manage ON public.inquiries;
CREATE POLICY inquiries_staff_select
  ON public.inquiries FOR SELECT TO authenticated
  USING ((SELECT private.is_admin_or_staff()));
CREATE POLICY inquiries_staff_update
  ON public.inquiries FOR UPDATE TO authenticated
  USING ((SELECT private.is_admin_or_staff()))
  WITH CHECK ((SELECT private.is_admin_or_staff()));
CREATE POLICY inquiries_staff_delete
  ON public.inquiries FOR DELETE TO authenticated
  USING ((SELECT private.is_admin_or_staff()));

DROP POLICY IF EXISTS media_assets_client_favourite ON public.media_assets;
DROP POLICY IF EXISTS media_assets_staff_manage ON public.media_assets;
ALTER POLICY media_assets_select_authorized ON public.media_assets TO authenticated
  USING ((SELECT private.is_admin_or_staff()) OR private.client_can_access_album(album_id));
CREATE POLICY media_assets_staff_insert
  ON public.media_assets FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.is_admin_or_staff()));
CREATE POLICY media_assets_staff_or_client_update
  ON public.media_assets FOR UPDATE TO authenticated
  USING ((SELECT private.is_admin_or_staff()) OR private.client_can_access_album(album_id))
  WITH CHECK ((SELECT private.is_admin_or_staff()) OR private.client_can_access_album(album_id));
CREATE POLICY media_assets_staff_delete
  ON public.media_assets FOR DELETE TO authenticated
  USING ((SELECT private.is_admin_or_staff()));

DROP POLICY IF EXISTS albums_staff_manage ON public.albums;
CREATE POLICY albums_staff_insert
  ON public.albums FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin_or_staff()));
CREATE POLICY albums_staff_update
  ON public.albums FOR UPDATE TO authenticated
  USING ((SELECT private.is_admin_or_staff())) WITH CHECK ((SELECT private.is_admin_or_staff()));
CREATE POLICY albums_staff_delete
  ON public.albums FOR DELETE TO authenticated USING ((SELECT private.is_admin_or_staff()));
ALTER POLICY albums_select_authorized ON public.albums TO authenticated
  USING ((SELECT private.is_admin_or_staff()) OR private.client_can_access_album(id));

DROP POLICY IF EXISTS booking_events_staff_manage ON public.booking_events;
CREATE POLICY booking_events_staff_insert
  ON public.booking_events FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin_or_staff()));
CREATE POLICY booking_events_staff_update
  ON public.booking_events FOR UPDATE TO authenticated
  USING ((SELECT private.is_admin_or_staff())) WITH CHECK ((SELECT private.is_admin_or_staff()));
CREATE POLICY booking_events_staff_delete
  ON public.booking_events FOR DELETE TO authenticated USING ((SELECT private.is_admin_or_staff()));
DROP POLICY IF EXISTS booking_events_select_own_or_staff ON public.booking_events;
CREATE POLICY booking_events_select_own_or_staff
  ON public.booking_events FOR SELECT TO authenticated
  USING (
    (SELECT private.is_admin_or_staff())
    OR EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_events.booking_id
        AND b.client_id = (SELECT private.current_client_id())
    )
  );

DROP POLICY IF EXISTS bookings_staff_manage ON public.bookings;
CREATE POLICY bookings_staff_insert
  ON public.bookings FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin_or_staff()));
CREATE POLICY bookings_staff_update
  ON public.bookings FOR UPDATE TO authenticated
  USING ((SELECT private.is_admin_or_staff())) WITH CHECK ((SELECT private.is_admin_or_staff()));
CREATE POLICY bookings_staff_delete
  ON public.bookings FOR DELETE TO authenticated USING ((SELECT private.is_admin_or_staff()));
DROP POLICY IF EXISTS bookings_select_own_or_staff ON public.bookings;
CREATE POLICY bookings_select_own_or_staff
  ON public.bookings FOR SELECT TO authenticated
  USING (client_id = (SELECT private.current_client_id()) OR (SELECT private.is_admin_or_staff()));

DROP POLICY IF EXISTS consent_versions_admin_manage ON public.consent_versions;
CREATE POLICY consent_versions_admin_insert
  ON public.consent_versions FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY consent_versions_admin_update
  ON public.consent_versions FOR UPDATE TO authenticated
  USING ((SELECT private.is_admin())) WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY consent_versions_admin_delete
  ON public.consent_versions FOR DELETE TO authenticated USING ((SELECT private.is_admin()));
ALTER POLICY consent_versions_public_read ON public.consent_versions TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS cookie_registry_admin_manage ON public.cookie_registry;
CREATE POLICY cookie_registry_admin_insert
  ON public.cookie_registry FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY cookie_registry_admin_update
  ON public.cookie_registry FOR UPDATE TO authenticated
  USING ((SELECT private.is_admin())) WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY cookie_registry_admin_delete
  ON public.cookie_registry FOR DELETE TO authenticated USING ((SELECT private.is_admin()));
ALTER POLICY cookie_registry_public_read ON public.cookie_registry TO anon, authenticated
  USING (is_active = TRUE OR (SELECT private.is_admin_or_staff()));

ALTER POLICY download_logs_select_own_or_staff ON public.download_logs TO authenticated
  USING (client_id = (SELECT private.current_client_id()) OR (SELECT private.is_admin_or_staff()));
ALTER POLICY gallery_permissions_select_own_or_staff ON public.gallery_permissions TO authenticated
  USING (client_id = (SELECT private.current_client_id()) OR (SELECT private.is_admin_or_staff()));
DROP POLICY IF EXISTS gallery_permissions_staff_manage ON public.gallery_permissions;
CREATE POLICY gallery_permissions_staff_insert
  ON public.gallery_permissions FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin_or_staff()));
CREATE POLICY gallery_permissions_staff_update
  ON public.gallery_permissions FOR UPDATE TO authenticated
  USING ((SELECT private.is_admin_or_staff())) WITH CHECK ((SELECT private.is_admin_or_staff()));
CREATE POLICY gallery_permissions_staff_delete
  ON public.gallery_permissions FOR DELETE TO authenticated USING ((SELECT private.is_admin_or_staff()));

ALTER POLICY privacy_consents_insert_safe ON public.privacy_consents TO authenticated
  WITH CHECK (
    (SELECT private.is_admin_or_staff())
    OR (
      (SELECT auth.uid()) IS NOT NULL
      AND (user_id IS NULL OR user_id = (SELECT auth.uid()))
      AND (client_id IS NULL OR client_id = (SELECT private.current_client_id()))
    )
  );
ALTER POLICY privacy_consents_select_own_or_staff ON public.privacy_consents TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR client_id = (SELECT private.current_client_id())
    OR (SELECT private.is_admin_or_staff())
  );

DROP POLICY IF EXISTS privacy_requests_public_insert_safe ON public.privacy_requests;
CREATE POLICY privacy_requests_public_insert_safe
  ON public.privacy_requests FOR INSERT TO anon, authenticated
  WITH CHECK (
    status = 'SUBMITTED'
    AND identity_verified = FALSE
    AND assigned_to IS NULL
    AND internal_notes IS NULL
    AND resolution_reason IS NULL
    AND completed_at IS NULL
    AND (user_id IS NULL OR user_id = (SELECT auth.uid()))
    AND (client_id IS NULL OR client_id = (SELECT private.current_client_id()))
    AND char_length(TRIM(BOTH FROM requester_name)) BETWEEN 2 AND 120
    AND char_length(TRIM(BOTH FROM requester_email)) BETWEEN 5 AND 254
    AND char_length(TRIM(BOTH FROM details)) BETWEEN 10 AND 5000
  );
DROP POLICY IF EXISTS privacy_requests_select_own_or_staff ON public.privacy_requests;
CREATE POLICY privacy_requests_select_own_or_staff
  ON public.privacy_requests FOR SELECT TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR client_id = (SELECT private.current_client_id())
    OR (SELECT private.is_admin_or_staff())
  );
ALTER POLICY privacy_requests_staff_update ON public.privacy_requests TO authenticated
  USING ((SELECT private.is_admin_or_staff()))
  WITH CHECK ((SELECT private.is_admin_or_staff()));

ALTER POLICY profiles_select_own_or_staff ON public.profiles TO authenticated
  USING (id = (SELECT auth.uid()) OR (SELECT private.is_admin_or_staff()));
ALTER POLICY profiles_update_own_safe ON public.profiles TO authenticated
  USING (
    (id = (SELECT auth.uid()) AND account_status = 'ACTIVE')
    OR (SELECT private.is_admin())
  )
  WITH CHECK (
    (id = (SELECT auth.uid()) AND account_status = 'ACTIVE')
    OR (SELECT private.is_admin())
  );

DROP POLICY IF EXISTS projects_staff_manage ON public.projects;
CREATE POLICY projects_staff_insert
  ON public.projects FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin_or_staff()));
CREATE POLICY projects_staff_update
  ON public.projects FOR UPDATE TO authenticated
  USING ((SELECT private.is_admin_or_staff())) WITH CHECK ((SELECT private.is_admin_or_staff()));
CREATE POLICY projects_staff_delete
  ON public.projects FOR DELETE TO authenticated USING ((SELECT private.is_admin_or_staff()));
ALTER POLICY projects_select_own_or_staff ON public.projects TO authenticated
  USING (client_id = (SELECT private.current_client_id()) OR (SELECT private.is_admin_or_staff()));

ALTER POLICY user_roles_select_own_or_admin ON public.user_roles TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT private.is_admin_or_staff()));
DROP POLICY IF EXISTS user_roles_admin_manage ON public.user_roles;
CREATE POLICY user_roles_admin_insert
  ON public.user_roles FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY user_roles_admin_update
  ON public.user_roles FOR UPDATE TO authenticated
  USING ((SELECT private.is_admin())) WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY user_roles_admin_delete
  ON public.user_roles FOR DELETE TO authenticated USING ((SELECT private.is_admin()));

DROP POLICY IF EXISTS site_settings_admin_manage ON public.site_settings;
CREATE POLICY site_settings_admin_insert
  ON public.site_settings FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY site_settings_admin_update
  ON public.site_settings FOR UPDATE TO authenticated
  USING ((SELECT private.is_admin())) WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY site_settings_admin_delete
  ON public.site_settings FOR DELETE TO authenticated USING ((SELECT private.is_admin()));
ALTER POLICY site_settings_read ON public.site_settings TO anon, authenticated
  USING (is_public = TRUE OR (SELECT private.is_admin_or_staff()));

ALTER POLICY notif_prefs_own_or_staff ON public.notification_preferences TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT private.is_admin_or_staff()))
  WITH CHECK (user_id = (SELECT auth.uid()) OR (SELECT private.is_admin_or_staff()));
ALTER POLICY privacy_incidents_admin_only ON public.privacy_incidents TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

-- Index the single-column foreign keys reported by the Supabase advisor. Keep
-- pre-existing indexes even when the new database has not used them yet.
CREATE INDEX IF NOT EXISTS idx_activity_logs_actor_user_id_fk ON public.activity_logs(actor_user_id);
CREATE INDEX IF NOT EXISTS idx_albums_created_by_fk ON public.albums(created_by);
CREATE INDEX IF NOT EXISTS idx_bookings_created_by_fk ON public.bookings(created_by);
CREATE INDEX IF NOT EXISTS idx_clients_created_by_fk ON public.clients(created_by);
CREATE INDEX IF NOT EXISTS idx_consent_versions_created_by_fk ON public.consent_versions(created_by);
CREATE INDEX IF NOT EXISTS idx_cookie_preferences_user_id_fk ON public.cookie_preferences(user_id);
CREATE INDEX IF NOT EXISTS idx_download_logs_media_id_fk ON public.download_logs(media_id);
CREATE INDEX IF NOT EXISTS idx_download_logs_user_id_fk ON public.download_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_gallery_permissions_granted_by_fk ON public.gallery_permissions(granted_by);
CREATE INDEX IF NOT EXISTS idx_grievance_requests_assigned_to_fk ON public.grievance_requests(assigned_to);
CREATE INDEX IF NOT EXISTS idx_grievance_requests_user_id_fk ON public.grievance_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_inquiries_linked_booking_id_fk ON public.inquiries(linked_booking_id);
CREATE INDEX IF NOT EXISTS idx_media_assets_uploaded_by_fk ON public.media_assets(uploaded_by);
CREATE INDEX IF NOT EXISTS idx_media_publication_permissions_media_id_fk ON public.media_publication_permissions(media_id);
CREATE INDEX IF NOT EXISTS idx_media_publication_permissions_project_id_fk ON public.media_publication_permissions(project_id);
CREATE INDEX IF NOT EXISTS idx_media_publication_permissions_updated_by_fk ON public.media_publication_permissions(updated_by);
CREATE INDEX IF NOT EXISTS idx_privacy_incidents_reported_by_fk ON public.privacy_incidents(reported_by);
CREATE INDEX IF NOT EXISTS idx_privacy_requests_assigned_to_fk ON public.privacy_requests(assigned_to);
CREATE INDEX IF NOT EXISTS idx_privacy_requests_client_id_fk ON public.privacy_requests(client_id);
CREATE INDEX IF NOT EXISTS idx_privacy_requests_user_id_fk ON public.privacy_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_projects_created_by_fk ON public.projects(created_by);
CREATE INDEX IF NOT EXISTS idx_site_settings_updated_by_fk ON public.site_settings(updated_by);
CREATE INDEX IF NOT EXISTS idx_user_roles_assigned_by_fk ON public.user_roles(assigned_by);

-- An atomic per-user/per-album failed-passcode counter. It is in a private
-- schema and the RPC below is executable only with service_role credentials.
CREATE TABLE IF NOT EXISTS private.gallery_passcode_attempts (
  user_id UUID NOT NULL,
  album_id UUID NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  window_started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, album_id)
);
ALTER TABLE private.gallery_passcode_attempts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE private.gallery_passcode_attempts FROM PUBLIC, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.consume_gallery_passcode_attempt(
  p_user_id UUID,
  p_album_id UUID,
  p_limit INTEGER DEFAULT 8,
  p_window_seconds INTEGER DEFAULT 900
)
RETURNS TABLE (allowed BOOLEAN, attempts INTEGER, retry_after_seconds INTEGER)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, private
AS $$
DECLARE
  current_attempts INTEGER;
  current_window TIMESTAMPTZ;
BEGIN
  IF p_user_id IS NULL OR p_album_id IS NULL
     OR p_limit < 1 OR p_limit > 20
     OR p_window_seconds < 60 OR p_window_seconds > 3600 THEN
    RAISE EXCEPTION 'Invalid passcode attempt limiter arguments' USING ERRCODE = '22023';
  END IF;

  INSERT INTO private.gallery_passcode_attempts AS gpa(user_id, album_id, attempts, window_started_at)
  VALUES (p_user_id, p_album_id, 1, NOW())
  ON CONFLICT (user_id, album_id) DO UPDATE
    SET attempts = CASE
          WHEN gpa.window_started_at <= NOW() - make_interval(secs => p_window_seconds) THEN 1
          ELSE gpa.attempts + 1
        END,
        window_started_at = CASE
          WHEN gpa.window_started_at <= NOW() - make_interval(secs => p_window_seconds) THEN NOW()
          ELSE gpa.window_started_at
        END
  RETURNING gpa.attempts, gpa.window_started_at
    INTO current_attempts, current_window;

  allowed := current_attempts <= p_limit;
  attempts := current_attempts;
  retry_after_seconds := GREATEST(
    1,
    CEIL(EXTRACT(EPOCH FROM (current_window + make_interval(secs => p_window_seconds) - NOW())))::INTEGER
  );
  RETURN NEXT;
END;
$$;
REVOKE ALL ON FUNCTION public.consume_gallery_passcode_attempt(UUID, UUID, INTEGER, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_gallery_passcode_attempt(UUID, UUID, INTEGER, INTEGER) TO service_role;
