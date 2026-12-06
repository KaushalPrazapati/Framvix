import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  COOKIE_CONSENT_STORAGE_KEY,
  CURRENT_COOKIE_POLICY_VERSION,
} from '@/data/cookieRegistry';
import { supabase } from '@/lib/supabase';

export interface CookieConsentPreferences {
  necessary: true;
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
  version: string;
  consentedAt: string;
  visitorToken: string;
}

interface ConsentContextValue {
  preferences: CookieConsentPreferences | null;
  hasValidConsent: boolean;
  bannerOpen: boolean;
  modalOpen: boolean;
  acceptAll: () => void;
  rejectOptional: () => void;
  savePreferences: (prefs: { functional: boolean; analytics: boolean; marketing: boolean }) => void;
  openPreferencesModal: () => void;
  closePreferencesModal: () => void;
}

const ConsentContext = createContext<ConsentContextValue | undefined>(undefined);

function getOrCreateVisitorToken(existing?: string): string {
  if (existing) return existing;
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `fv-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function readStoredConsent(): CookieConsentPreferences | null {
  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CookieConsentPreferences;
    if (!parsed || parsed.version !== CURRENT_COOKIE_POLICY_VERSION) {
      return null;
    }
    return {
      necessary: true,
      functional: Boolean(parsed.functional),
      analytics: Boolean(parsed.analytics),
      marketing: Boolean(parsed.marketing),
      version: parsed.version,
      consentedAt: parsed.consentedAt,
      visitorToken: getOrCreateVisitorToken(parsed.visitorToken),
    };
  } catch {
    return null;
  }
}

export function ConsentProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<CookieConsentPreferences | null>(() =>
    typeof window !== 'undefined' ? readStoredConsent() : null
  );
  const [modalOpen, setModalOpen] = useState(false);

  const persistConsent = useCallback(
    async (next: { functional: boolean; analytics: boolean; marketing: boolean }) => {
      const record: CookieConsentPreferences = {
        necessary: true,
        functional: next.functional,
        analytics: next.analytics,
        marketing: next.marketing,
        version: CURRENT_COOKIE_POLICY_VERSION,
        consentedAt: new Date().toISOString(),
        visitorToken: getOrCreateVisitorToken(preferences?.visitorToken),
      };

      try {
        window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(record));
      } catch {
        // Ignore storage quota issues
      }

      setPreferences(record);
      setModalOpen(false);

      if (supabase) {
        const { data: authData } = await supabase.auth.getUser();
        await supabase.from('cookie_preferences').insert({
          visitor_token: record.visitorToken,
          user_id: authData.user?.id ?? null,
          necessary: true,
          functional: record.functional,
          analytics: record.analytics,
          marketing: record.marketing,
          consent_version: record.version,
          consented_at: record.consentedAt,
        });
      }
    },
    [preferences?.visitorToken]
  );

  useEffect(() => {
    const stored = readStoredConsent();
    setPreferences(stored);
  }, []);

  const acceptAll = useCallback(() => {
    void persistConsent({ functional: true, analytics: true, marketing: true });
  }, [persistConsent]);

  const rejectOptional = useCallback(() => {
    void persistConsent({ functional: false, analytics: false, marketing: false });
  }, [persistConsent]);

  const savePreferences = useCallback(
    (prefs: { functional: boolean; analytics: boolean; marketing: boolean }) => {
      void persistConsent(prefs);
    },
    [persistConsent]
  );

  const value = useMemo<ConsentContextValue>(
    () => ({
      preferences,
      hasValidConsent: preferences !== null,
      bannerOpen: preferences === null && !modalOpen,
      modalOpen,
      acceptAll,
      rejectOptional,
      savePreferences,
      openPreferencesModal: () => setModalOpen(true),
      closePreferencesModal: () => setModalOpen(false),
    }),
    [preferences, modalOpen, acceptAll, rejectOptional, savePreferences]
  );

  return <ConsentContext.Provider value={value}>{children}</ConsentContext.Provider>;
}

export function useConsent(): ConsentContextValue {
  const ctx = useContext(ConsentContext);
  if (!ctx) throw new Error('useConsent must be used inside ConsentProvider');
  return ctx;
}
