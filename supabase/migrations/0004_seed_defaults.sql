-- ============================================================================
-- FRAMVIX STUDIO — 0004 Default Cookie Registry, Versions & Settings Seed
-- ============================================================================

INSERT INTO public.consent_versions (document_type, version, effective_date, summary, is_active)
VALUES
  ('PRIVACY_POLICY', '2026.1', '2026-12-07', 'Initial DPDP Act 2023 & Rules 2025 readiness privacy notice.', TRUE),
  ('COOKIE_POLICY', '2026.1', '2026-12-07', 'Centralized cookie and local storage inventory.', TRUE),
  ('PUBLICATION_CONSENT', '2026.1', '2026-12-07', 'Separate optional client publication & guest awareness consent.', TRUE)
ON CONFLICT (document_type, version) DO NOTHING;

INSERT INTO public.cookie_registry (name, category, purpose, provider, expiry_retention, is_essential, is_optional)
VALUES
  (
    'sb-<project-ref>-auth-token',
    'STRICTLY_NECESSARY',
    'Maintains authenticated Supabase session for Admin, Staff, and Client Portal access.',
    'Supabase Auth (First-party storage)',
    'Session / Refresh Token Lifecycle',
    TRUE,
    FALSE
  ),
  (
    'framvix_cookie_consent_v1',
    'STRICTLY_NECESSARY',
    'Stores your cookie consent choices, timestamp, and policy version so we respect your decision across visits.',
    'FRAMVIX Studio (localStorage)',
    '12 Months or until policy version updates',
    TRUE,
    FALSE
  ),
  (
    'framvix_pwa_prompt_dismissed',
    'FUNCTIONAL',
    'Remembers if you dismissed the PWA installation banner so you are not prompted repeatedly.',
    'FRAMVIX Studio (localStorage)',
    '30 Days',
    FALSE,
    TRUE
  ),
  (
    'framvix_portal_ui_prefs',
    'FUNCTIONAL',
    'Remembers optional gallery layout or filter preferences inside your portal session.',
    'FRAMVIX Studio (localStorage)',
    '90 Days',
    FALSE,
    TRUE
  )
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.site_settings (key, category, value_json, is_public)
VALUES
  (
    'studio_profile',
    'BRAND',
    '{"brandName":"FRAMVIX Studio","instagram":"@framvix_studio","founder":"@hackerkd","city":"Patna, Bihar, India","availability":"Patna and across India"}'::jsonb,
    TRUE
  ),
  (
    'contact_config',
    'CONTACT',
    '{"whatsappNumber":"","email":"","phoneDisplay":"","grievanceContactName":"[To be designated by studio owner]","grievanceEmail":"[Configure grievance email]","legalBusinessName":"FRAMVIX Studio","legalAddress":"[Configure registered business address, Patna, Bihar, India]"}'::jsonb,
    TRUE
  ),
  (
    'gallery_defaults',
    'GALLERIES',
    '{"defaultAllowIndividualDownload":true,"defaultAllowAlbumDownload":true,"defaultAllowOriginalDownload":false,"defaultAllowFavourites":true,"signedUrlTtlSeconds":300,"maxUploadMb":150}'::jsonb,
    FALSE
  ),
  (
    'retention_policy',
    'PRIVACY',
    '{"inquiryRetentionMonths":24,"activeClientRetentionNote":"Retained while client account or gallery delivery remains active","downloadLogRetentionMonths":36,"statutoryTaxRetentionYears":8}'::jsonb,
    FALSE
  )
ON CONFLICT (key) DO NOTHING;
