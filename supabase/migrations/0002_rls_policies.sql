-- ============================================================================
-- FRAMVIX STUDIO — 0002 Row Level Security (RLS) Policies & Helper Functions
-- Enforces strict ADMIN / STAFF / CLIENT isolation on the backend
-- ============================================================================

CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT ur.role
  FROM public.user_roles ur
  JOIN public.profiles p ON p.id = ur.user_id
  WHERE ur.user_id = auth.uid()
    AND p.account_status = 'ACTIVE'
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.current_user_role() = 'ADMIN';
$$;

CREATE OR REPLACE FUNCTION public.is_admin_or_staff()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.current_user_role() IN ('ADMIN', 'STAFF');
$$;

CREATE OR REPLACE FUNCTION public.current_client_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT c.id
  FROM public.clients c
  JOIN public.profiles p ON p.id = c.user_id
  WHERE c.user_id = auth.uid()
    AND c.access_enabled = TRUE
    AND p.account_status = 'ACTIVE'
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.client_can_access_album(target_album_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.albums a
    JOIN public.projects pr ON pr.id = a.project_id
    WHERE a.id = target_album_id
      AND a.is_published = TRUE
      AND (a.expires_at IS NULL OR a.expires_at > NOW())
      AND (
        EXISTS (
          SELECT 1
          FROM public.gallery_permissions gp
          WHERE gp.album_id = a.id
            AND gp.client_id = public.current_client_id()
            AND gp.can_view = TRUE
            AND (gp.expires_at IS NULL OR gp.expires_at > NOW())
        )
        OR pr.client_id = public.current_client_id()
      )
  );
$$;

-- Enable RLS across all 22 tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.download_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consent_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.privacy_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cookie_registry ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cookie_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.privacy_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grievance_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.privacy_incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_publication_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- 1. profiles
CREATE POLICY profiles_select_own_or_staff ON public.profiles
  FOR SELECT USING (id = auth.uid() OR public.is_admin_or_staff());
CREATE POLICY profiles_update_own ON public.profiles
  FOR UPDATE USING (id = auth.uid() OR public.is_admin())
  WITH CHECK (id = auth.uid() OR public.is_admin());

-- 2. user_roles (Only ADMIN manages roles; users may read their own role)
CREATE POLICY user_roles_select_own_or_admin ON public.user_roles
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin_or_staff());
CREATE POLICY user_roles_admin_manage ON public.user_roles
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 3. clients
CREATE POLICY clients_select_own_or_staff ON public.clients
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin_or_staff());
CREATE POLICY clients_staff_manage ON public.clients
  FOR ALL USING (public.is_admin_or_staff()) WITH CHECK (public.is_admin_or_staff());

-- 4. bookings
CREATE POLICY bookings_select_own_or_staff ON public.bookings
  FOR SELECT USING (client_id = public.current_client_id() OR public.is_admin_or_staff());
CREATE POLICY bookings_staff_manage ON public.bookings
  FOR ALL USING (public.is_admin_or_staff()) WITH CHECK (public.is_admin_or_staff());

-- 5. booking_events
CREATE POLICY booking_events_select_own_or_staff ON public.booking_events
  FOR SELECT USING (
    public.is_admin_or_staff()
    OR EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_events.booking_id AND b.client_id = public.current_client_id()
    )
  );
CREATE POLICY booking_events_staff_manage ON public.booking_events
  FOR ALL USING (public.is_admin_or_staff()) WITH CHECK (public.is_admin_or_staff());

-- 6. projects
CREATE POLICY projects_select_own_or_staff ON public.projects
  FOR SELECT USING (client_id = public.current_client_id() OR public.is_admin_or_staff());
CREATE POLICY projects_staff_manage ON public.projects
  FOR ALL USING (public.is_admin_or_staff()) WITH CHECK (public.is_admin_or_staff());

-- 7. albums
CREATE POLICY albums_select_authorized ON public.albums
  FOR SELECT USING (
    public.is_admin_or_staff() OR public.client_can_access_album(id)
  );
CREATE POLICY albums_staff_manage ON public.albums
  FOR ALL USING (public.is_admin_or_staff()) WITH CHECK (public.is_admin_or_staff());

-- 8. media_assets
CREATE POLICY media_assets_select_authorized ON public.media_assets
  FOR SELECT USING (
    public.is_admin_or_staff() OR public.client_can_access_album(album_id)
  );
CREATE POLICY media_assets_staff_manage ON public.media_assets
  FOR ALL USING (public.is_admin_or_staff()) WITH CHECK (public.is_admin_or_staff());
CREATE POLICY media_assets_client_favourite ON public.media_assets
  FOR UPDATE USING (public.client_can_access_album(album_id))
  WITH CHECK (public.client_can_access_album(album_id));

-- 9. gallery_permissions
CREATE POLICY gallery_permissions_select_own_or_staff ON public.gallery_permissions
  FOR SELECT USING (client_id = public.current_client_id() OR public.is_admin_or_staff());
CREATE POLICY gallery_permissions_staff_manage ON public.gallery_permissions
  FOR ALL USING (public.is_admin_or_staff()) WITH CHECK (public.is_admin_or_staff());

-- 10. download_logs
CREATE POLICY download_logs_select_own_or_staff ON public.download_logs
  FOR SELECT USING (client_id = public.current_client_id() OR public.is_admin_or_staff());
CREATE POLICY download_logs_insert_authenticated ON public.download_logs
  FOR INSERT WITH CHECK (
    public.is_admin_or_staff() OR (user_id = auth.uid() AND client_id = public.current_client_id())
  );

-- 11. inquiries (Public can INSERT only; only STAFF/ADMIN can read/manage)
CREATE POLICY inquiries_public_insert ON public.inquiries
  FOR INSERT WITH CHECK (TRUE);
CREATE POLICY inquiries_staff_manage ON public.inquiries
  FOR ALL USING (public.is_admin_or_staff()) WITH CHECK (public.is_admin_or_staff());

-- 12. consent_versions
CREATE POLICY consent_versions_public_read ON public.consent_versions
  FOR SELECT USING (TRUE);
CREATE POLICY consent_versions_admin_manage ON public.consent_versions
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 13. privacy_consents
CREATE POLICY privacy_consents_select_own_or_staff ON public.privacy_consents
  FOR SELECT USING (
    user_id = auth.uid() OR client_id = public.current_client_id() OR public.is_admin_or_staff()
  );
CREATE POLICY privacy_consents_insert_own_or_staff ON public.privacy_consents
  FOR INSERT WITH CHECK (
    user_id = auth.uid() OR client_id = public.current_client_id() OR public.is_admin_or_staff()
  );
CREATE POLICY privacy_consents_staff_update ON public.privacy_consents
  FOR UPDATE USING (user_id = auth.uid() OR public.is_admin_or_staff())
  WITH CHECK (user_id = auth.uid() OR public.is_admin_or_staff());

-- 14. cookie_registry
CREATE POLICY cookie_registry_public_read ON public.cookie_registry
  FOR SELECT USING (is_active = TRUE OR public.is_admin_or_staff());
CREATE POLICY cookie_registry_admin_manage ON public.cookie_registry
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 15. cookie_preferences (Anonymous visitors may record preference; only admin reads aggregate)
CREATE POLICY cookie_preferences_public_insert ON public.cookie_preferences
  FOR INSERT WITH CHECK (TRUE);
CREATE POLICY cookie_preferences_select_own_or_admin ON public.cookie_preferences
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin_or_staff());

-- 16. privacy_requests (Public/clients can submit; only own user or staff can read)
CREATE POLICY privacy_requests_public_insert ON public.privacy_requests
  FOR INSERT WITH CHECK (TRUE);
CREATE POLICY privacy_requests_select_own_or_staff ON public.privacy_requests
  FOR SELECT USING (
    user_id = auth.uid() OR client_id = public.current_client_id() OR public.is_admin_or_staff()
  );
CREATE POLICY privacy_requests_staff_update ON public.privacy_requests
  FOR UPDATE USING (public.is_admin_or_staff()) WITH CHECK (public.is_admin_or_staff());

-- 17. grievance_requests
CREATE POLICY grievance_requests_public_insert ON public.grievance_requests
  FOR INSERT WITH CHECK (TRUE);
CREATE POLICY grievance_requests_select_own_or_staff ON public.grievance_requests
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin_or_staff());
CREATE POLICY grievance_requests_staff_update ON public.grievance_requests
  FOR UPDATE USING (public.is_admin_or_staff()) WITH CHECK (public.is_admin_or_staff());

-- 18. privacy_incidents (ADMIN only for incident & breach governance)
CREATE POLICY privacy_incidents_admin_only ON public.privacy_incidents
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 19. media_publication_permissions
CREATE POLICY pub_permissions_select_own_or_staff ON public.media_publication_permissions
  FOR SELECT USING (client_id = public.current_client_id() OR public.is_admin_or_staff());
CREATE POLICY pub_permissions_manage_own_or_staff ON public.media_publication_permissions
  FOR ALL USING (client_id = public.current_client_id() OR public.is_admin_or_staff())
  WITH CHECK (client_id = public.current_client_id() OR public.is_admin_or_staff());

-- 20. notification_preferences
CREATE POLICY notif_prefs_own_or_staff ON public.notification_preferences
  FOR ALL USING (user_id = auth.uid() OR public.is_admin_or_staff())
  WITH CHECK (user_id = auth.uid() OR public.is_admin_or_staff());

-- 21. activity_logs
CREATE POLICY activity_logs_staff_read ON public.activity_logs
  FOR SELECT USING (public.is_admin_or_staff());
CREATE POLICY activity_logs_auth_insert ON public.activity_logs
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- 22. site_settings (Public reads only is_public = true; ADMIN manages all; STAFF reads all)
CREATE POLICY site_settings_read ON public.site_settings
  FOR SELECT USING (is_public = TRUE OR public.is_admin_or_staff());
CREATE POLICY site_settings_admin_manage ON public.site_settings
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Helper RPC for public status lookup by exact reference number (no table scan exposure)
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
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 'PRIVACY_REQUEST'::TEXT, pr.reference_number, pr.status, pr.created_at, pr.updated_at
  FROM public.privacy_requests pr
  WHERE pr.reference_number = TRIM(ref_code)
  UNION ALL
  SELECT 'GRIEVANCE'::TEXT, gr.reference_number, gr.status, gr.created_at, gr.updated_at
  FROM public.grievance_requests gr
  WHERE gr.reference_number = TRIM(ref_code)
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.lookup_privacy_reference(TEXT) TO anon, authenticated;
