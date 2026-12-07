// @ts-nocheck — Supabase Edge Function runtime
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { Zip, ZipPassThrough } from 'npm:fflate@0.8.2';
import {
  corsHeaders,
  constantTimeEqual,
  hashPasscode,
  jsonResponse,
} from '../_shared/cors.ts';

const MAX_ARCHIVE_BYTES = 200 * 1024 * 1024;
const MAX_ARCHIVE_FILES = 200;

function safeName(value: string, fallback: string): string {
  const cleaned = value
    .normalize('NFKD')
    .replace(/[^a-zA-Z0-9._ -]/g, '')
    .replace(/[. ]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
  return cleaned || fallback;
}

function extensionForMime(mimeType: string | null, path: string): string {
  const fromPath = path.split('/').pop()?.match(/\.([a-zA-Z0-9]{1,8})$/)?.[1];
  if (fromPath) return fromPath.toLowerCase();
  const extensions: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/avif': 'avif',
    'image/tiff': 'tif',
    'video/mp4': 'mp4',
    'video/quicktime': 'mov',
  };
  return extensions[mimeType ?? ''] ?? 'bin';
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    if (!supabaseUrl || !serviceRoleKey) {
      return jsonResponse({ error: 'Storage service is not configured.' }, 503);
    }

    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return jsonResponse({ error: 'Authentication required.' }, 401);
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const jwt = authHeader.slice('Bearer '.length);
    const { data: userData, error: authError } = await adminClient.auth.getUser(jwt);
    if (authError || !userData.user) {
      return jsonResponse({ error: 'Invalid or expired session.' }, 401);
    }

    const [{ data: profile }, { data: roleRow }] = await Promise.all([
      adminClient.from('profiles').select('account_status').eq('id', userData.user.id).single(),
      adminClient.from('user_roles').select('role').eq('user_id', userData.user.id).single(),
    ]);

    if (!profile || profile.account_status !== 'ACTIVE' || !roleRow) {
      return jsonResponse({ error: 'Account access is disabled.' }, 403);
    }

    const role = roleRow.role as 'ADMIN' | 'STAFF' | 'CLIENT';
    if (!['ADMIN', 'STAFF', 'CLIENT'].includes(role)) {
      return jsonResponse({ error: 'Forbidden.' }, 403);
    }

    const body = await req.json();
    const albumId = typeof body.albumId === 'string' ? body.albumId : '';
    const passcode = typeof body.passcode === 'string' ? body.passcode : '';
    if (!albumId) return jsonResponse({ error: 'albumId is required.' }, 400);

    const { data: album, error: albumError } = await adminClient
      .from('albums')
      .select('id, title, is_published, expires_at, allow_album_download, allow_original_download, passcode_hash, projects(client_id)')
      .eq('id', albumId)
      .maybeSingle();

    if (albumError || !album) return jsonResponse({ error: 'Gallery not found.' }, 404);
    if (!album.allow_album_download) {
      return jsonResponse({ error: 'Album downloads are disabled for this gallery.' }, 403);
    }

    let clientId: string | null = null;
    let permission: { can_view: boolean; can_download_album: boolean; can_download_original: boolean; expires_at: string | null } | null = null;
    let ownsProject = false;

    if (role === 'CLIENT') {
      const { data: clientRow, error: clientLookupError } = await adminClient
        .from('clients')
        .select('id, access_enabled')
        .eq('user_id', userData.user.id)
        .maybeSingle();

      if (clientLookupError) {
        console.error('Client gallery access lookup failed:', clientLookupError.message);
        return jsonResponse({ error: 'Could not verify client gallery access.' }, 500);
      }
      if (!clientRow?.access_enabled) {
        return jsonResponse({ error: 'Client portal access is disabled.' }, 403);
      }

      clientId = clientRow.id;
      const { data: permissionRow, error: permissionLookupError } = await adminClient
        .from('gallery_permissions')
        .select('can_view, can_download_album, can_download_original, expires_at')
        .eq('album_id', albumId)
        .eq('client_id', clientRow.id)
        .maybeSingle();

      if (permissionLookupError) {
        console.error('Client gallery permission lookup failed:', permissionLookupError.message);
        return jsonResponse({ error: 'Could not verify gallery download permissions.' }, 500);
      }

      permission = permissionRow;
      ownsProject = album.projects?.client_id === clientRow.id;

      if (
        !album.is_published ||
        (album.expires_at && new Date(album.expires_at) <= new Date())
      ) {
        return jsonResponse({ error: 'This gallery is not available.' }, 403);
      }

      if (
        !ownsProject &&
        (!permission?.can_view || (permission.expires_at && new Date(permission.expires_at) <= new Date()))
      ) {
        return jsonResponse({ error: 'You are not authorized for this gallery.' }, 403);
      }

      if (permission && !permission.can_download_album) {
        return jsonResponse({ error: 'Album download permission has not been granted.' }, 403);
      }

      if (album.passcode_hash) {
        if (passcode.trim().length < 8 || passcode.trim().length > 128) {
          return jsonResponse({ error: 'Gallery passcode required or incorrect.', code: 'PASSCODE_REQUIRED' }, 403);
        }
        const { data: pepper, error: pepperError } = await adminClient.rpc('get_gallery_passcode_pepper');
        if (pepperError || typeof pepper !== 'string' || pepper.length < 32) {
          console.error('Gallery pepper could not be loaded from Vault:', pepperError?.message);
          return jsonResponse({ error: 'Gallery passcode security is unavailable.' }, 503);
        }
        const candidateHash = await hashPasscode(passcode, pepper);
        if (!constantTimeEqual(candidateHash, album.passcode_hash)) {
          const { data: attemptRows, error: attemptError } = await adminClient.rpc(
            'consume_gallery_passcode_attempt',
            { p_user_id: userData.user.id, p_album_id: albumId }
          );
          if (attemptError) {
            console.error('Passcode attempt limiter failed:', attemptError.message);
            return jsonResponse({ error: 'Gallery passcode verification is temporarily unavailable.' }, 503);
          }
          const attempt = Array.isArray(attemptRows) ? attemptRows[0] : attemptRows;
          if (!attempt?.allowed) {
            return jsonResponse({
              error: 'Too many incorrect passcode attempts. Try again later.',
              retryAfterSeconds: attempt?.retry_after_seconds ?? 900,
            }, 429);
          }
          return jsonResponse({ error: 'Gallery passcode required or incorrect.', code: 'PASSCODE_REQUIRED' }, 403);
        }
      }
    }

    const { data: mediaRows, error: mediaError } = await adminClient
      .from('media_assets')
      .select('id, title, caption, media_type, preview_path, original_path, mime_type, file_size_bytes, sort_order, allow_download')
      .eq('album_id', albumId)
      .eq('allow_download', true)
      .order('sort_order', { ascending: true });

    if (mediaError) return jsonResponse({ error: 'Could not load gallery media.' }, 500);
    const assets = mediaRows ?? [];
    if (assets.length === 0) return jsonResponse({ error: 'There are no downloadable media items in this gallery.' }, 404);
    if (assets.length > MAX_ARCHIVE_FILES) {
      return jsonResponse({ error: `This gallery has more than ${MAX_ARCHIVE_FILES} downloadable items. Please download selected items individually.` }, 413);
    }

    const canDownloadOriginal =
      album.allow_original_download &&
      (role !== 'CLIENT' || (permission ? permission.can_download_original : ownsProject));

    const planned = assets.map((asset) => {
      const useOriginal = canDownloadOriginal && Boolean(asset.original_path);
      const bucket = useOriginal ? 'framvix-originals' : 'framvix-previews';
      const path = useOriginal ? asset.original_path : asset.preview_path;
      return { asset, bucket, path };
    });

    const estimatedBytes = planned.reduce(
      (total, item) => total + Math.max(0, Number(item.asset.file_size_bytes ?? 0)),
      0,
    );
    if (estimatedBytes > MAX_ARCHIVE_BYTES) {
      return jsonResponse({
        error: 'This album is larger than the 200 MB ZIP limit. Please use individual downloads or ask the studio for a separate export.',
        code: 'ARCHIVE_TOO_LARGE',
      }, 413);
    }

    const { error: logError } = await adminClient.from('download_logs').insert({
      client_id: clientId,
      user_id: userData.user.id,
      media_id: null,
      album_id: albumId,
      download_type: 'ALBUM_BUNDLE',
      metadata: {
        role,
        asset_count: assets.length,
        estimated_bytes: estimatedBytes,
        includes_originals: canDownloadOriginal,
        user_agent: req.headers.get('user-agent') ?? 'unknown',
      },
    });
    if (logError) {
      console.error('Album download audit log failed:', logError.message);
      return jsonResponse({ error: 'Could not record the album download. Please retry.' }, 500);
    }

    const archiveName = safeName(album.title, 'framvix-gallery');
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const zip = new Zip((error, chunk, final) => {
          if (error) {
            controller.error(error);
            return;
          }
          if (chunk?.length) controller.enqueue(chunk);
          if (final) controller.close();
        });

        try {
          for (let index = 0; index < planned.length; index += 1) {
            const item = planned[index];
            const signedResult = await adminClient.storage
              .from(item.bucket)
              .createSignedUrl(item.path, 120);

            if (signedResult.error || !signedResult.data?.signedUrl) {
              throw new Error(`Could not prepare media item ${index + 1} for export.`);
            }

            const mediaResponse = await fetch(signedResult.data.signedUrl, { cache: 'no-store' });
            if (!mediaResponse.ok || !mediaResponse.body) {
              throw new Error(`Could not fetch media item ${index + 1} for export.`);
            }

            const fileTitle = safeName(item.asset.title ?? '', `frame-${index + 1}`);
            const extension = extensionForMime(item.asset.mime_type, item.path);
            const entryName = `${archiveName}/${String(index + 1).padStart(3, '0')}-${fileTitle}-${item.asset.id.slice(0, 8)}.${extension}`;
            const zipFile = new ZipPassThrough(entryName);
            zip.add(zipFile);

            const reader = mediaResponse.body.getReader();
            try {
              while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                if (value?.length) zipFile.push(value, false);
              }
              zipFile.push(new Uint8Array(0), true);
            } finally {
              reader.releaseLock();
            }
          }

          zip.end();
        } catch (error) {
          controller.error(error);
        }
      },
    });

    const downloadName = `${archiveName}-gallery.zip`;
    return new Response(stream, {
      status: 200,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${downloadName}"`,
        'Cache-Control': 'no-store, private',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    console.error('Album ZIP download failed:', error);
    return jsonResponse({ error: error instanceof Error ? error.message : 'Album download failed.' }, 500);
  }
});
