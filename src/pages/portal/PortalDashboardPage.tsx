import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Download,
  Film,
  Images,
  LockKeyhole,
  ShieldCheck,
  Settings,
  Sparkles,
} from 'lucide-react';
import { SEO } from '@/components/SEO';
import { PortalLayout } from '@/components/portal/PortalLayout';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import type { AlbumRow, BookingRow, MediaAssetRow } from '@/types/platform';

export function PortalDashboardPage() {
  const { clientRecord, profile } = useAuth();
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [albums, setAlbums] = useState<AlbumRow[]>([]);
  const [mediaCounts, setMediaCounts] = useState({ photos: 0, videos: 0 });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!supabase) {
        setLoadError('Your private space is not connected right now. Please contact FRAMVIX Studio.');
        setLoading(false);
        return;
      }

      const [bookingRes, albumRes, mediaRes] = await Promise.all([
        supabase.from('bookings').select('*').order('event_date', { ascending: true }),
        supabase.from('albums').select('*, projects(title, client_id, event_date)').order('sort_order', { ascending: true }),
        supabase.from('media_assets').select('id, media_type'),
      ]);

      if (!active) return;
      if (bookingRes.error || albumRes.error || mediaRes.error) {
        setLoadError('Some account details could not be loaded. Please refresh or contact the studio.');
      }
      const bookingRows = (bookingRes.data as BookingRow[]) ?? [];
      const albumRows = (albumRes.data as AlbumRow[]) ?? [];
      const mediaRows = (mediaRes.data as Pick<MediaAssetRow, 'id' | 'media_type'>[]) ?? [];

      setBookings(bookingRows);
      setAlbums(albumRows);
      setMediaCounts({
        photos: mediaRows.filter((media) => media.media_type === 'PHOTO').length,
        videos: mediaRows.filter((media) => media.media_type === 'VIDEO').length,
      });
      setLoading(false);
    };
    void load();
    return () => { active = false; };
  }, []);

  const upcomingBooking = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return bookings.find((booking) => booking.status !== 'CANCELLED' && new Date(`${booking.event_date}T00:00:00`) >= today)
      ?? bookings.find((booking) => booking.status !== 'CANCELLED');
  }, [bookings]);

  const greetingName = clientRecord?.partner_name
    ? `${clientRecord.full_name} & ${clientRecord.partner_name}`
    : clientRecord?.full_name || profile?.full_name || 'Welcome';

  const nextDate = upcomingBooking
    ? new Date(`${upcomingBooking.event_date}T12:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
    : 'Not scheduled yet';

  const summaryCards = [
    { label: 'Your events', value: bookings.length, note: 'Studio schedule', icon: CalendarDays, to: '/portal/my-events', accent: 'gold' },
    { label: 'Private galleries', value: albums.length, note: 'Curated collections', icon: Images, to: '/portal/galleries', accent: 'violet' },
    { label: 'Photographs', value: mediaCounts.photos, note: 'Selected frames', icon: Sparkles, to: '/portal/galleries', accent: 'blue' },
    { label: 'Cinematic films', value: mediaCounts.videos, note: 'Films & highlights', icon: Film, to: '/portal/galleries', accent: 'green' },
  ] as const;

  return (
    <>
      <SEO
        title="Client Dashboard — FRAMVIX Studio"
        description="Your private FRAMVIX Studio wedding dashboard."
        path="/portal/dashboard"
      />

      <PortalLayout>
        <section className="fvx-portal-welcome">
          <div className="fvx-portal-welcome-copy">
            <span className="fvx-portal-kicker"><span /> YOUR PRIVATE COLLECTION</span>
            <h1>Welcome,<br/><em>{greetingName}.</em></h1>
            <p>Your celebrations, photographs and films—thoughtfully preserved in one private place. Come back to the moments that matter.</p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link to="/portal/galleries" className="fvx-portal-primary-button"><Images className="h-4 w-4"/> Explore your galleries <ArrowUpRight className="h-4 w-4"/></Link>
              <Link to="/portal/my-events" className="fvx-portal-secondary-button">View event details</Link>
            </div>
          </div>
          <div className="fvx-portal-welcome-art" aria-hidden="true">
            <div className="fvx-portal-art-ring ring-one"/>
            <div className="fvx-portal-art-ring ring-two"/>
            <div className="fvx-portal-art-frame"><Images className="h-9 w-9"/><span>F</span></div>
            <span className="fvx-portal-art-top">FRAMVIX / PRIVATE EDITION</span>
            <span className="fvx-portal-art-bottom">Every frame holds a memory.</span>
          </div>
          <div className="fvx-portal-welcome-foot">
            <span><LockKeyhole className="h-3.5 w-3.5"/> PRIVATE CLIENT SPACE</span>
            <span>STORIES WORTH RELIVING.</span>
          </div>
        </section>

        {loadError && <div role="status" className="fvx-portal-alert mt-5">{loadError}</div>}

        <section className="mt-8 sm:mt-10">
          <div className="fvx-portal-section-heading">
            <div><span className="fvx-portal-kicker"><span/> YOUR COLLECTION</span><h2>A little overview<span>.</span></h2></div>
            <span className="fvx-portal-section-note">{loading ? 'Updating your space…' : 'Your studio at a glance'}</span>
          </div>
          <div className="fvx-portal-summary-grid mt-5">
            {summaryCards.map((card) => {
              const Icon = card.icon;
              return (
                <Link key={card.label} to={card.to} className={`fvx-portal-summary-card tone-${card.accent}`}>
                  <span className="fvx-portal-summary-icon"><Icon className="h-[18px] w-[18px]"/></span>
                  <span className="mt-4 block text-[10px] font-bold uppercase tracking-[.16em] text-white/48">{card.label}</span>
                  <span className="mt-1 block font-serif text-4xl leading-none text-[#f5f0e8]">{loading ? '—' : card.value}</span>
                  <span className="mt-2 block text-[10px] text-white/35">{card.note}</span>
                  <ArrowUpRight className="absolute right-4 top-4 h-4 w-4 text-white/25"/>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="mt-8 grid grid-cols-1 gap-5 xl:grid-cols-[1.08fr_.92fr]">
          <div className="fvx-portal-panel">
            <div className="fvx-portal-panel-header">
              <span className="fvx-portal-panel-icon"><CalendarDays className="h-4 w-4"/></span>
              <div><h2>Your next chapter</h2><p>Event details from your studio</p></div>
              <Link to="/portal/my-events" className="ml-auto fvx-portal-text-link">All events <ArrowRight className="h-3.5 w-3.5"/></Link>
            </div>
            {loading ? (
              <div className="p-6"><div className="h-24 animate-pulse rounded-2xl bg-white/[.035]"/></div>
            ) : upcomingBooking ? (
              <div className="fvx-portal-event-feature">
                <div className="fvx-portal-date-tile">
                  <span>{new Date(`${upcomingBooking.event_date}T12:00:00`).toLocaleDateString('en-IN',{day:'2-digit'})}</span>
                  <small>{new Date(`${upcomingBooking.event_date}T12:00:00`).toLocaleDateString('en-IN',{month:'short'})}</small>
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[9px] font-bold uppercase tracking-[.17em] text-[#e2b17d]">{upcomingBooking.event_type}</span>
                  <h3>{upcomingBooking.client_name || greetingName}</h3>
                  <p>{upcomingBooking.location || 'Location to be confirmed'} · {nextDate}</p>
                </div>
                <span className="fvx-portal-event-status">{upcomingBooking.status.replace(/_/g,' ')}</span>
              </div>
            ) : (
              <div className="fvx-portal-empty">
                <span className="fvx-portal-empty-icon"><CalendarDays className="h-5 w-5"/></span>
                <h3>Your event details will appear here</h3>
                <p>When FRAMVIX Studio links an event to your account, its schedule and coverage details will be ready here.</p>
              </div>
            )}
          </div>

          <div className="fvx-portal-panel">
            <div className="fvx-portal-panel-header">
              <span className="fvx-portal-panel-icon is-violet"><ShieldCheck className="h-4 w-4"/></span>
              <div><h2>Your private space</h2><p>Access, privacy and delivery</p></div>
            </div>
            <div className="fvx-portal-security-list">
              <div><span className="fvx-portal-security-mark"><LockKeyhole className="h-4 w-4"/></span><span><strong>Private by design</strong><small>Your galleries are available through your invited account.</small></span><CheckCircle2 className="ml-auto h-4 w-4 text-emerald-300/70"/></div>
              <div><span className="fvx-portal-security-mark is-blue"><Download className="h-4 w-4"/></span><span><strong>Download controls</strong><small>Available options are set by your studio for each gallery.</small></span><ArrowUpRight className="ml-auto h-4 w-4 text-white/25"/></div>
              <div><span className="fvx-portal-security-mark is-violet"><Settings className="h-4 w-4"/></span><span><strong>Your preferences</strong><small>Manage communication and optional publication choices.</small></span><ArrowUpRight className="ml-auto h-4 w-4 text-white/25"/></div>
            </div>
            <Link to="/portal/settings" className="fvx-portal-panel-footer">Manage account & privacy <ArrowRight className="h-3.5 w-3.5"/></Link>
          </div>
        </section>

        <section className="mt-9">
          <div className="fvx-portal-section-heading">
            <div><span className="fvx-portal-kicker"><span/> THE MOMENTS</span><h2>Your galleries<span>.</span></h2></div>
            <Link to="/portal/galleries" className="fvx-portal-text-link">View all <ArrowUpRight className="h-3.5 w-3.5"/></Link>
          </div>
          {loading ? (
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">{[1,2,3].map((i)=><div key={i} className="h-44 animate-pulse rounded-2xl bg-white/[.035]"/>)}</div>
          ) : albums.length === 0 ? (
            <div className="fvx-portal-empty mt-5">
              <span className="fvx-portal-empty-icon is-violet"><Images className="h-5 w-5"/></span>
              <h3>Your first collection is being prepared</h3>
              <p>When your private photographs and films are curated by FRAMVIX Studio, they will appear here.</p>
              <span className="mt-3 text-[9px] font-bold uppercase tracking-[.18em] text-white/28">A little more magic, coming soon</span>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {albums.map((album, index) => (
                <Link key={album.id} to={`/portal/gallery/${album.id}`} className="fvx-portal-gallery-card" style={{animationDelay:`${index*50}ms`}}>
                  <span className="fvx-portal-gallery-card-top"><span>{album.category}</span><span>{album.delivery_status.replace(/_/g,' ')}</span></span>
                  <span className="fvx-portal-gallery-card-icon"><Images className="h-5 w-5"/></span>
                  <strong>{album.title}</strong>
                  <small>{album.description || 'A private collection, curated for you.'}</small>
                  <span className="fvx-portal-gallery-card-open">Open collection <ArrowUpRight className="h-3.5 w-3.5"/></span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <div className="fvx-portal-note mt-8">
          <span className="fvx-portal-note-icon"><Sparkles className="h-4 w-4"/></span>
          <div><strong>Made to be revisited.</strong><p>Your FRAMVIX client space is designed to keep your photographs, films and memories together—long after the celebration.</p></div>
        </div>
      </PortalLayout>
    </>
  );
}
