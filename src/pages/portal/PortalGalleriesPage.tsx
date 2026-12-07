import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Images, LockKeyhole, ShieldCheck, Sparkles } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { PortalLayout } from '@/components/portal/PortalLayout';
import { supabase } from '@/lib/supabase';
import type { AlbumRow } from '@/types/platform';

export function PortalGalleriesPage() {
  const [albums, setAlbums] = useState<AlbumRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    if (!supabase) {
      setLoading(false);
      setLoadError('Private galleries are not connected in this environment.');
      return;
    }
    supabase
      .from('albums')
      .select('*, projects(title, client_id, event_date)')
      .order('sort_order', { ascending: true })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setLoadError('Your gallery collections could not be loaded. Please refresh or contact the studio.');
        setAlbums((data as AlbumRow[]) ?? []);
        setLoading(false);
      });
    return () => { active = false; };
  }, []);

  return (
    <>
      <SEO title="Private Galleries — Client Portal | FRAMVIX Studio" description="Browse your private wedding galleries and albums." path="/portal/galleries" />
      <PortalLayout>
        <div className="fvx-portal-page-heading">
          <span className="fvx-portal-kicker"><span/> PRIVATE COLLECTIONS</span>
          <h1>Your Galleries<span>.</span></h1>
          <p>Your selected photographs and films, carefully curated by FRAMVIX Studio and available only through your invited client account.</p>
          <div className="fvx-portal-privacy-inline"><ShieldCheck className="h-4 w-4"/><span>Private gallery access · Short-lived secure media links</span></div>
        </div>

        {loadError && <div role="status" className="fvx-portal-alert mt-5">{loadError}</div>}

        {loading ? (
          <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">{[1,2,3].map((i)=><div key={i} className="h-64 animate-pulse rounded-2xl bg-white/[.035]"/>)}</div>
        ) : albums.length === 0 ? (
          <div className="fvx-portal-empty mt-7">
            <span className="fvx-portal-empty-icon is-violet"><Images className="h-5 w-5"/></span>
            <h3>Your collection is being prepared</h3>
            <p>Your private wedding gallery will appear here once the studio has finished curating and assigning your photographs and films.</p>
            <span className="mt-3 text-[9px] font-bold uppercase tracking-[.18em] text-white/28">Curated with care · Delivered privately</span>
          </div>
        ) : (
          <>
            <div className="fvx-portal-collection-intro mt-7">
              <span><Images className="h-4 w-4"/>{albums.length} {albums.length === 1 ? 'collection' : 'collections'}</span>
              <span><LockKeyhole className="h-3.5 w-3.5"/> Private to your account</span>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {albums.map((album,index) => (
                <Link key={album.id} to={`/portal/gallery/${album.id}`} className="fvx-portal-gallery-card" style={{animationDelay:`${index*45}ms`}}>
                  <span className="fvx-portal-gallery-card-top"><span>{album.category}</span><span>{album.delivery_status.replace(/_/g,' ')}</span></span>
                  <span className="fvx-portal-gallery-card-icon"><Images className="h-5 w-5"/></span>
                  <strong>{album.title}</strong>
                  {album.projects?.title && <span className="mt-1 text-[9px] uppercase tracking-[.14em] text-white/35">{album.projects.title}</span>}
                  <small>{album.description || 'A private collection, curated for you.'}</small>
                  <span className="mt-4 inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[.15em] text-[#e7b783]"><LockKeyhole className="h-3 w-3"/> {album.passcode_hash ? 'Extra passcode protected' : 'Private collection'}</span>
                  <span className="fvx-portal-gallery-card-open">Open collection <ArrowUpRight className="h-3.5 w-3.5"/></span>
                </Link>
              ))}
            </div>
          </>
        )}

        <div className="fvx-portal-note mt-8">
          <span className="fvx-portal-note-icon"><Sparkles className="h-4 w-4"/></span>
          <div><strong>A collection made for you.</strong><p>Your private galleries are separate from any optional public portfolio or social-media permissions.</p></div>
        </div>
      </PortalLayout>
    </>
  );
}
