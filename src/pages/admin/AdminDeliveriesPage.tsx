import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { supabase } from '@/lib/supabase';
import type { AlbumRow, DownloadLogRow } from '@/types/platform';

export function AdminDeliveriesPage() {
  const [albums, setAlbums] = useState<AlbumRow[]>([]);
  const [logs, setLogs] = useState<DownloadLogRow[]>([]);

  useEffect(() => {
    if (!supabase) return;
    Promise.all([
      supabase.from('albums').select('*, projects(title, client_id, event_date)').order('updated_at', { ascending: false }),
      supabase.from('download_logs').select('*').order('downloaded_at', { ascending: false }).limit(50),
    ]).then(([aRes, lRes]) => {
      setAlbums((aRes.data as AlbumRow[]) ?? []);
      setLogs((lRes.data as DownloadLogRow[]) ?? []);
    });
  }, []);

  const updateDelivery = async (albumId: string, deliveryStatus: AlbumRow['delivery_status']) => {
    if (!supabase) return;
    await supabase.from('albums').update({ delivery_status: deliveryStatus }).eq('id', albumId);
    setAlbums((prev) => prev.map((a) => (a.id === albumId ? { ...a, delivery_status: deliveryStatus } : a)));
  };

  return (
    <>
      <SEO title="Deliveries & Download Logs — Admin | FRAMVIX Studio" description="Track photo delivery status and download audit logs." path="/admin/deliveries" />

      <AdminLayout>
        <div className="border-b border-hairline pb-6">
          <span className="text-[11px] uppercase tracking-widest2 text-copper">Fulfillment</span>
          <h1 className="mt-2 font-serif text-4xl font-light text-ivory">
            Deliveries &amp; Download Logs.
          </h1>
        </div>

        <div className="mt-8 space-y-10">
          <div className="overflow-x-auto border border-hairline">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="border-b border-hairline bg-charcoal uppercase tracking-editorial text-copper">
                <tr>
                  <th className="px-4 py-3">Gallery</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Published</th>
                  <th className="px-4 py-3">Delivery Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline bg-void">
                {albums.map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-3.5 text-ivory">{a.title}</td>
                    <td className="px-4 py-3.5 text-muted">{a.category}</td>
                    <td className="px-4 py-3.5 text-muted">{a.is_published ? 'Yes' : 'No'}</td>
                    <td className="px-4 py-3.5">
                      <select
                        value={a.delivery_status}
                        onChange={(e) =>
                          void updateDelivery(a.id, e.target.value as AlbumRow['delivery_status'])
                        }
                        className="border border-hairline bg-charcoal px-2.5 py-1.5 text-xs text-ivory"
                      >
                        {['CURATING', 'IN_REVIEW', 'READY', 'DELIVERED'].map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div>
            <h2 className="font-serif text-2xl font-light text-ivory">Audit Download Logs</h2>
            <div className="mt-4 overflow-x-auto border border-hairline">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="border-b border-hairline bg-charcoal uppercase tracking-editorial text-copper">
                  <tr>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Client ID</th>
                    <th className="px-4 py-3">Media ID</th>
                    <th className="px-4 py-3">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline bg-void">
                  {logs.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-6 text-center text-muted">
                        No downloads logged yet.
                      </td>
                    </tr>
                  ) : (
                    logs.map((l) => (
                      <tr key={l.id}>
                        <td className="inline-flex items-center gap-2 px-4 py-3 text-ivory">
                          <Download className="h-3.5 w-3.5 text-copper" />
                          <span>{l.download_type}</span>
                        </td>
                        <td className="px-4 py-3 font-mono text-muted">
                          {l.client_id?.slice(0, 8) ?? '-'}
                        </td>
                        <td className="px-4 py-3 font-mono text-muted">
                          {l.media_id?.slice(0, 8) ?? '-'}
                        </td>
                        <td className="px-4 py-3 text-muted">
                          {new Date(l.downloaded_at).toLocaleString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </AdminLayout>
    </>
  );
}
