import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Calendar,
  ClipboardCheck,
  Images,
  Inbox,
  Package,
  Users,
} from 'lucide-react';
import { SEO } from '@/components/SEO';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { supabase } from '@/lib/supabase';
import type { ActivityLogRow } from '@/types/platform';

interface DashboardStats {
  totalBookings: number;
  newInquiries: number;
  confirmedEvents: number;
  upcomingWeddings: number;
  totalClients: number;
  activeGalleries: number;
  pendingDeliveries: number;
}

export function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalBookings: 0,
    newInquiries: 0,
    confirmedEvents: 0,
    upcomingWeddings: 0,
    totalClients: 0,
    activeGalleries: 0,
    pendingDeliveries: 0,
  });
  const [activities, setActivities] = useState<ActivityLogRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    const todayIso = new Date().toISOString().slice(0, 10);

    Promise.all([
      supabase.from('bookings').select('id, status, event_type, event_date, delivery_status, archived_at'),
      supabase.from('inquiries').select('id, status'),
      supabase.from('clients').select('id', { count: 'exact', head: true }),
      supabase.from('albums').select('id, is_published, delivery_status'),
      supabase.from('activity_logs').select('*').order('created_at', { ascending: false }).limit(12),
    ]).then(([bRes, iRes, cRes, aRes, actRes]) => {
      const bookings = bRes.data ?? [];
      const inquiries = iRes.data ?? [];
      const albums = aRes.data ?? [];

      setStats({
        totalBookings: bookings.filter((b) => !b.archived_at).length,
        newInquiries: inquiries.filter((i) => i.status === 'NEW').length,
        confirmedEvents: bookings.filter((b) => b.status === 'CONFIRMED').length,
        upcomingWeddings: bookings.filter(
          (b) =>
            b.event_date >= todayIso &&
            b.status !== 'CANCELLED' &&
            b.event_type.toLowerCase().includes('wedding')
        ).length,
        totalClients: cRes.count ?? 0,
        activeGalleries: albums.filter((a) => a.is_published).length,
        pendingDeliveries: albums.filter((a) => a.delivery_status !== 'DELIVERED').length,
      });

      setActivities((actRes.data as ActivityLogRow[]) ?? []);
      setLoading(false);
    });
  }, []);

  const statCards = [
    { label: 'Total Bookings', value: stats.totalBookings, icon: ClipboardCheck, to: '/admin/bookings' },
    { label: 'New Inquiries', value: stats.newInquiries, icon: Inbox, to: '/admin/bookings' },
    { label: 'Confirmed Events', value: stats.confirmedEvents, icon: Calendar, to: '/admin/calendar' },
    { label: 'Upcoming Weddings', value: stats.upcomingWeddings, icon: Calendar, to: '/admin/calendar' },
    { label: 'Total Clients', value: stats.totalClients, icon: Users, to: '/admin/clients' },
    { label: 'Active Galleries', value: stats.activeGalleries, icon: Images, to: '/admin/galleries' },
    { label: 'Pending Deliveries', value: stats.pendingDeliveries, icon: Package, to: '/admin/deliveries' },
  ];

  return (
    <>
      <SEO
        title="Admin Dashboard — FRAMVIX Studio"
        description="Live studio operations overview for FRAMVIX Studio."
        path="/admin/dashboard"
      />

      <AdminLayout>
        <div className="border-b border-hairline pb-6">
          <span className="text-[11px] uppercase tracking-widest2 text-copper">
            Live Database Overview
          </span>
          <h1 className="mt-2 font-serif text-4xl font-light text-ivory">Studio Dashboard.</h1>
        </div>

        {loading ? (
          <p className="py-12 text-xs uppercase tracking-widest2 text-muted">
            Loading Live Studio Metrics...
          </p>
        ) : (
          <div className="mt-8 space-y-10">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {statCards.map((card) => {
                const Icon = card.icon;
                return (
                  <Link
                    key={card.label}
                    to={card.to}
                    className="fvx-surface rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#d6a36d]/35"
                  >
                    <Icon className="h-4 w-4 text-copper" />
                    <p className="mt-4 text-[11px] uppercase tracking-editorial text-muted">
                      {card.label}
                    </p>
                    <p className="mt-1 font-serif text-4xl font-light text-ivory">{card.value}</p>
                  </Link>
                );
              })}
            </div>

            <div className="fvx-surface p-6 sm:p-7">
              <div className="flex items-center gap-2 text-xs uppercase tracking-widest2 text-copper">
                <Activity className="h-4 w-4" />
                <span>Recent Studio Activities</span>
              </div>

              {activities.length === 0 ? (
                <p className="mt-4 text-sm text-muted">
                  No activity logs recorded yet. Actions in Bookings, Clients, Galleries, and
                  Privacy queues will appear here automatically.
                </p>
              ) : (
                <ul className="mt-5 divide-y divide-hairline">
                  {activities.map((act) => (
                    <li
                      key={act.id}
                      className="flex flex-col justify-between gap-2 py-3 text-xs sm:flex-row sm:items-center"
                    >
                      <div>
                        <span className="mr-2 uppercase tracking-editorial text-copper">
                          {act.action}
                        </span>
                        <span className="text-ivory">{act.summary}</span>
                      </div>
                      <span className="text-muted">
                        {new Date(act.created_at).toLocaleString()}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </AdminLayout>
    </>
  );
}
