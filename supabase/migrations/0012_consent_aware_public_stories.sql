-- ============================================================================
-- FRAMVIX STUDIO — 0012 consent-aware public wedding stories
-- Public stories are separate from private client gallery publication.
-- Only curated albums with explicit website permission can supply public media.
-- ============================================================================

ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS public_story_slug TEXT,
  ADD COLUMN IF NOT EXISTS public_story_title TEXT,
  ADD COLUMN IF NOT EXISTS public_story_subtitle TEXT,
  ADD COLUMN IF NOT EXISTS public_story_intro TEXT,
  ADD COLUMN IF NOT EXISTS public_story_closing_note TEXT,
  ADD COLUMN IF NOT EXISTS public_story_published BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS public_story_published_at TIMESTAMPTZ;

CREATE UNIQUE INDEX IF NOT EXISTS projects_public_story_slug_unique
  ON public.projects (lower(public_story_slug))
  WHERE public_story_slug IS NOT NULL;

CREATE INDEX IF NOT EXISTS projects_public_story_published_idx
  ON public.projects (public_story_published, public_story_published_at DESC)
  WHERE public_story_published = TRUE;

ALTER TABLE public.projects
  ADD CONSTRAINT projects_public_story_required_fields_check
  CHECK (
    NOT public_story_published
    OR (
      client_id IS NOT NULL
      AND public_story_slug IS NOT NULL
      AND length(trim(public_story_slug)) BETWEEN 3 AND 100
      AND public_story_title IS NOT NULL
      AND length(trim(public_story_title)) BETWEEN 3 AND 160
      AND public_story_intro IS NOT NULL
      AND length(trim(public_story_intro)) BETWEEN 20 AND 2000
    )
  );

ALTER TABLE public.media_publication_permissions
  ADD COLUMN IF NOT EXISTS minors_present BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS consent_method TEXT NOT NULL DEFAULT 'OFFLINE_RECORD',
  ADD COLUMN IF NOT EXISTS consent_confirmed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS permission_notes TEXT;

ALTER TABLE public.media_publication_permissions
  ADD CONSTRAINT media_publication_permissions_consent_method_check
  CHECK (consent_method IN ('SIGNED_FORM', 'EMAIL', 'WHATSAPP', 'WRITTEN_MESSAGE', 'OFFLINE_RECORD'));

ALTER TABLE public.media_publication_permissions
  ADD CONSTRAINT media_publication_permissions_website_consent_check
  CHECK (
    NOT website_publication
    OR (
      consent_confirmed_at IS NOT NULL
      AND (NOT minors_present OR minor_or_guardian_consent_confirmed)
    )
  );

CREATE UNIQUE INDEX IF NOT EXISTS media_publication_permissions_album_client_unique
  ON public.media_publication_permissions (album_id, client_id)
  WHERE album_id IS NOT NULL;
