import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Calendar, Download, Film, Images, Settings } from 'lucide-react';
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

  useEffect(() => {
    const client = supabase;
    if (!client) {
      setLoading(false);
      return;
    }

    const load = async () => {
      const [{ data: bookingRows }, { data: albumRows }, { data: mediaRows }] = await Promise.all([
        client.from('bookings').select('*').order('event_date', { ascending: true }),
        client
          .from('albums')
          .select('*, projects(title, client_id, event_date)')
          .order('sort_order', { ascending: true }),
        client.from('media_assets').select('id, media_type'),
      ]);

      setBookings((bookingRows as BookingRow[]) ?? []);
      setAlbums((albumRows as AlbumRow[]) ?? []);
      const media = (mediaRows as Pick<MediaAssetRow, 'id' | 'media_type'>[]) ?? [];
      setMediaCounts({
        photos: media.filter((m) => m.media_type === 'PHOTO').length,
        videos: media.filter((m) => m.media_type === 'VIDEO').length,
      });
      setLoading(false);
    };

    void load();
  }, []);

  const upcomingBooking = bookings.find(
    (b) => b.status !== 'CANCELLED' && new Date(b.event_date) >= new Date(new Date().toDateString())
  ) ?? bookings[0];

  const greetingName = clientRecord?.partner_name
    ? `${clientRecord.full_name} & ${clientRecord.partner_name}`
    : clientRecord?.full_name || profile?.full_name || 'Welcome';

  return (
    <>
      <SEO
        title="Client Dashboard — FRAMVIX Studio"
        description="Your private FRAMVIX Studio wedding dashboard."
        path="/portal/dashboard"
      />

      <PortalLayout>
        <div className="border-b border-hairline pb-8">
          <span className="text-[11px] uppercase tracking-widest2 text-copper">
            Private Client Suite
          </span>
          <h1 className="mt-2 font-serif text-4xl font-light text-ivory sm:text-5xl">
            Hello, {greetingName}.
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-muted">
            Your private wedding events, curated photography albums, films, and privacy preferences
            all live here.
          </p>
        </div>

        {loading ? (
          <p className="py-12 text-xs uppercase tracking-widest2 text-muted">
            Loading Your Portal...
          </p>
        ) : (
          <div className="mt-10 space-y-10">
            {/* Key Overview Cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="border border-hairline bg-charcoal/50 p-6">
                <Calendar className="h-4 w-4 text-copper" />
                <p className="mt-4 text-[11px] uppercase tracking-editorial text-muted">
                  Wedding / Next Event
                </p>
                <p className="mt-1.5 font-serif text-2xl font-light text-ivory">
                  {upcomingBooking
                    ? new Date(upcomingBooking.event_date).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })
                    : 'Not Scheduled'}
                </p>
                <p className="mt-1 text-xs text-muted">
                  {upcomingBooking ? upcomingBooking.event_type : 'Awaiting booking details'}
                </p>
              </div>

              <div className="border border-hairline bg-charcoal/50 p-6">
                <Images className="h-4 w-4 text-copper" />
                <p className="mt-4 text-[11px] uppercase tracking-editorial text-muted">
                  Assigned Galleries
                </p>
                <p className="mt-1.5 font-serif text-2xl font-light text-ivory">
                  {albums.length} {albums.length === 1 ? 'Album' : 'Albums'}
                </p>
                <p className="mt-1 text-xs text-muted">{mediaCounts.photos} Curated Photographs</p>
              </div>

              <div className="border border-hairline bg-charcoal/50 p-6">
                <Film className="h-4 w-4 text-copper" />
                <p className="mt-4 text-[11px] uppercase tracking-editorial text-muted">
                  Cinematic Films
                </p>
                <p className="mt-1.5 font-serif text-2xl font-light text-ivory">
                  {mediaCounts.videos} {mediaCounts.videos === 1 ? 'Film' : 'Films'}
                </p>
                <p className="mt-1 text-xs text-muted">Stream securely inside galleries</p>
              </div>

              <div className="border border-hairline bg-charcoal/50 p-6">
                <Download className="h-4 w-4 text-copper" />
                <p className="mt-4 text-[11px] uppercase tracking-editorial text-muted">
                  Delivery Status
                </p>
                <p className="mt-1.5 font-serif text-2xl font-light text-ivory">
                  {upcomingBooking?.delivery_status ?? (albums.length > 0 ? 'READY' : 'PENDING')}
                </p>
                <p className="mt-1 text-xs text-muted">
                  {albums.some((a) => a.allow_individual_download || a.allow_album_download)
                    ? 'Permitted downloads active'
                    : 'View-only mode'}
                </p>
              </div>
            </div>

            {/* Assigned Galleries Preview */}
            <div>
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-3xl font-light text-ivory">Your Galleries</h2>
                <Link
                  to="/portal/galleries"
                  className="inline-flex items-center gap-1.5 text-xs uppercase tracking-editorial text-copper hover:text-ivory"
                >
                  <span>View All</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {albums.length === 0 ? (
                <div className="mt-5 border border-hairline bg-charcoal/40 p-8 text-sm text-muted">
                  Your private galleries are currently being curated by FRAMVIX Studio. Once
                  published, they will appear right here.
                </div>
              ) : (
                <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {albums.map((album) => (
                    <Link
                      key={album.id}
                      to={`/portal/gallery/${album.id}`}
                      className="group border border-hairline bg-charcoal/50 p-6 transition-colors hover:border-copper"
                    >
                      <div className="flex items-center justify-between text-[10px] uppercase tracking-widest2 text-copper">
                        <span>{album.category}</span>
                        <span>{album.delivery_status}</span>
                      </div>
                      <h3 className="mt-3 font-serif text-2xl font-light text-ivory group-hover:text-copper">
                        {album.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-xs text-muted">
                        {album.description || 'Private wedding gallery'}
                      </p>
                      <span className="mt-5 inline-flex items-center gap-1.5 text-xs uppercase tracking-editorial text-ivory">
                        <span>Open Gallery</span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-copper" />
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Account & Privacy Action */}
            <div className="flex flex-col justify-between gap-4 border border-hairline bg-charcoal/40 p-6 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-serif text-2xl font-light text-ivory">
                  Account &amp; Publication Privacy
                </h2>
                <p className="mt-1 text-xs text-muted">
                  Review your communication preferences, update your password, or manage optional
                  portfolio publication permissions.
                </p>
              </div>
              <Link
                to="/portal/settings"
                className="inline-flex shrink-0 items-center gap-2 border border-copper px-5 py-3 text-xs uppercase tracking-editorial text-ivory hover:bg-copper hover:text-void"
              >
                <Settings className="h-3.5 w-3.5" />
                <span>Portal Settings</span>
              </Link>
            </div>
          </div>
        )}
      </PortalLayout>
    </>
  );
}
