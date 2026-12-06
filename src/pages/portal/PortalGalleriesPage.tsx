import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Lock } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { PortalLayout } from '@/components/portal/PortalLayout';
import { supabase } from '@/lib/supabase';
import type { AlbumRow } from '@/types/platform';

export function PortalGalleriesPage() {
  const [albums, setAlbums] = useState<AlbumRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    supabase
      .from('albums')
      .select('*, projects(title, client_id, event_date)')
      .order('sort_order', { ascending: true })
      .then(({ data }) => {
        setAlbums((data as AlbumRow[]) ?? []);
        setLoading(false);
      });
  }, []);

  return (
    <>
      <SEO
        title="Private Galleries — Client Portal | FRAMVIX Studio"
        description="Browse your private wedding galleries and albums."
        path="/portal/galleries"
      />

      <PortalLayout>
        <div className="border-b border-hairline pb-6">
          <span className="text-[11px] uppercase tracking-widest2 text-copper">
            Private Collections
          </span>
          <h1 className="mt-2 font-serif text-4xl font-light text-ivory">Your Galleries.</h1>
          <p className="mt-2 text-xs text-muted">
            Every album is strictly private to your invited client account and delivered via
            short-lived encrypted signed URLs.
          </p>
        </div>

        {loading ? (
          <p className="py-10 text-xs uppercase tracking-widest2 text-muted">Loading Galleries...</p>
        ) : albums.length === 0 ? (
          <div className="mt-8 border border-hairline bg-charcoal/40 p-8 text-sm text-muted">
            No published galleries are assigned to your account yet.
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {albums.map((album) => (
              <Link
                key={album.id}
                to={`/portal/gallery/${album.id}`}
                className="group flex flex-col justify-between border border-hairline bg-charcoal/50 p-6 transition-colors hover:border-copper"
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-widest2 text-copper">
                    <span>{album.category}</span>
                    {album.passcode_hash && (
                      <span className="inline-flex items-center gap-1 text-ivory">
                        <Lock className="h-3 w-3 text-copper" /> Passcode Protected
                      </span>
                    )}
                  </div>

                  <h2 className="mt-3 font-serif text-2xl font-light text-ivory group-hover:text-copper">
                    {album.title}
                  </h2>

                  {album.projects?.title && (
                    <p className="mt-1 text-xs uppercase tracking-editorial text-muted">
                      {album.projects.title}
                    </p>
                  )}

                  {album.description && (
                    <p className="mt-3 text-xs leading-relaxed text-muted">{album.description}</p>
                  )}
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-hairline pt-4 text-xs">
                  <span className="text-muted">
                    {album.expires_at
                      ? `Expires ${new Date(album.expires_at).toLocaleDateString()}`
                      : `Status: ${album.delivery_status}`}
                  </span>
                  <span className="inline-flex items-center gap-1 uppercase tracking-editorial text-copper">
                    <span>Open</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </PortalLayout>
    </>
  );
}
