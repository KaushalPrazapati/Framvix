import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Download, FileArchive, FileImage, ShieldCheck } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { PortalLayout } from '@/components/portal/PortalLayout';
import { supabase } from '@/lib/supabase';
import type { AlbumRow, DownloadLogRow } from '@/types/platform';

export function PortalDownloadsPage() {
  const [albums, setAlbums] = useState<AlbumRow[]>([]);
  const [logs, setLogs] = useState<DownloadLogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    if (!supabase) {
      setLoading(false);
      setLoadError('Your delivery information is unavailable in this environment.');
      return;
    }
    Promise.all([
      supabase.from('albums').select('*').order('created_at', { ascending: false }),
      supabase.from('download_logs').select('*').order('downloaded_at', { ascending: false }).limit(25),
    ]).then(([albumRes, logRes]) => {
      if (!active) return;
      if (albumRes.error || logRes.error) setLoadError('Some download activity could not be loaded.');
      setAlbums((albumRes.data as AlbumRow[]) ?? []);
      setLogs((logRes.data as DownloadLogRow[]) ?? []);
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  return (
    <>
      <SEO title="Downloads — Client Portal | FRAMVIX Studio" description="View your gallery download permissions and download history." path="/portal/downloads"/>
      <PortalLayout>
        <div className="fvx-portal-page-heading">
          <span className="fvx-portal-kicker"><span/> YOUR DELIVERIES</span>
          <h1>Downloads &amp; Activity<span>.</span></h1>
          <p>See which download options are available for each collection and review recent download activity.</p>
        </div>
        {loadError && <div role="status" className="fvx-portal-alert mt-5">{loadError}</div>}

        {loading ? (
          <div className="mt-7 space-y-3">{[1,2].map((i)=><div key={i} className="h-20 animate-pulse rounded-2xl bg-white/[.035]"/>)}</div>
        ) : (
          <div className="mt-7 space-y-9">
            <section>
              <div className="fvx-portal-section-heading"><div><span className="fvx-portal-kicker"><span/> AVAILABLE OPTIONS</span><h2>Download access<span>.</span></h2></div></div>
              {albums.length === 0 ? (
                <div className="fvx-portal-empty mt-4"><span className="fvx-portal-empty-icon"><Download className="h-5 w-5"/></span><h3>No gallery downloads yet</h3><p>When a gallery is assigned to your account, its available download options will be shown here.</p></div>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
                  {albums.map((album)=>(
                    <div key={album.id} className="fvx-portal-download-card">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="fvx-portal-download-icon"><FileArchive className="h-5 w-5"/></span>
                        <div className="min-w-0"><h3>{album.title}</h3><p>{album.category} · {album.delivery_status.replace(/_/g,' ')}</p></div>
                      </div>
                      <div className="fvx-portal-download-permissions">
                        <span className={album.allow_individual_download ? 'is-enabled' : ''}><FileImage className="h-3.5 w-3.5"/> Web files {album.allow_individual_download ? 'available' : 'not enabled'}</span>
                        <span className={album.allow_album_download ? 'is-enabled' : ''}><FileArchive className="h-3.5 w-3.5"/> ZIP {album.allow_album_download ? 'available' : 'not enabled'}</span>
                        <span className={album.allow_original_download ? 'is-enabled' : ''}><Download className="h-3.5 w-3.5"/> Originals {album.allow_original_download ? 'available' : 'not enabled'}</span>
                      </div>
                      <Link to={`/portal/gallery/${album.id}`} className="fvx-portal-download-open">Open gallery <ArrowUpRight className="h-3.5 w-3.5"/></Link>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section>
              <div className="fvx-portal-section-heading"><div><span className="fvx-portal-kicker"><span/> YOUR ACTIVITY</span><h2>Recent downloads<span>.</span></h2></div><span className="fvx-portal-section-note">Latest 25 records</span></div>
              {logs.length === 0 ? (
                <div className="fvx-portal-empty mt-4"><span className="fvx-portal-empty-icon is-violet"><Download className="h-5 w-5"/></span><h3>Your download history will appear here</h3><p>Once you download a photograph or a gallery archive, the available activity record will appear here.</p></div>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[580px] text-left text-xs">
                    <thead><tr><th className="px-4 py-3">Download type</th><th className="px-4 py-3">Date & time</th><th className="px-4 py-3">Collection</th></tr></thead>
                    <tbody className="divide-y divide-white/[.06]">
                      {logs.map((log)=>(
                        <tr key={log.id}>
                          <td className="px-4 py-4"><span className="inline-flex items-center gap-2 text-white/75"><Download className="h-3.5 w-3.5 text-[#dcae7c]"/>{log.download_type.replace(/_/g,' ')}</span></td>
                          <td className="px-4 py-4 text-white/45">{new Date(log.downloaded_at).toLocaleString('en-IN')}</td>
                          <td className="px-4 py-4 font-mono text-[10px] text-white/35">{log.album_id?.slice(0,8) ?? '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )}

        <div className="fvx-portal-note mt-8"><span className="fvx-portal-note-icon"><ShieldCheck className="h-4 w-4"/></span><div><strong>Downloads stay under studio controls.</strong><p>Original-resolution and archive options depend on the permissions configured for each private gallery.</p></div></div>
      </PortalLayout>
    </>
  );
}
