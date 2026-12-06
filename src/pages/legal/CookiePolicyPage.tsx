import { SlidersHorizontal } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { SectionHeading } from '@/components/SectionHeading';
import { useConsent } from '@/contexts/ConsentContext';
import { cookieCategoryMeta, cookieRegistryEntries } from '@/data/cookieRegistry';
import { legalConfig } from '@/data/legalConfig';

export function CookiePolicyPage() {
  const { preferences, openPreferencesModal } = useConsent();

  return (
    <>
      <SEO
        title="Cookie Policy — FRAMVIX Studio"
        description="Transparent inventory of cookies and browser storage used by FRAMVIX Studio."
        path="/cookie-policy"
      />

      <section className="bg-void pb-24 pt-32 sm:pb-32 sm:pt-40">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <SectionHeading
            eyebrow={`Cookie Policy v${legalConfig.cookiePolicyVersion} · Effective ${legalConfig.cookiePolicyEffectiveDate}`}
            title="Cookie & Browser Storage Policy."
            subtitle="Every cookie and browser storage key used across FRAMVIX Studio is documented below. Optional categories are never enabled without your consent."
          />

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border border-hairline bg-charcoal/50 p-5">
            <div className="text-xs text-muted">
              <span className="uppercase tracking-editorial text-copper">Current Status: </span>
              {preferences
                ? `Saved on ${new Date(preferences.consentedAt).toLocaleString()} (Functional: ${
                    preferences.functional ? 'On' : 'Off'
                  }, Analytics: ${preferences.analytics ? 'On' : 'Off'}, Marketing: ${
                    preferences.marketing ? 'On' : 'Off'
                  })`
                : 'No preference saved yet — optional categories remain disabled.'}
            </div>
            <button
              type="button"
              onClick={openPreferencesModal}
              className="inline-flex items-center gap-2 border border-copper px-4 py-2.5 text-xs uppercase tracking-editorial text-ivory transition-colors hover:bg-copper hover:text-void"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Manage Cookie Preferences</span>
            </button>
          </div>

          {/* Categories */}
          <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {cookieCategoryMeta.map((cat) => (
              <div key={cat.key} className="border border-hairline bg-charcoal/30 p-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl font-light text-ivory">{cat.title}</h2>
                  <span className="border border-hairline px-2.5 py-1 text-[10px] uppercase tracking-editorial text-copper">
                    {cat.essential ? 'Essential' : 'Optional'}
                  </span>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-muted sm:text-sm">{cat.summary}</p>
              </div>
            ))}
          </div>

          {/* Registry Table */}
          <div className="mt-12 overflow-x-auto border border-hairline">
            <table className="w-full min-w-[680px] border-collapse text-left text-xs sm:text-sm">
              <thead className="border-b border-hairline bg-charcoal text-[11px] uppercase tracking-editorial text-copper">
                <tr>
                  <th className="px-4 py-3.5">Storage / Cookie Name</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Purpose</th>
                  <th className="px-4 py-3.5">Provider</th>
                  <th className="px-4 py-3.5">Retention</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline bg-void">
                {cookieRegistryEntries.map((entry) => (
                  <tr key={entry.name}>
                    <td className="px-4 py-4 font-mono text-xs text-ivory">{entry.name}</td>
                    <td className="px-4 py-4 text-xs text-copper">
                      {entry.category.replace('_', ' ')}
                    </td>
                    <td className="px-4 py-4 text-muted">{entry.purpose}</td>
                    <td className="px-4 py-4 text-muted">{entry.provider}</td>
                    <td className="px-4 py-4 text-muted">{entry.expiryRetention}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
