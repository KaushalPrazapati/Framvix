export type CookieCategoryKey =
  | 'STRICTLY_NECESSARY'
  | 'FUNCTIONAL'
  | 'ANALYTICS'
  | 'MARKETING';

export interface CookieRegistryEntry {
  name: string;
  category: CookieCategoryKey;
  purpose: string;
  provider: string;
  expiryRetention: string;
  isEssential: boolean;
  isOptional: boolean;
}

export const COOKIE_CONSENT_STORAGE_KEY = 'framvix_cookie_consent_v1';
export const CURRENT_COOKIE_POLICY_VERSION = '2026.1';

/**
 * Centralized registry of actual cookies & browser storage mechanisms used by FRAMVIX Studio.
 * No third-party ad trackers or analytics scripts are loaded unless explicitly consented.
 */
export const cookieRegistryEntries: CookieRegistryEntry[] = [
  {
    name: 'sb-<project-ref>-auth-token',
    category: 'STRICTLY_NECESSARY',
    purpose:
      'Essential Supabase authentication session token used exclusively when signing into the Client Portal or Admin Dashboard.',
    provider: 'Supabase Auth (First-party browser storage)',
    expiryRetention: 'Session & refresh token lifecycle (cleared on logout)',
    isEssential: true,
    isOptional: false,
  },
  {
    name: COOKIE_CONSENT_STORAGE_KEY,
    category: 'STRICTLY_NECESSARY',
    purpose:
      'Stores your cookie consent selections, policy version, and timestamp so your preferences are respected on future visits.',
    provider: 'FRAMVIX Studio (localStorage)',
    expiryRetention: '12 months or until policy version updates',
    isEssential: true,
    isOptional: false,
  },
  {
    name: 'framvix_pwa_prompt_dismissed',
    category: 'FUNCTIONAL',
    purpose:
      'Remembers if you dismissed the Progressive Web App installation prompt so it does not reappear intrusively.',
    provider: 'FRAMVIX Studio (localStorage)',
    expiryRetention: '30 days',
    isEssential: false,
    isOptional: true,
  },
  {
    name: 'framvix_portal_ui_prefs',
    category: 'FUNCTIONAL',
    purpose:
      'Stores optional UI layout preferences inside the Client Portal or Admin workspace.',
    provider: 'FRAMVIX Studio (localStorage)',
    expiryRetention: '90 days',
    isEssential: false,
    isOptional: true,
  },
];

export const cookieCategoryMeta: Array<{
  key: CookieCategoryKey;
  title: string;
  summary: string;
  essential: boolean;
}> = [
  {
    key: 'STRICTLY_NECESSARY',
    title: 'Strictly Necessary',
    summary:
      'Required for core site security, consent persistence, and authenticated Client Portal or Admin sessions. Cannot be disabled.',
    essential: true,
  },
  {
    key: 'FUNCTIONAL',
    title: 'Functional',
    summary:
      'Remembers helpful interface choices such as dismissing the app installation prompt or workspace layout preferences.',
    essential: false,
  },
  {
    key: 'ANALYTICS',
    title: 'Analytics',
    summary:
      'Optional aggregated performance or visitor insights. FRAMVIX loads zero analytics scripts unless you explicitly enable this category.',
    essential: false,
  },
  {
    key: 'MARKETING',
    title: 'Marketing',
    summary:
      'Optional promotional or ad-measurement pixels. Currently unused on FRAMVIX Studio and never enabled without explicit consent.',
    essential: false,
  },
];
