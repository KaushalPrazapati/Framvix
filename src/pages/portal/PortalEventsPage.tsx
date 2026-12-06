import { useEffect, useState } from 'react';
import { Calendar, MapPin } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { PortalLayout } from '@/components/portal/PortalLayout';
import { supabase } from '@/lib/supabase';
import type { BookingRow } from '@/types/platform';

export function PortalEventsPage() {
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    supabase
      .from('bookings')
      .select('*')
      .order('event_date', { ascending: true })
      .then(({ data }) => {
        setBookings((data as BookingRow[]) ?? []);
        setLoading(false);
      });
  }, []);

  return (
    <>
      <SEO
        title="My Events — Client Portal | FRAMVIX Studio"
        description="View your wedding and celebration schedules with FRAMVIX Studio."
        path="/portal/my-events"
      />

      <PortalLayout>
        <div className="border-b border-hairline pb-6">
          <span className="text-[11px] uppercase tracking-widest2 text-copper">Schedule</span>
          <h1 className="mt-2 font-serif text-4xl font-light text-ivory">My Events.</h1>
        </div>

        {loading ? (
          <p className="py-10 text-xs uppercase tracking-widest2 text-muted">Loading Events...</p>
        ) : bookings.length === 0 ? (
          <div className="mt-8 border border-hairline bg-charcoal/40 p-8 text-sm text-muted">
            No events are currently linked to your account.
          </div>
        ) : (
          <div className="mt-8 space-y-5">
            {bookings.map((b) => (
              <article key={b.id} className="border border-hairline bg-charcoal/50 p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="border border-copper/40 px-3 py-1 text-[10px] uppercase tracking-widest2 text-copper">
                    {b.event_type}
                  </span>
                  <span className="text-xs uppercase tracking-editorial text-ivory">
                    Status: {b.status.replace(/_/g, ' ')}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="flex items-center gap-2 text-sm text-ivory">
                    <Calendar className="h-4 w-4 text-copper" />
                    <span>
                      {new Date(b.event_date).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                      {b.event_time ? ` · ${b.event_time}` : ''}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted">
                    <MapPin className="h-4 w-4 text-copper" />
                    <span>{b.venue ? `${b.venue}, ${b.location}` : b.location}</span>
                  </div>
                  <div className="text-sm text-muted">
                    Delivery: <strong className="text-ivory">{b.delivery_status}</strong>
                  </div>
                </div>

                {b.package_details && (
                  <p className="mt-4 border-t border-hairline pt-4 text-xs text-muted">
                    <strong className="text-ivory">Coverage Scope:</strong> {b.package_details}
                  </p>
                )}

                {b.offline_payment_notes && (
                  <p className="mt-2 text-xs text-muted">
                    <strong className="text-ivory">Offline Studio Notes:</strong>{' '}
                    {b.offline_payment_notes}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </PortalLayout>
    </>
  );
}
