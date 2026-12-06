-- ============================================================================
-- FRAMVIX STUDIO — 0011 future-proof client favourite-only media updates
--
-- The existing trigger already limits CLIENT updates to is_favourite. This
-- changes the column allow-list to a JSON comparison so any future media_assets
-- columns are protected automatically unless explicitly added to the allow-list.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.guard_client_media_asset_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  IF public.current_user_role() = 'CLIENT' THEN
    IF
      (to_jsonb(NEW) - 'is_favourite' - 'updated_at')
      IS DISTINCT FROM
      (to_jsonb(OLD) - 'is_favourite' - 'updated_at')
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

REVOKE ALL ON FUNCTION public.guard_client_media_asset_update() FROM PUBLIC, anon, authenticated;
