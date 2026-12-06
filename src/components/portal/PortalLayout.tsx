import { useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Download,
  ExternalLink,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  X,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { siteConfig } from '@/data/siteConfig';

const portalLinks = [
  { label: 'Dashboard', path: '/portal/dashboard', icon: LayoutDashboard },
  { label: 'My Events', path: '/portal/my-events', icon: Calendar },
  { label: 'Galleries', path: '/portal/galleries', icon: Images },
  { label: 'Downloads', path: '/portal/downloads', icon: Download },
  { label: 'Settings', path: '/portal/settings', icon: Settings },
];

export function PortalLayout({ children }: { children: ReactNode }) {
  const { profile, clientRecord, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/portal/login');
  };

  return (
    <div className="min-h-screen bg-void text-ivory">
      <header className="sticky top-0 z-30 border-b border-hairline bg-void/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-8">
          <div className="flex items-center gap-4">
            <Link to="/portal/dashboard" className="flex items-center gap-3">
              <img
                src={siteConfig.assets.logoHorizontal}
                alt="FRAMVIX Studio"
                className="h-7 w-auto object-contain"
              />
              <span className="hidden border-l border-hairline pl-3 text-[10px] uppercase tracking-widest2 text-copper sm:inline">
                Client Portal
              </span>
            </Link>
          </div>

          <nav aria-label="Client Portal Navigation" className="hidden items-center gap-6 lg:flex">
            {portalLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 text-xs uppercase tracking-editorial transition-colors ${
                      isActive ? 'text-copper' : 'text-muted hover:text-ivory'
                    }`
                  }
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-muted md:inline">
              {clientRecord?.full_name || profile?.full_name || profile?.email}
            </span>
            <Link
              to="/"
              className="hidden items-center gap-1 border border-hairline px-3 py-2 text-[10px] uppercase tracking-editorial text-muted hover:border-copper hover:text-ivory sm:inline-flex"
            >
              <span>Public Site</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="hidden items-center gap-1.5 border border-hairline px-3 py-2 text-[10px] uppercase tracking-editorial text-ivory hover:border-copper hover:text-copper lg:inline-flex"
            >
              <LogOut className="h-3 w-3" />
              <span>Sign Out</span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle portal menu"
              className="inline-flex h-9 w-9 items-center justify-center border border-hairline text-ivory lg:hidden"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="border-t border-hairline bg-charcoal px-4 py-4 lg:hidden">
            <div className="flex flex-col gap-2">
              {portalLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 border px-4 py-3 text-xs uppercase tracking-editorial ${
                        isActive
                          ? 'border-copper bg-void text-copper'
                          : 'border-hairline text-ivory'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="mt-2 flex items-center justify-center gap-2 border border-copper px-4 py-3 text-xs uppercase tracking-editorial text-copper"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </nav>
        )}
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12">{children}</main>
    </div>
  );
}
