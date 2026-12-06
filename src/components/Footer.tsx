import { Link } from 'react-router-dom';
import { ArrowUpRight, Instagram, Lock, MapPin, Shield, Smartphone } from 'lucide-react';
import { siteConfig } from '@/data/siteConfig';
import { useConsent } from '@/contexts/ConsentContext';
import { triggerInstallModal } from './PwaManager';

export function Footer() {
  const currentYear = new Date().getFullYear();
  const { openPreferencesModal } = useConsent();

  return (
    <footer className="border-t border-hairline bg-void text-ivory">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link to="/" aria-label="FRAMVIX Studio Home" className="inline-block">
              <img
                src={siteConfig.assets.logoHorizontal}
                alt="FRAMVIX Studio"
                className="h-9 w-auto object-contain"
              />
            </Link>
            <p className="mt-5 font-serif text-xl font-light italic text-ivory/90">
              &ldquo;{siteConfig.secondaryTagline}&rdquo;
            </p>
            <p className="mt-3 text-sm text-muted">Photography &amp; Cinematography</p>
            <p className="mt-2 inline-flex items-center gap-2 text-xs uppercase tracking-editorial text-muted">
              <MapPin className="h-3.5 w-3.5 text-copper" strokeWidth={1.5} />
              <span>{siteConfig.locationFull}</span>
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={triggerInstallModal}
                className="inline-flex items-center gap-2 border border-hairline px-3.5 py-2 text-[11px] uppercase tracking-editorial text-ivory transition-colors hover:border-copper hover:text-copper"
              >
                <Smartphone className="h-3.5 w-3.5 text-copper" />
                <span>Install FRAMVIX App</span>
              </button>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-medium uppercase tracking-widest2 text-copper">
              Explore
            </h3>
            <ul className="mt-5 space-y-3">
              {siteConfig.navigation.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="text-sm text-muted transition-colors duration-300 hover:text-ivory"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Portals & Privacy Column */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-medium uppercase tracking-widest2 text-copper">
              Portal &amp; Privacy
            </h3>
            <ul className="mt-5 space-y-3 text-sm">
              <li>
                <Link
                  to="/portal/login"
                  className="inline-flex items-center gap-1.5 text-ivory/90 transition-colors hover:text-copper"
                >
                  <Lock className="h-3.5 w-3.5 text-copper" />
                  <span>Client Gallery Portal</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/login"
                  className="text-muted transition-colors hover:text-ivory"
                >
                  Studio Admin
                </Link>
              </li>
              <li>
                <Link
                  to="/privacy-policy"
                  className="text-muted transition-colors hover:text-ivory"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/cookie-policy"
                  className="text-muted transition-colors hover:text-ivory"
                >
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/privacy-center"
                  className="inline-flex items-center gap-1.5 text-muted transition-colors hover:text-ivory"
                >
                  <Shield className="h-3.5 w-3.5 text-copper/80" />
                  <span>Privacy Center</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/privacy-requests"
                  className="text-muted transition-colors hover:text-ivory"
                >
                  Data Principal Requests
                </Link>
              </li>
              <li>
                <Link
                  to="/grievance-redressal"
                  className="text-muted transition-colors hover:text-ivory"
                >
                  Grievance Redressal
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openPreferencesModal}
                  className="text-left text-copper transition-colors hover:text-ivory"
                >
                  Cookie Preferences
                </button>
              </li>
            </ul>
          </div>

          {/* Connect & Booking Column */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-medium uppercase tracking-widest2 text-copper">
              Inquiries &amp; Social
            </h3>
            <p className="mt-5 text-sm leading-relaxed text-muted">
              Available for intimate celebrations and grand destination weddings in Patna and across
              India.
            </p>

            <div className="mt-6 flex flex-col items-start gap-3">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 border border-copper px-5 py-3 text-xs font-medium uppercase tracking-editorial text-ivory transition-colors duration-300 hover:bg-copper hover:text-void"
              >
                <span>Tell Us About Your Event</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>

              <a
                href={siteConfig.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-hairline px-4 py-2.5 text-xs uppercase tracking-editorial text-muted transition-colors duration-300 hover:border-copper/60 hover:text-ivory"
              >
                <Instagram className="h-3.5 w-3.5 text-copper" />
                <span>{siteConfig.instagramHandle}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-hairline pt-8 text-xs text-muted sm:flex-row sm:items-center">
          <p>
            &copy; {currentYear} {siteConfig.brandName}. All rights reserved.
          </p>
          <p className="text-muted/80">
            Founded by {siteConfig.founderHandle} · Patna, Bihar
          </p>
        </div>
      </div>
    </footer>
  );
}
