-- ============================================================================
-- FRAMVIX STUDIO — 0005 security hardening
-- Tighten public inserts, client profile updates, media favourites and logs.
-- This migration is additive and must be applied through the Supabase migration
-- workflow after review. It is not automatically run by the frontend.
-- ============================================================================

-- A client can update their own display details, but never their account state
-- or any administrative/security-controlled profile fields.
DROP POLICY IF EXISTS profiles_update_own ON public.profiles;
CREATE POLICY profiles_update_own_safe ON public.profiles
  FOR UPDATE
  USING (
    (id = auth.uid() AND account_status = 'ACTIVE')
    OR public.is_admin()
  )
  WITH CHECK (
    (id = auth.uid() AND account_status = 'ACTIVE')
    OR public.is_admin()
  );

REVOKE UPDATE ON public.profiles FROM authenticated;
GRANT UPDATE (full_name, phone, last_login_at) ON public.profiles TO authenticated;

-- Client gallery favourites are the only mutable media field exposed to clients.
-- The trigger prevents clients from changing paths, ownership, download flags,
-- captions, ordering or any other media metadata through direct table updates.
CREATE OR REPLACE FUNCTION public.guard_client_media_asset_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.current_user_role() = 'CLIENT' THEN
    IF
      NEW.id IS DISTINCT FROM OLD.id OR
      NEW.album_id IS DISTINCT FROM OLD.album_id OR
      NEW.project_id IS DISTINCT FROM OLD.project_id OR
      NEW.media_type IS DISTINCT FROM OLD.media_type OR
      NEW.title IS DISTINCT FROM OLD.title OR
      NEW.caption IS DISTINCT FROM OLD.caption OR
      NEW.preview_path IS DISTINCT FROM OLD.preview_path OR
      NEW.original_path IS DISTINCT FROM OLD.original_path OR
      NEW.mime_type IS DISTINCT FROM OLD.mime_type OR
      NEW.file_size_bytes IS DISTINCT FROM OLD.file_size_bytes OR
      NEW.width IS DISTINCT FROM OLD.width OR
      NEW.height IS DISTINCT FROM OLD.height OR
      NEW.duration_seconds IS DISTINCT FROM OLD.duration_seconds OR
      NEW.sort_order IS DISTINCT FROM OLD.sort_order OR
      NEW.allow_download IS DISTINCT FROM OLD.allow_download OR
      NEW.uploaded_by IS DISTINCT FROM OLD.uploaded_by OR
      NEW.created_at IS DISTINCT FROM OLD.created_at
    THEN
      RAISE EXCEPTION 'Clients may only update their own gallery favourite state'
        USING ERRCODE = '42501';
    END IF;

    IF NOT EXISTS (
      SELECT 1
      FROM public.albums a
      WHERE a.id = NEW.album_id
        AND a.allow_favourites = TRUE
        AND public.client_can_access_album(a.id)
        AND (
          EXISTS (
            SELECT 1
            FROM public.projects p
            WHERE p.id = a.project_id
              AND p.client_id = public.current_client_id()
          )
          OR EXISTS (
            SELECT 1
            FROM public.gallery_permissions gp
            WHERE gp.album_id = a.id
              AND gp.client_id = public.current_client_id()
              AND gp.can_favourite = TRUE
              AND (gp.expires_at IS NULL OR gp.expires_at > NOW())
          )
        )
    ) THEN
      RAISE EXCEPTION 'Favourites are not enabled for this gallery'
        USING ERRCODE = '42501';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_client_media_asset_update ON public.media_assets;
CREATE TRIGGER trg_guard_client_media_asset_update
  BEFORE UPDATE ON public.media_assets
  FOR EACH ROW EXECUTE FUNCTION public.guard_client_media_asset_update();

-- Download audit rows must be written by trusted server functions only.
-- The signed-media Edge Function uses the Supabase service role and bypasses RLS.
DROP POLICY IF EXISTS download_logs_insert_authenticated ON public.download_logs;

-- Public contact inquiries may only enter as fresh, unlinked inquiries.
DROP POLICY IF EXISTS inquiries_public_insert ON public.inquiries;
CREATE POLICY inquiries_public_insert_safe ON public.inquiries
  FOR INSERT
  WITH CHECK (
    status = 'NEW'
    AND linked_booking_id IS NULL
    AND char_length(trim(name)) BETWEEN 2 AND 120
    AND char_length(trim(phone)) BETWEEN 7 AND 32
    AND char_length(trim(email)) BETWEEN 5 AND 254
    AND char_length(trim(event_type)) BETWEEN 2 AND 80
    AND char_length(trim(event_location)) BETWEEN 2 AND 180
    AND char_length(trim(message)) BETWEEN 10 AND 5000
  );

-- Consent ledger records submitted by authenticated people cannot be attached
-- to another person's profile or client record.
DROP POLICY IF EXISTS privacy_consents_insert_own_or_staff ON public.privacy_consents;
CREATE POLICY privacy_consents_insert_safe ON public.privacy_consents
  FOR INSERT
  WITH CHECK (
    public.is_admin_or_staff()
    OR (
      auth.uid() IS NOT NULL
      AND (user_id IS NULL OR user_id = auth.uid())
      AND (client_id IS NULL OR client_id = public.current_client_id())
    )
  );

-- Cookie snapshots may be submitted by visitors, but their user_id must not be
-- spoofed to another account and essential consent must always remain enabled.
DROP POLICY IF EXISTS cookie_preferences_public_insert ON public.cookie_preferences;
CREATE POLICY cookie_preferences_public_insert_safe ON public.cookie_preferences
  FOR INSERT
  WITH CHECK (
    necessary = TRUE
    AND char_length(visitor_token) BETWEEN 16 AND 200
    AND char_length(consent_version) BETWEEN 1 AND 40
    AND (user_id IS NULL OR user_id = auth.uid())
  );

-- Public privacy requests start in an unreviewed state; identity verification,
-- assignment and internal resolution fields are reserved for the admin queue.
DROP POLICY IF EXISTS privacy_requests_public_insert ON public.privacy_requests;
CREATE POLICY privacy_requests_public_insert_safe ON public.privacy_requests
  FOR INSERT
  WITH CHECK (
    status = 'SUBMITTED'
    AND identity_verified = FALSE
    AND assigned_to IS NULL
    AND internal_notes IS NULL
    AND resolution_reason IS NULL
    AND completed_at IS NULL
    AND (user_id IS NULL OR user_id = auth.uid())
    AND (client_id IS NULL OR client_id = public.current_client_id())
    AND char_length(trim(requester_name)) BETWEEN 2 AND 120
    AND char_length(trim(requester_email)) BETWEEN 5 AND 254
    AND char_length(trim(details)) BETWEEN 10 AND 5000
  );

-- Public grievances can be filed but cannot be self-assigned, pre-resolved or
-- forged as a complaint from a different authenticated account.
DROP POLICY IF EXISTS grievance_requests_public_insert ON public.grievance_requests;
CREATE POLICY grievance_requests_public_insert_safe ON public.grievance_requests
  FOR INSERT
  WITH CHECK (
    status = 'OPEN'
    AND assigned_to IS NULL
    AND resolution_notes IS NULL
    AND resolved_at IS NULL
    AND (user_id IS NULL OR user_id = auth.uid())
    AND char_length(trim(reference_number)) BETWEEN 4 AND 40
    AND char_length(trim(complainant_name)) BETWEEN 2 AND 120
    AND char_length(trim(complainant_email)) BETWEEN 5 AND 254
    AND char_length(trim(subject)) BETWEEN 3 AND 180
    AND char_length(trim(description)) BETWEEN 10 AND 5000
  );

-- A caller may only add activity records that identify themselves as the actor.
-- Trusted server-side Edge Functions continue to use the service role.
DROP POLICY IF EXISTS activity_logs_auth_insert ON public.activity_logs;
CREATE POLICY activity_logs_auth_insert_own ON public.activity_logs
  FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL
    AND actor_user_id = auth.uid()
    AND (actor_role IS NULL OR actor_role = public.current_user_role())
  );

COMMENT ON FUNCTION public.guard_client_media_asset_update() IS
  'Restricts CLIENT updates on media_assets to is_favourite only; staff/admin workflows remain governed by RLS.';


-- Clients can edit only their own display name and phone number from the portal.
-- The trigger preserves account ownership, contact email, access status, notes,
-- and all studio-managed invitation fields.
CREATE OR REPLACE FUNCTION public.guard_client_self_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.current_user_role() = 'CLIENT' THEN
    IF
      NEW.id IS DISTINCT FROM OLD.id OR
      NEW.user_id IS DISTINCT FROM OLD.user_id OR
      NEW.partner_name IS DISTINCT FROM OLD.partner_name OR
      NEW.email IS DISTINCT FROM OLD.email OR
      NEW.city IS DISTINCT FROM OLD.city OR
      NEW.notes IS DISTINCT FROM OLD.notes OR
      NEW.access_enabled IS DISTINCT FROM OLD.access_enabled OR
      NEW.invited_at IS DISTINCT FROM OLD.invited_at OR
      NEW.created_by IS DISTINCT FROM OLD.created_by OR
      NEW.created_at IS DISTINCT FROM OLD.created_at
    THEN
      RAISE EXCEPTION 'Clients may only update their own name and phone number'
        USING ERRCODE = '42501';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_client_self_update ON public.clients;
CREATE TRIGGER trg_guard_client_self_update
  BEFORE UPDATE ON public.clients
  FOR EACH ROW EXECUTE FUNCTION public.guard_client_self_update();

DROP POLICY IF EXISTS clients_update_own_profile ON public.clients;
CREATE POLICY clients_update_own_profile ON public.clients
  FOR UPDATE
  USING (
    user_id = auth.uid()
    AND public.current_user_role() = 'CLIENT'
    AND access_enabled = TRUE
  )
  WITH CHECK (
    user_id = auth.uid()
    AND public.current_user_role() = 'CLIENT'
    AND access_enabled = TRUE
  );

COMMENT ON FUNCTION public.guard_client_self_update() IS
  'Allows a client portal user to update only their own full_name and phone fields; all account and studio-managed fields remain protected.';
