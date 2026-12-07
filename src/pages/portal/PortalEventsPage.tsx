import { useEffect, useState } from 'react';
import { CalendarDays, Clock3, MapPin, PackageCheck, Sparkles } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { PortalLayout } from '@/components/portal/PortalLayout';
import { supabase } from '@/lib/supabase';
import type { BookingRow } from '@/types/platform';

export function PortalEventsPage() {
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    if (!supabase) {
      setLoading(false);
      setLoadError('Your event schedule is unavailable in this environment.');
      return;
    }
    supabase
      .from('bookings')
      .select('*')
      .order('event_date', { ascending: true })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setLoadError('Your event details could not be loaded. Please refresh or contact the studio.');
        setBookings((data as BookingRow[]) ?? []);
        setLoading(false);
      });
    return () => { active = false; };
  }, []);

  return (
    <>
      <SEO title="My Events — Client Portal | FRAMVIX Studio" description="View your wedding and celebration schedules with FRAMVIX Studio." path="/portal/my-events" />
      <PortalLayout>
        <div className="fvx-portal-page-heading">
          <span className="fvx-portal-kicker"><span/> THE CELEBRATION</span>
          <h1>My Events<span>.</span></h1>
          <p>Your important dates, event details and delivery progress—kept together in one place.</p>
        </div>

        {loadError && <div role="status" className="fvx-portal-alert mb-5">{loadError}</div>}

        {loading ? (
          <div className="mt-7 space-y-4">
            {[1,2].map((i)=><div key={i} className="h-40 animate-pulse rounded-2xl bg-white/[.035]"/>)}
          </div>
        ) : bookings.length === 0 ? (
          <div className="fvx-portal-empty mt-7">
            <span className="fvx-portal-empty-icon"><CalendarDays className="h-5 w-5"/></span>
            <h3>Your event timeline is taking shape</h3>
            <p>Once FRAMVIX Studio links an event to your account, the date, venue and coverage details will appear here.</p>
          </div>
        ) : (
          <div className="mt-7 space-y-4">
            {bookings.map((booking,index) => {
              const eventDate = new Date(`${booking.event_date}T12:00:00`);
              const day = eventDate.toLocaleDateString('en-IN',{day:'2-digit'});
              const month = eventDate.toLocaleDateString('en-IN',{month:'short'});
              const dateLabel = eventDate.toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'});
              return (
                <article key={booking.id} className="fvx-portal-event-card" style={{animationDelay:`${index*45}ms`}}>
                  <div className="fvx-portal-event-date-rail">
                    <span>{day}</span><small>{month}</small>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="fvx-portal-event-type">{booking.event_type}</span>
                      <span className="fvx-portal-event-status">{booking.status.replace(/_/g,' ')}</span>
                    </div>
                    <h2>{booking.client_name || 'Your celebration'}</h2>
                    <div className="fvx-portal-event-meta">
                      <span><CalendarDays className="h-3.5 w-3.5"/>{dateLabel}</span>
                      {booking.event_time && <span><Clock3 className="h-3.5 w-3.5"/>{booking.event_time}</span>}
                      <span><MapPin className="h-3.5 w-3.5"/>{booking.venue ? `${booking.venue}, ${booking.location}` : booking.location || 'Venue to be confirmed'}</span>
                    </div>
                    {booking.package_details && <p className="fvx-portal-event-note"><strong>Coverage:</strong> {booking.package_details}</p>}
                    {booking.offline_payment_notes && <p className="fvx-portal-event-note"><strong>Studio note:</strong> {booking.offline_payment_notes}</p>}
                  </div>
                  <div className="fvx-portal-delivery-chip"><PackageCheck className="h-3.5 w-3.5"/><span>{booking.delivery_status.replace(/_/g,' ')}</span></div>
                </article>
              );
            })}
          </div>
        )}

        <div className="fvx-portal-note mt-8">
          <span className="fvx-portal-note-icon"><Sparkles className="h-4 w-4"/></span>
          <div><strong>Every detail matters.</strong><p>For changes to your schedule or venue, please coordinate directly with FRAMVIX Studio.</p></div>
        </div>
      </PortalLayout>
    </>
  );
}
