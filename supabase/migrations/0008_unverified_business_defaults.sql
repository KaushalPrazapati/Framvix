-- ============================================================================
-- FRAMVIX STUDIO — 0008 remove unverified business/legal defaults
-- No legal entity, registered address, grievance contact or statutory tax
-- retention period is inferred. The studio owner must configure actual values.
-- ============================================================================

UPDATE public.site_settings
SET value_json = value_json || jsonb_build_object(
  'grievanceContactName', '',
  'grievanceEmail', '',
  'legalBusinessName', '',
  'legalAddress', ''
)
WHERE key = 'contact_config';

UPDATE public.site_settings
SET value_json = jsonb_set(value_json, '{statutoryTaxRetentionYears}', 'null'::jsonb, TRUE)
WHERE key = 'retention_policy';
