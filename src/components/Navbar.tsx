import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Instagram, LockKeyhole, Menu, Moon, Sun, X } from 'lucide-react';
import { siteConfig } from '@/data/siteConfig';

type PublicTheme = 'dark' | 'light';
const THEME_KEY = 'framvix-public-theme';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState<PublicTheme>(() => {
    if (typeof window === 'undefined') return 'dark';
    return window.localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
  });
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.fvx-public-shell');
    root?.setAttribute('data-theme', theme);
    document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#f4f0e9' : '#0b0b0d');
    window.localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const toggleTheme = () => setTheme((current) => current === 'dark' ? 'light' : 'dark');
  const ThemeButton = ({ compact = false }: { compact?: boolean }) => (
    <button
      type="button"
      onClick={toggleTheme}
      className={`fvx-theme-toggle ${compact ? 'is-compact' : ''}`}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
      title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
    >
      {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
      <span>{theme === 'dark' ? 'Light' : 'Dark'} mode</span>
    </button>
  );

  return (
    <>
      <header className="fvx-site-header">
        <div className={`fvx-site-header-inner ${scrolled ? 'is-scrolled' : ''}`}>
          <Link to="/" className="fvx-site-brand" aria-label="FRAMVIX Studio home">
            <img src={siteConfig.assets.logoHorizontal} alt="FRAMVIX Studio" />
          </Link>

          <nav aria-label="Primary navigation" className="fvx-desktop-nav">
            {siteConfig.navigation.map((item) => (
              <NavLink key={item.path} to={item.path} end={item.path === '/'}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="fvx-header-actions">
            <ThemeButton />
            <Link to="/portal/login" className="fvx-client-access"><LockKeyhole size={14} /><span>Client</span></Link>
            <Link to="/contact" className="fvx-header-book">Enquire <ArrowUpRight size={14} /></Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            className="fvx-mobile-menu-button"
          >
            <Menu size={19} />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
            className="fvx-mobile-drawer"
          >
            <div className="fvx-mobile-drawer-head">
              <Link to="/" onClick={() => setMobileOpen(false)} aria-label="FRAMVIX Studio home">
                <img src={siteConfig.assets.logoHorizontal} alt="FRAMVIX Studio" />
              </Link>
              <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close navigation menu"><X size={20} /></button>
            </div>
            <nav aria-label="Mobile menu links" className="fvx-mobile-drawer-nav">
              {siteConfig.navigation.map((item, index) => (
                <NavLink key={item.path} to={item.path} end={item.path === '/'} onClick={() => setMobileOpen(false)}>
                  <span>{item.label}</span><small>0{index + 1}</small>
                </NavLink>
              ))}
            </nav>
            <div className="fvx-mobile-drawer-foot">
              <ThemeButton compact />
              <Link to="/portal/login" onClick={() => setMobileOpen(false)} className="fvx-mobile-client"><LockKeyhole size={15} /> Client gallery</Link>
              <Link to="/contact" onClick={() => setMobileOpen(false)} className="fvx-link-button fvx-link-button-dark">Enquire about your date <ArrowUpRight size={16} /></Link>
              <a href={siteConfig.instagramUrl} target="_blank" rel="noopener noreferrer" className="fvx-mobile-instagram"><Instagram size={14} /> {siteConfig.instagramHandle}</a>
              <span className="fvx-mobile-location">{siteConfig.locationShort}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
