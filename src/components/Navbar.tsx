import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Instagram, Menu, X } from 'lucide-react';
import { siteConfig } from '@/data/siteConfig';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ease-cinematic ${
          scrolled
            ? 'border-b border-hairline/90 bg-void/90 py-3.5 backdrop-blur-md'
            : 'border-b border-transparent bg-gradient-to-b from-void/80 via-void/35 to-transparent py-5'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
          {/* Authentic Brand Mark */}
          <Link
            to="/"
            className="group relative flex items-center gap-3 focus-visible:outline-none"
            aria-label="FRAMVIX Studio Home"
          >
            <img
              src={siteConfig.assets.logoHorizontal}
              alt="FRAMVIX Studio"
              className="h-8 w-auto object-contain transition-opacity duration-300 group-hover:opacity-85 sm:h-9"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary Navigation" className="hidden items-center gap-8 lg:flex">
            {siteConfig.navigation.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `relative text-xs font-medium uppercase tracking-editorial transition-colors duration-300 ${
                    isActive ? 'text-ivory' : 'text-ivory/75 hover:text-ivory'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    <span
                      className={`absolute -bottom-1.5 left-0 h-px bg-copper transition-all duration-300 ${
                        isActive ? 'w-full' : 'w-0'
                      }`}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Desktop CTA + Mobile Menu Toggle */}
          <div className="flex items-center gap-4">
            <Link
              to="/contact"
              className="hidden items-center gap-2 border border-copper/70 px-5 py-2.5 text-[11px] font-medium uppercase tracking-editorial text-ivory transition-all duration-300 hover:border-copper hover:bg-copper hover:text-void lg:inline-flex"
            >
              <span>Book Your Date</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-drawer"
              className="inline-flex h-10 w-10 items-center justify-center border border-hairline bg-void/70 text-ivory transition-colors hover:border-copper hover:text-copper lg:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Fullscreen Editorial Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.28 }}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-void px-6 py-6 sm:px-10 lg:hidden"
          >
            <div className="flex items-center justify-between border-b border-hairline pb-5">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                aria-label="FRAMVIX Studio Home"
              >
                <img
                  src={siteConfig.assets.logoHorizontal}
                  alt="FRAMVIX Studio"
                  className="h-8 w-auto object-contain"
                />
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-10 w-10 items-center justify-center border border-hairline text-ivory transition-colors hover:border-copper hover:text-copper"
              >
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>

            <nav aria-label="Mobile Menu Links" className="my-auto flex flex-col gap-3 py-8">
              {siteConfig.navigation.map((item, idx) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `group flex items-baseline justify-between border-b border-hairline/50 py-3 transition-colors ${
                      isActive ? 'text-copper' : 'text-ivory hover:text-copper'
                    }`
                  }
                >
                  <span className="font-serif text-3xl font-light tracking-tight sm:text-4xl">
                    {item.label}
                  </span>
                  <span className="text-[11px] uppercase tracking-editorial text-muted">
                    0{idx + 1}
                  </span>
                </NavLink>
              ))}
            </nav>

            <div className="flex flex-col gap-4 border-t border-hairline pt-6">
              <Link
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className="inline-flex w-full items-center justify-center gap-2 border border-copper bg-copper px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-void transition-opacity hover:opacity-90"
              >
                <span>Let&apos;s Talk — Book Your Date</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>

              <div className="flex items-center justify-between text-xs text-muted">
                <span>{siteConfig.locationShort}</span>
                <a
                  href={siteConfig.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-ivory transition-colors hover:text-copper"
                >
                  <Instagram className="h-3.5 w-3.5" />
                  <span>{siteConfig.instagramHandle}</span>
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
