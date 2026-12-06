import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Download } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { PortalLayout } from '@/components/portal/PortalLayout';
import { supabase } from '@/lib/supabase';
import type { AlbumRow, DownloadLogRow } from '@/types/platform';

export function PortalDownloadsPage() {
  const [albums, setAlbums] = useState<AlbumRow[]>([]);
  const [logs, setLogs] = useState<DownloadLogRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    Promise.all([
      supabase.from('albums').select('*').order('created_at', { ascending: false }),
      supabase.from('download_logs').select('*').order('downloaded_at', { ascending: false }).limit(25),
    ]).then(([aRes, lRes]) => {
      setAlbums((aRes.data as AlbumRow[]) ?? []);
      setLogs((lRes.data as DownloadLogRow[]) ?? []);
      setLoading(false);
    });
  }, []);

  return (
    <>
      <SEO
        title="Downloads — Client Portal | FRAMVIX Studio"
        description="View your gallery download permissions and download history."
        path="/portal/downloads"
      />

      <PortalLayout>
        <div className="border-b border-hairline pb-6">
          <span className="text-[11px] uppercase tracking-widest2 text-copper">Delivery</span>
          <h1 className="mt-2 font-serif text-4xl font-light text-ivory">
            Downloads &amp; Activity.
          </h1>
        </div>

        {loading ? (
          <p className="py-10 text-xs uppercase tracking-widest2 text-muted">Loading...</p>
        ) : (
          <div className="mt-8 space-y-10">
            <div>
              <h2 className="font-serif text-2xl font-light text-ivory">
                Gallery Download Availability
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                {albums.map((album) => (
                  <div
                    key={album.id}
                    className="flex items-center justify-between border border-hairline bg-charcoal/40 p-5"
                  >
                    <div>
                      <p className="font-serif text-xl text-ivory">{album.title}</p>
                      <p className="mt-1 text-xs text-muted">
                        Web Downloads:{' '}
                        <strong className="text-ivory">
                          {album.allow_individual_download ? 'Enabled' : 'Disabled'}
                        </strong>{' '}
                        &middot; Originals:{' '}
                        <strong className="text-ivory">
                          {album.allow_original_download ? 'Enabled' : 'Disabled'}
                        </strong>
                      </p>
                    </div>
                    <Link
                      to={`/portal/gallery/${album.id}`}
                      className="inline-flex items-center gap-1 border border-copper px-4 py-2 text-[11px] uppercase tracking-editorial text-copper hover:bg-copper hover:text-void"
                    >
                      <span>Open</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="font-serif text-2xl font-light text-ivory">Recent Download Log</h2>
              {logs.length === 0 ? (
                <p className="mt-3 text-sm text-muted">No downloads recorded yet.</p>
              ) : (
                <div className="mt-4 overflow-x-auto border border-hairline">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead className="border-b border-hairline bg-charcoal uppercase tracking-editorial text-copper">
                      <tr>
                        <th className="px-4 py-3">Type</th>
                        <th className="px-4 py-3">Timestamp</th>
                        <th className="px-4 py-3">Album ID</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-hairline bg-void">
                      {logs.map((log) => (
                        <tr key={log.id}>
                          <td className="inline-flex items-center gap-2 px-4 py-3 text-ivory">
                            <Download className="h-3.5 w-3.5 text-copper" />
                            <span>{log.download_type}</span>
                          </td>
                          <td className="px-4 py-3 text-muted">
                            {new Date(log.downloaded_at).toLocaleString()}
                          </td>
                          <td className="px-4 py-3 font-mono text-muted">
                            {log.album_id?.slice(0, 8) ?? '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </PortalLayout>
    </>
  );
}
