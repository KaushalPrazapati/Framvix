// @ts-nocheck — Deno Supabase Edge Function runtime
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders, constantTimeEqual, hashPasscode, jsonResponse } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return jsonResponse({ error: 'Authentication required' }, 401);
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const jwt = authHeader.replace('Bearer ', '');
    const { data: userData, error: userErr } = await adminClient.auth.getUser(jwt);
    if (userErr || !userData.user) {
      return jsonResponse({ error: 'Invalid or expired session' }, 401);
    }

    const userId = userData.user.id;
    const body = await req.json();
    const {
      mediaId,
      albumId,
      intent = 'view', // 'view' | 'download_preview' | 'download_original'
      passcode = '',
    } = body as {
      mediaId: string;
      albumId: string;
      intent?: 'view' | 'download_preview' | 'download_original';
      passcode?: string;
    };

    if (!mediaId || !albumId) {
      return jsonResponse({ error: 'mediaId and albumId are required' }, 400);
    }

    // Verify active profile & role
    const [{ data: profile }, { data: roleRow }] = await Promise.all([
      adminClient.from('profiles').select('account_status').eq('id', userId).single(),
      adminClient.from('user_roles').select('role').eq('user_id', userId).single(),
    ]);

    if (!profile || profile.account_status !== 'ACTIVE' || !roleRow) {
      return jsonResponse({ error: 'Account access is disabled' }, 403);
    }

    const role = roleRow.role as 'ADMIN' | 'STAFF' | 'CLIENT';

    const { data: album, error: albumErr } = await adminClient
      .from('albums')
      .select('*, projects(client_id)')
      .eq('id', albumId)
      .single();

    if (albumErr || !album) {
      return jsonResponse({ error: 'Gallery not found' }, 404);
    }

    const { data: media, error: mediaErr } = await adminClient
      .from('media_assets')
      .select('*')
      .eq('id', mediaId)
      .eq('album_id', albumId)
      .single();

    if (mediaErr || !media) {
      return jsonResponse({ error: 'Media asset not found' }, 404);
    }

    let clientId: string | null = null;

    if (role === 'CLIENT') {
      if (!album.is_published) {
        return jsonResponse({ error: 'Gallery is not published' }, 403);
      }
      if (album.expires_at && new Date(album.expires_at) <= new Date()) {
        return jsonResponse({ error: 'Gallery access has expired' }, 403);
      }

      const { data: clientRow } = await adminClient
        .from('clients')
        .select('id, access_enabled')
        .eq('user_id', userId)
        .single();

      if (!clientRow || !clientRow.access_enabled) {
        return jsonResponse({ error: 'Client access disabled' }, 403);
      }
      clientId = clientRow.id;

      // Verify explicit client-gallery assignment or project ownership
      const { data: perm } = await adminClient
        .from('gallery_permissions')
        .select('*')
        .eq('album_id', albumId)
        .eq('client_id', clientId)
        .maybeSingle();

      const ownsProject = album.projects?.client_id === clientId;
      const permActive = perm && perm.can_view && (!perm.expires_at || new Date(perm.expires_at) > new Date());

      if (!permActive && !ownsProject) {
        return jsonResponse({ error: 'You are not authorized for this gallery' }, 403);
      }

      // Optional extra gallery passcode check
      if (album.passcode_hash) {
        const { data: pepper, error: pepperError } = await adminClient.rpc('get_gallery_passcode_pepper');
        if (pepperError || typeof pepper !== 'string' || pepper.length < 32) {
          console.error('Gallery pepper could not be loaded from Vault:', pepperError?.message);
          return jsonResponse({ error: 'Gallery passcode security is not configured. Contact the studio.' }, 503);
        }
        const provided = passcode || req.headers.get('x-gallery-passcode') || '';
        if (typeof provided !== 'string' || provided.trim().length < 8 || provided.trim().length > 128) {
          return jsonResponse({ error: 'Gallery passcode required or incorrect', code: 'PASSCODE_REQUIRED' }, 403);
        }
        const providedHash = await hashPasscode(provided, pepper);
        if (!constantTimeEqual(providedHash, album.passcode_hash)) {
          const { data: attemptRows, error: attemptError } = await adminClient.rpc(
            'consume_gallery_passcode_attempt',
            { p_user_id: userId, p_album_id: albumId }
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
          return jsonResponse({ error: 'Gallery passcode required or incorrect', code: 'PASSCODE_REQUIRED' }, 403);
        }
      }

      // Enforce download permissions
      if (intent === 'download_preview') {
        const allowed = album.allow_individual_download && media.allow_download && (perm ? perm.can_download_preview : true);
        if (!allowed) {
          return jsonResponse({ error: 'Preview download is disabled for this item' }, 403);
        }
      }

      if (intent === 'download_original') {
        const allowed = album.allow_original_download && media.allow_download && (perm ? perm.can_download_original : false);
        if (!allowed) {
          return jsonResponse({ error: 'Original resolution download is not permitted' }, 403);
        }
      }
    }

    const useOriginal = intent === 'download_original' && Boolean(media.original_path);
    const bucket = useOriginal ? 'framvix-originals' : 'framvix-previews';
    const path = useOriginal ? media.original_path : media.preview_path;
    const ttlSeconds = intent === 'view' ? 600 : 120;

    const { data: signed, error: signErr } = await adminClient.storage
      .from(bucket)
      .createSignedUrl(path, ttlSeconds, {
        download: intent !== 'view' ? (media.title || `framvix-${media.id}`) : undefined,
      });

    if (signErr || !signed) {
      return jsonResponse({ error: 'Failed to generate secure signed URL' }, 500);
    }

    if (intent !== 'view') {
      await adminClient.from('download_logs').insert({
        client_id: clientId,
        user_id: userId,
        media_id: mediaId,
        album_id: albumId,
        download_type: intent === 'download_original' ? 'ORIGINAL' : 'PREVIEW',
        metadata: {
          role,
          user_agent: req.headers.get('user-agent') ?? 'unknown',
        },
      });
    }

    return jsonResponse({
      signedUrl: signed.signedUrl,
      expiresInSeconds: ttlSeconds,
      bucket,
    });
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : 'Server error' }, 500);
  }
});
