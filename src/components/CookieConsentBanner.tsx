import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { useConsent } from '@/contexts/ConsentContext';
import { cookieCategoryMeta, CURRENT_COOKIE_POLICY_VERSION } from '@/data/cookieRegistry';

export function CookieConsentBanner() {
  const {
    preferences,
    bannerOpen,
    modalOpen,
    acceptAll,
    rejectOptional,
    savePreferences,
    openPreferencesModal,
    closePreferencesModal,
  } = useConsent();

  // No preselected optional categories for fresh visitors
  const [functional, setFunctional] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    if (preferences) {
      setFunctional(preferences.functional);
      setAnalytics(preferences.analytics);
      setMarketing(preferences.marketing);
    } else {
      setFunctional(false);
      setAnalytics(false);
      setMarketing(false);
    }
  }, [preferences, modalOpen]);

  return (
    <>
      {bannerOpen && (
        <aside
          aria-label="Cookie and Privacy Consent"
          className="fixed inset-x-0 bottom-0 z-50 border-t border-copper/40 bg-charcoal/95 p-5 shadow-2xl backdrop-blur-md sm:p-6"
        >
          <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest2 text-copper">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Your Privacy &amp; Cookies · v{CURRENT_COOKIE_POLICY_VERSION}</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-ivory/90 sm:text-sm">
                FRAMVIX Studio uses essential storage for consent state and secure portal
                authentication. Optional categories remain off unless you choose to enable them.{' '}
                <Link
                  to="/cookie-policy"
                  className="text-copper underline underline-offset-4 hover:text-ivory"
                >
                  Read Cookie Policy
                </Link>{' '}
                or{' '}
                <Link
                  to="/privacy-policy"
                  className="text-copper underline underline-offset-4 hover:text-ivory"
                >
                  Privacy Policy
                </Link>
                .
              </p>
            </div>

            {/* Equal-prominence Accept / Reject / Customize actions (no dark patterns) */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={rejectOptional}
                className="border border-ivory/40 bg-void px-5 py-3 text-[11px] font-medium uppercase tracking-editorial text-ivory transition-colors hover:border-copper hover:text-copper"
              >
                Reject Optional
              </button>
              <button
                type="button"
                onClick={openPreferencesModal}
                className="inline-flex items-center gap-2 border border-hairline bg-void px-5 py-3 text-[11px] font-medium uppercase tracking-editorial text-muted transition-colors hover:border-ivory/50 hover:text-ivory"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Customize Preferences</span>
              </button>
              <button
                type="button"
                onClick={acceptAll}
                className="border border-copper bg-copper px-5 py-3 text-[11px] font-medium uppercase tracking-editorial text-void transition-colors hover:bg-copper-soft"
              >
                Accept All
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Granular Preferences Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Customize Cookie Preferences"
          onClick={(e) => {
            if (e.target === e.currentTarget) closePreferencesModal();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-void/90 p-4 backdrop-blur-sm"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-hairline bg-charcoal p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-hairline pb-4">
              <div>
                <span className="text-[10px] uppercase tracking-widest2 text-copper">
                  Preference Center · Version {CURRENT_COOKIE_POLICY_VERSION}
                </span>
                <h2 className="mt-1 font-serif text-3xl font-light text-ivory">
                  Manage Cookie Preferences
                </h2>
              </div>
              <button
                type="button"
                onClick={closePreferencesModal}
                aria-label="Close preferences"
                className="inline-flex h-9 w-9 items-center justify-center border border-hairline text-ivory hover:border-copper"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              {cookieCategoryMeta.map((cat) => {
                const checked =
                  cat.key === 'STRICTLY_NECESSARY'
                    ? true
                    : cat.key === 'FUNCTIONAL'
                      ? functional
                      : cat.key === 'ANALYTICS'
                        ? analytics
                        : marketing;

                const onToggle = () => {
                  if (cat.key === 'FUNCTIONAL') setFunctional((v) => !v);
                  if (cat.key === 'ANALYTICS') setAnalytics((v) => !v);
                  if (cat.key === 'MARKETING') setMarketing((v) => !v);
                };

                return (
                  <div
                    key={cat.key}
                    className="flex items-start justify-between gap-4 border border-hairline bg-void p-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-medium text-ivory">{cat.title}</h3>
                        {cat.essential && (
                          <span className="border border-hairline px-2 py-0.5 text-[10px] uppercase tracking-editorial text-muted">
                            Always Active
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted">{cat.summary}</p>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={checked}
                      disabled={cat.essential}
                      onClick={onToggle}
                      aria-label={`Toggle ${cat.title}`}
                      className={`mt-0.5 inline-flex h-6 w-11 shrink-0 items-center border transition-colors ${
                        checked
                          ? 'border-copper bg-copper'
                          : 'border-hairline bg-charcoal'
                      } ${cat.essential ? 'cursor-not-allowed opacity-75' : 'cursor-pointer'}`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform bg-void transition-transform ${
                          checked ? 'translate-x-5' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-5">
              <button
                type="button"
                onClick={rejectOptional}
                className="border border-ivory/40 px-4 py-2.5 text-xs uppercase tracking-editorial text-ivory hover:border-copper"
              >
                Reject Optional
              </button>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => savePreferences({ functional, analytics, marketing })}
                  className="border border-copper bg-copper px-5 py-2.5 text-xs font-medium uppercase tracking-editorial text-void hover:bg-copper-soft"
                >
                  Save Preferences
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
