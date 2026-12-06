import { useCallback, useEffect, useState } from 'react';
import { Trash2, UploadCloud } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { AlbumRow, MediaAssetRow } from '@/types/platform';

interface UploadProgressItem {
  fileName: string;
  status: 'UPLOADING' | 'DONE' | 'ERROR';
  message?: string;
}

export function AdminMediaPage() {
  const { user } = useAuth();
  const [albums, setAlbums] = useState<AlbumRow[]>([]);
  const [selectedAlbumId, setSelectedAlbumId] = useState('');
  const [assets, setAssets] = useState<MediaAssetRow[]>([]);
  const [uploads, setUploads] = useState<UploadProgressItem[]>([]);
  const [storeAsOriginal, setStoreAsOriginal] = useState(true);

  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('albums')
      .select('*, projects(title, client_id, event_date)')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        const list = (data as AlbumRow[]) ?? [];
        setAlbums(list);
        if (list[0]) setSelectedAlbumId(list[0].id);
      });
  }, []);

  const loadAssets = useCallback(async () => {
    if (!supabase || !selectedAlbumId) return;
    const { data } = await supabase
      .from('media_assets')
      .select('*')
      .eq('album_id', selectedAlbumId)
      .order('sort_order', { ascending: true });
    setAssets((data as MediaAssetRow[]) ?? []);
  }, [selectedAlbumId]);

  useEffect(() => {
    void loadAssets();
  }, [loadAssets]);

  const handleFilesSelected = async (files: FileList | null) => {
    if (!supabase || !files || !selectedAlbumId) return;
    const album = albums.find((a) => a.id === selectedAlbumId);
    if (!album) return;

    const list = Array.from(files);
    setUploads(list.map((f) => ({ fileName: f.name, status: 'UPLOADING' })));

    for (let i = 0; i < list.length; i++) {
      const file = list[i];
      const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const storagePath = `${album.project_id}/${album.id}/${safeName}`;
      const isVideo = file.type.startsWith('video/');

      try {
        const { error: prevErr } = await supabase.storage
          .from('framvix-previews')
          .upload(storagePath, file, { upsert: true });

        if (prevErr) throw prevErr;

        let originalPath: string | null = null;
        if (storeAsOriginal) {
          const { error: origErr } = await supabase.storage
            .from('framvix-originals')
            .upload(storagePath, file, { upsert: true });
          if (!origErr) originalPath = storagePath;
        }

        const { error: dbErr } = await supabase.from('media_assets').insert({
          album_id: album.id,
          project_id: album.project_id,
          media_type: isVideo ? 'VIDEO' : 'PHOTO',
          title: file.name.replace(/\.[^.]+$/, ''),
          preview_path: storagePath,
          original_path: originalPath,
          mime_type: file.type,
          file_size_bytes: file.size,
          sort_order: assets.length + i + 1,
          uploaded_by: user?.id ?? null,
        });

        if (dbErr) throw dbErr;

        setUploads((prev) =>
          prev.map((u, idx) => (idx === i ? { ...u, status: 'DONE' } : u))
        );
      } catch (err) {
        setUploads((prev) =>
          prev.map((u, idx) =>
            idx === i
              ? {
                  ...u,
                  status: 'ERROR',
                  message: err instanceof Error ? err.message : 'Upload failed',
                }
              : u
          )
        );
      }
    }

    await loadAssets();
  };

  const handleDelete = async (asset: MediaAssetRow) => {
    if (!supabase) return;
    await supabase.storage.from('framvix-previews').remove([asset.preview_path]);
    if (asset.original_path) {
      await supabase.storage.from('framvix-originals').remove([asset.original_path]);
    }
    await supabase.from('media_assets').delete().eq('id', asset.id);
    await loadAssets();
  };

  const toggleAssetDownload = async (asset: MediaAssetRow) => {
    if (!supabase) return;
    await supabase
      .from('media_assets')
      .update({ allow_download: !asset.allow_download })
      .eq('id', asset.id);
    await loadAssets();
  };

  return (
    <>
      <SEO title="Media Upload — Admin | FRAMVIX Studio" description="Upload photos and videos to private studio buckets." path="/admin/media" />

      <AdminLayout>
        <div className="border-b border-hairline pb-6">
          <span className="text-[11px] uppercase tracking-widest2 text-copper">
            Private Storage Pipeline
          </span>
          <h1 className="mt-2 font-serif text-4xl font-light text-ivory">Media Upload &amp; Sort.</h1>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 border border-hairline bg-charcoal/40 p-6 lg:col-span-5">
            <div>
              <label className="block text-xs uppercase tracking-editorial text-ivory">
                Target Private Gallery
              </label>
              <select
                value={selectedAlbumId}
                onChange={(e) => setSelectedAlbumId(e.target.value)}
                className="mt-2 w-full border border-hairline bg-void px-3 py-2.5 text-xs text-ivory"
              >
                {albums.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title} ({a.category})
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-2.5 text-xs text-ivory">
              <input
                type="checkbox"
                checked={storeAsOriginal}
                onChange={(e) => setStoreAsOriginal(e.target.checked)}
                className="accent-[#C98245]"
              />
              <span>Also archive original file in private framvix-originals bucket</span>
            </label>

            <label className="flex cursor-pointer flex-col items-center justify-center border border-dashed border-copper/60 bg-void p-8 text-center hover:border-copper">
              <UploadCloud className="h-7 w-7 text-copper" />
              <span className="mt-3 text-xs uppercase tracking-editorial text-ivory">
                Select Photos or Videos
              </span>
              <span className="mt-1 text-[11px] text-muted">
                Uploaded strictly to private encrypted buckets
              </span>
              <input
                type="file"
                multiple
                accept="image/*,video/*"
                disabled={!selectedAlbumId}
                onChange={(e) => void handleFilesSelected(e.target.files)}
                className="sr-only"
              />
            </label>

            {uploads.length > 0 && (
              <ul className="space-y-2 border-t border-hairline pt-4 text-xs">
                {uploads.map((u, idx) => (
                  <li key={`${u.fileName}-${idx}`} className="flex justify-between gap-2">
                    <span className="truncate text-ivory">{u.fileName}</span>
                    <span
                      className={
                        u.status === 'DONE'
                          ? 'text-copper'
                          : u.status === 'ERROR'
                            ? 'text-red-400'
                            : 'text-muted'
                      }
                    >
                      {u.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="lg:col-span-7">
            <h2 className="font-serif text-2xl font-light text-ivory">
              Gallery Assets ({assets.length})
            </h2>
            <div className="mt-4 divide-y divide-hairline border border-hairline bg-void">
              {assets.length === 0 ? (
                <p className="p-6 text-xs text-muted">No media uploaded to this gallery yet.</p>
              ) : (
                assets.map((asset) => (
                  <div
                    key={asset.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-ivory">
                        #{asset.sort_order} &middot; {asset.title || asset.id}
                      </p>
                      <p className="text-[11px] text-muted">
                        {asset.media_type} &middot;{' '}
                        {asset.original_path ? 'Original Archived' : 'Preview Only'}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => void toggleAssetDownload(asset)}
                        className="border border-hairline px-2.5 py-1 text-[10px] uppercase tracking-editorial text-ivory hover:border-copper"
                      >
                        {asset.allow_download ? 'Download On' : 'Download Off'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(asset)}
                        aria-label="Delete media asset"
                        className="text-muted hover:text-copper"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </AdminLayout>
    </>
  );
}
