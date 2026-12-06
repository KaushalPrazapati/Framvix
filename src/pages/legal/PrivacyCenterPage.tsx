import { Link } from 'react-router-dom';
import { ArrowUpRight, FileText, Lock, Shield, SlidersHorizontal, UserCheck } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { SectionHeading } from '@/components/SectionHeading';
import { useConsent } from '@/contexts/ConsentContext';
import { useAuth } from '@/contexts/AuthContext';

export function PrivacyCenterPage() {
  const { preferences, openPreferencesModal, rejectOptional } = useConsent();
  const { user, role } = useAuth();

  return (
    <>
      <SEO
        title="Privacy Center — FRAMVIX Studio"
        description="Manage cookie preferences, consent withdrawal, publication permissions, data principal requests, and privacy grievances."
        path="/privacy-center"
      />

      <section className="bg-void pb-24 pt-32 sm:pb-32 sm:pt-40">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-12">
          <SectionHeading
            eyebrow="Data Governance & Transparency"
            title="Privacy Preferences Center."
            subtitle="Control your optional consent settings, review how FRAMVIX Studio separates private delivery from public showcases, or exercise your Data Principal rights."
          />

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Cookie & Tracking Controls */}
            <div className="flex flex-col justify-between border border-hairline bg-charcoal/50 p-7">
              <div>
                <div className="flex items-center gap-2 text-xs uppercase tracking-editorial text-copper">
                  <SlidersHorizontal className="h-4 w-4" />
                  <span>Cookie &amp; Browser Storage</span>
                </div>
                <h2 className="mt-3 font-serif text-2xl font-light text-ivory">
                  Consent Preferences
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Strictly necessary storage keeps authentication and your saved privacy decisions
                  working. Optional categories (Functional, Analytics, Marketing) can be toggled or
                  withdrawn at any time.
                </p>
                <div className="mt-4 border border-hairline bg-void p-4 text-xs text-muted">
                  <p>
                    Functional:{' '}
                    <strong className="text-ivory">
                      {preferences?.functional ? 'Granted' : 'Off'}
                    </strong>{' '}
                    &middot; Analytics:{' '}
                    <strong className="text-ivory">
                      {preferences?.analytics ? 'Granted' : 'Off'}
                    </strong>{' '}
                    &middot; Marketing:{' '}
                    <strong className="text-ivory">
                      {preferences?.marketing ? 'Granted' : 'Off'}
                    </strong>
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={openPreferencesModal}
                  className="border border-copper bg-copper px-5 py-2.5 text-xs font-medium uppercase tracking-editorial text-void hover:bg-copper-soft"
                >
                  Customize Preferences
                </button>
                <button
                  type="button"
                  onClick={rejectOptional}
                  className="border border-hairline px-5 py-2.5 text-xs uppercase tracking-editorial text-ivory hover:border-copper"
                >
                  Withdraw Optional Consent
                </button>
              </div>
            </div>

            {/* Separate Publication Permission */}
            <div className="flex flex-col justify-between border border-hairline bg-charcoal/50 p-7">
              <div>
                <div className="flex items-center gap-2 text-xs uppercase tracking-editorial text-copper">
                  <UserCheck className="h-4 w-4" />
                  <span>Photography &amp; Film Rights</span>
                </div>
                <h2 className="mt-3 font-serif text-2xl font-light text-ivory">
                  Portfolio Publication Consent
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Private gallery delivery is completely separate from public portfolio, Instagram,
                  or promotional permissions. Clients can inspect and change publication permissions
                  from their account settings at any time.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to={user && role === 'CLIENT' ? '/portal/settings' : '/portal/login'}
                  className="inline-flex items-center gap-2 border border-copper px-5 py-2.5 text-xs uppercase tracking-editorial text-ivory hover:bg-copper hover:text-void"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>
                    {user && role === 'CLIENT'
                      ? 'Open My Portal Privacy Settings'
                      : 'Sign In to Manage Publication Consent'}
                  </span>
                </Link>
              </div>
            </div>

            {/* Data Principal Rights */}
            <div className="flex flex-col justify-between border border-hairline bg-charcoal/50 p-7">
              <div>
                <div className="flex items-center gap-2 text-xs uppercase tracking-editorial text-copper">
                  <Shield className="h-4 w-4" />
                  <span>DPDP Act Rights</span>
                </div>
                <h2 className="mt-3 font-serif text-2xl font-light text-ivory">
                  Access, Correction &amp; Erasure
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Submit a formal request to access information about personal data we process,
                  correct inaccurate details, withdraw consent, nominate a representative, or request
                  erasure (subject to statutory retention requirements).
                </p>
              </div>

              <div className="mt-6">
                <Link
                  to="/privacy-requests"
                  className="inline-flex items-center gap-2 border border-hairline px-5 py-2.5 text-xs uppercase tracking-editorial text-ivory hover:border-copper hover:text-copper"
                >
                  <span>Submit or Track a Request</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Grievance Redressal */}
            <div className="flex flex-col justify-between border border-hairline bg-charcoal/50 p-7">
              <div>
                <div className="flex items-center gap-2 text-xs uppercase tracking-editorial text-copper">
                  <FileText className="h-4 w-4" />
                  <span>Redressal &amp; Policies</span>
                </div>
                <h2 className="mt-3 font-serif text-2xl font-light text-ivory">
                  Grievance Redressal &amp; Legal Docs
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Raise a privacy complaint, track an existing grievance reference number, or review
                  our full Privacy Policy and Cookie Registry.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/grievance-redressal"
                  className="inline-flex items-center gap-2 border border-hairline px-5 py-2.5 text-xs uppercase tracking-editorial text-ivory hover:border-copper hover:text-copper"
                >
                  <span>Grievance Portal</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/privacy-policy"
                  className="border border-hairline px-5 py-2.5 text-xs uppercase tracking-editorial text-muted hover:text-ivory"
                >
                  Privacy Policy
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
