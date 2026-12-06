import { useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Calendar, Download, ExternalLink, Images, LayoutDashboard, LogOut, Menu, Settings, X, Sparkles,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { siteConfig } from '@/data/siteConfig';

const portalLinks = [
  { label: 'Overview', path: '/portal/dashboard', icon: LayoutDashboard },
  { label: 'My events', path: '/portal/my-events', icon: Calendar },
  { label: 'Galleries', path: '/portal/galleries', icon: Images },
  { label: 'Downloads', path: '/portal/downloads', icon: Download },
  { label: 'Account & privacy', path: '/portal/settings', icon: Settings },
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
    <div className="min-h-screen bg-[#09090c] text-[#f5f1eb]">
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#0b0b0f]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3.5 sm:px-7 lg:px-10">
          <Link to="/portal/dashboard" className="flex min-w-0 items-center gap-3">
            <img src={siteConfig.assets.logoHorizontal} alt="FRAMVIX Studio" className="h-7 w-auto object-contain" />
            <span className="hidden rounded-full border border-[#d6a36d]/20 bg-[#d6a36d]/[0.07] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#e6b987] sm:inline-flex">
              Private client space
            </span>
          </Link>

          <nav aria-label="Client portal navigation" className="hidden items-center gap-1 rounded-full border border-white/[0.07] bg-white/[0.025] p-1 lg:flex">
            {portalLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[11px] font-semibold transition-colors ${
                      isActive ? 'bg-white/[0.09] text-[#edc08d]' : 'text-white/55 hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-xs font-bold text-[#e6b987]">
              {(clientRecord?.full_name || profile?.full_name || profile?.email || 'C').slice(0, 1).toUpperCase()}
            </div>
            <div className="max-w-[160px]">
              <p className="truncate text-xs font-semibold text-white/85">{clientRecord?.full_name || profile?.full_name || 'Client'}</p>
              <p className="text-[10px] text-white/40">Your memories, together</p>
            </div>
            <button type="button" onClick={() => void handleLogout()} className="ml-1 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-white/55 transition-colors hover:border-[#d6a36d]/40 hover:text-[#e6b987]" aria-label="Sign out">
              <LogOut className="h-4 w-4" />
            </button>
          </div>

          <button type="button" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? 'Close portal menu' : 'Open portal menu'} aria-expanded={menuOpen} className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white lg:hidden">
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        {menuOpen && (
          <nav aria-label="Mobile client portal navigation" className="border-t border-white/[0.07] bg-[#0d0d12] px-4 py-4 lg:hidden">
            <div className="mx-auto flex max-w-2xl flex-col gap-1.5">
              {portalLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink key={item.path} to={item.path} onClick={() => setMenuOpen(false)} className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
                      isActive ? 'bg-[#d6a36d]/[0.1] text-[#edc08d]' : 'text-white/65 hover:bg-white/[0.04]'
                    }`
                  }>
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.05]"><Icon className="h-4 w-4" /></span>
                    {item.label}
                  </NavLink>
                );
              })}
              <div className="mt-2 flex items-center justify-between border-t border-white/[0.08] pt-4">
                <Link to="/" onClick={() => setMenuOpen(false)} className="inline-flex items-center gap-2 text-xs text-white/55"><ExternalLink className="h-3.5 w-3.5" /> Public website</Link>
                <button type="button" onClick={() => void handleLogout()} className="inline-flex items-center gap-2 text-xs text-[#e6b987]"><LogOut className="h-3.5 w-3.5" /> Sign out</button>
              </div>
            </div>
          </nav>
        )}
      </header>

      <main className="portal-content mx-auto max-w-[1440px] px-4 py-7 sm:px-7 sm:py-10 lg:px-10">
        <div className="mb-7 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.19em] text-white/35">
          <Sparkles className="h-3.5 w-3.5 text-[#d6a36d]" />
          Your private FRAMVIX experience
        </div>
        {children}
      </main>
    </div>
  );
}
