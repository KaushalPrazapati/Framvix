import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  AlertTriangle, CalendarDays, ClipboardCheck, ExternalLink, FileCheck2, FolderKanban,
  Images, LayoutDashboard, LogOut, Menu, PackageCheck, Settings, ShieldAlert, UploadCloud,
  Users, X, Sparkles,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { siteConfig } from '@/data/siteConfig';

const adminNav = [
  { label: 'Overview', path: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Bookings', path: '/admin/bookings', icon: ClipboardCheck },
  { label: 'Calendar', path: '/admin/calendar', icon: CalendarDays },
  { label: 'Clients', path: '/admin/clients', icon: Users },
  { label: 'Projects', path: '/admin/projects', icon: FolderKanban },
  { label: 'Galleries', path: '/admin/galleries', icon: Images },
  { label: 'Media studio', path: '/admin/media', icon: UploadCloud },
  { label: 'Deliveries', path: '/admin/deliveries', icon: PackageCheck },
];

const privacyNav = [
  { label: 'Privacy incidents', path: '/admin/privacy', icon: AlertTriangle },
  { label: 'Consent ledger', path: '/admin/consents', icon: FileCheck2 },
  { label: 'Data requests', path: '/admin/data-requests', icon: ShieldAlert },
  { label: 'Settings', path: '/admin/settings', icon: Settings },
];

export function AdminLayout({ children }: { children: ReactNode }) {
  const { profile, role, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/admin/login');
  };

  useEffect(() => {
    if (!sidebarOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [sidebarOpen]);

  const renderLinks = (items: typeof adminNav) => items.map((item) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.path}
        to={item.path}
        onClick={() => setSidebarOpen(false)}
        className={({ isActive }) =>
          `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all ${
            isActive
              ? 'bg-gradient-to-r from-[#d6a36d]/[0.16] to-[#d6a36d]/[0.045] text-[#f2c89d] ring-1 ring-inset ring-[#d6a36d]/20'
              : 'text-white/55 hover:bg-white/[0.045] hover:text-white/90'
          }`
        }
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.045] text-current transition-colors group-hover:bg-white/[0.07]">
          <Icon className="h-4 w-4" strokeWidth={1.7} />
        </span>
        <span>{item.label}</span>
      </NavLink>
    );
  });

  const sidebar = (
    <div className="flex h-full flex-col px-4 py-5">
      <div className="flex items-center justify-between border-b border-white/[0.08] px-2 pb-5">
        <Link to="/admin/dashboard" className="min-w-0">
          <img src={siteConfig.assets.logoHorizontal} alt="FRAMVIX Studio" className="h-7 w-auto object-contain" />
          <span className="mt-2 block text-[10px] font-semibold uppercase tracking-[0.19em] text-[#d6a36d]">
            Studio workspace · {role ?? 'Member'}
          </span>
        </Link>
        <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#d6a36d]/20 bg-[#d6a36d]/[0.08] text-[#e6b987]">
          <Sparkles className="h-4 w-4" />
        </span>
      </div>

      <div className="mt-6">
        <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/30">Studio</p>
        <nav aria-label="Studio navigation" className="space-y-1">{renderLinks(adminNav)}</nav>
      </div>

      <div className="mt-7">
        <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/30">Trust & settings</p>
        <nav aria-label="Privacy and settings navigation" className="space-y-1">{renderLinks(privacyNav)}</nav>
      </div>

      <div className="mt-auto rounded-2xl border border-white/[0.08] bg-white/[0.035] p-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#e6b987] to-[#8f5d3b] text-xs font-bold text-[#17120e]">
            {(profile?.full_name || profile?.email || 'F').slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white/90">{profile?.full_name || 'Studio team'}</p>
            <p className="truncate text-[10px] text-white/40">{profile?.email}</p>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Link to="/" className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/[0.09] px-2 py-2 text-[10px] font-semibold text-white/65 transition-colors hover:border-white/20 hover:text-white">
            Public site <ExternalLink className="h-3 w-3" />
          </Link>
          <button type="button" onClick={() => void handleLogout()} className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#d6a36d]/25 bg-[#d6a36d]/[0.07] px-2 py-2 text-[10px] font-semibold text-[#e6b987] transition-colors hover:bg-[#d6a36d]/[0.14]">
            <LogOut className="h-3 w-3" /> Sign out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#09090c] text-[#f5f1eb] lg:flex">
      <aside className="hidden w-[276px] shrink-0 border-r border-white/[0.07] bg-[#0d0d11] lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{sidebar}</div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/[0.07] bg-[#0b0b0f]/85 px-4 py-3.5 backdrop-blur-xl lg:hidden">
          <Link to="/admin/dashboard">
            <img src={siteConfig.assets.logoHorizontal} alt="FRAMVIX Studio" className="h-6 w-auto object-contain" />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen((open) => !open)}
            aria-label={sidebarOpen ? 'Close studio navigation' : 'Open studio navigation'}
            aria-expanded={sidebarOpen}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white"
          >
            {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </header>

        {sidebarOpen && (
          <div className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden" onClick={() => setSidebarOpen(false)}>
            <aside className="h-full w-[min(86vw,320px)] overflow-y-auto border-r border-white/10 bg-[#0d0d11] shadow-2xl" onClick={(event) => event.stopPropagation()}>
              {sidebar}
            </aside>
          </div>
        )}

        <main className="admin-content mx-auto w-full max-w-[1600px] min-w-0 flex-1 px-4 py-6 sm:px-7 sm:py-8 lg:px-10 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
