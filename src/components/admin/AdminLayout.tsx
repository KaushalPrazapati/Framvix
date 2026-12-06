import { useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CalendarDays,
  ClipboardCheck,
  ExternalLink,
  FileCheck2,
  FolderKanban,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  PackageCheck,
  Settings,
  ShieldAlert,
  UploadCloud,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { siteConfig } from '@/data/siteConfig';

const adminNav = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Bookings', path: '/admin/bookings', icon: ClipboardCheck },
  { label: 'Calendar', path: '/admin/calendar', icon: CalendarDays },
  { label: 'Clients', path: '/admin/clients', icon: Users },
  { label: 'Projects', path: '/admin/projects', icon: FolderKanban },
  { label: 'Galleries', path: '/admin/galleries', icon: Images },
  { label: 'Media Upload', path: '/admin/media', icon: UploadCloud },
  { label: 'Deliveries', path: '/admin/deliveries', icon: PackageCheck },
  { label: 'Privacy Incidents', path: '/admin/privacy', icon: AlertTriangle },
  { label: 'Consents Ledger', path: '/admin/consents', icon: FileCheck2 },
  { label: 'Data Requests', path: '/admin/data-requests', icon: ShieldAlert },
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

  const navContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div>
        <Link to="/admin/dashboard" className="block border-b border-hairline pb-5">
          <img
            src={siteConfig.assets.logoHorizontal}
            alt="FRAMVIX Studio"
            className="h-7 w-auto object-contain"
          />
          <span className="mt-2 block text-[10px] uppercase tracking-widest2 text-copper">
            Studio Admin &middot; {role}
          </span>
        </Link>

        <nav aria-label="Admin Navigation" className="mt-5 space-y-1">
          {adminNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 text-xs uppercase tracking-editorial transition-colors ${
                    isActive
                      ? 'border-l-2 border-copper bg-void text-copper'
                      : 'text-muted hover:bg-void/60 hover:text-ivory'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-hairline pt-4">
        <p className="truncate text-xs text-muted">{profile?.email}</p>
        <div className="flex flex-col gap-2">
          <Link
            to="/"
            className="inline-flex items-center justify-between border border-hairline px-3 py-2 text-[10px] uppercase tracking-editorial text-muted hover:border-copper hover:text-ivory"
          >
            <span>Public Site</span>
            <ExternalLink className="h-3 w-3" />
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center justify-center gap-2 border border-copper/70 px-3 py-2 text-[10px] uppercase tracking-editorial text-copper hover:bg-copper hover:text-void"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-void text-ivory">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-hairline bg-charcoal lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{navContent}</div>
      </aside>

      {/* Mobile Topbar + Drawer */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-hairline bg-charcoal px-4 py-3.5 lg:hidden">
          <Link to="/admin/dashboard">
            <img
              src={siteConfig.assets.logoHorizontal}
              alt="FRAMVIX Studio"
              className="h-6 w-auto object-contain"
            />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="Toggle admin navigation"
            className="inline-flex h-9 w-9 items-center justify-center border border-hairline text-ivory"
          >
            {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </header>

        {sidebarOpen && (
          <div className="fixed inset-0 z-40 bg-void/90 lg:hidden">
            <div className="h-full w-72 overflow-y-auto border-r border-hairline bg-charcoal">
              {navContent}
            </div>
          </div>
        )}

        <main className="flex-1 p-5 sm:p-8 lg:p-10">{children}</main>
      </div>
    </div>
  );
}
