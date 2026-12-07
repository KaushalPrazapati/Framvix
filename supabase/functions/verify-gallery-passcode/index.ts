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
    if (!authHeader) return jsonResponse({ error: 'Unauthorized' }, 401);

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const jwt = authHeader.replace('Bearer ', '');
    const { data: userData } = await adminClient.auth.getUser(jwt);
    if (!userData.user) return jsonResponse({ error: 'Invalid session' }, 401);

    const { albumId, passcode } = await req.json();
    if (!albumId || !passcode) {
      return jsonResponse({ error: 'albumId and passcode are required' }, 400);
    }
    if (typeof passcode !== 'string' || passcode.trim().length < 8 || passcode.trim().length > 128) {
      return jsonResponse({ error: 'Invalid gallery passcode.' }, 400);
    }

    const { data: album } = await adminClient
      .from('albums')
      .select('id, passcode_hash, is_published, expires_at, projects(client_id)')
      .eq('id', albumId)
      .single();

    if (!album) return jsonResponse({ error: 'Gallery not found' }, 404);

    // Verify the account is active before evaluating gallery access.
    const [{ data: profile }, { data: roleRow }] = await Promise.all([
      adminClient.from('profiles').select('account_status').eq('id', userData.user.id).single(),
      adminClient.from('user_roles').select('role').eq('user_id', userData.user.id).single(),
    ]);

    if (!profile || profile.account_status !== 'ACTIVE' || !roleRow) {
      return jsonResponse({ error: 'Account access is disabled' }, 403);
    }

    // Check role / ownership first (passcode never replaces authorization).
    if (roleRow.role === 'CLIENT') {
      const { data: clientRow } = await adminClient
        .from('clients')
        .select('id, access_enabled')
        .eq('user_id', userData.user.id)
        .single();
      if (!clientRow?.access_enabled || !album.is_published || (album.expires_at && new Date(album.expires_at) <= new Date())) {
        return jsonResponse({ error: 'Forbidden' }, 403);
      }
      const { data: perm } = await adminClient
        .from('gallery_permissions')
        .select('can_view')
        .eq('album_id', albumId)
        .eq('client_id', clientRow.id)
        .maybeSingle();
      if (!perm?.can_view && album.projects?.client_id !== clientRow.id) {
        return jsonResponse({ error: 'Forbidden' }, 403);
      }
    }

    if (!album.passcode_hash) {
      return jsonResponse({ verified: true });
    }
    const { data: pepper, error: pepperError } = await adminClient.rpc('get_gallery_passcode_pepper');
    if (pepperError || typeof pepper !== 'string' || pepper.length < 32) {
      console.error('Gallery pepper could not be loaded from Vault:', pepperError?.message);
      return jsonResponse({ error: 'Gallery passcode security is not configured. Contact the studio.' }, 503);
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
          verified: false,
          error: 'Too many incorrect passcode attempts. Try again later.',
          retryAfterSeconds: attempt?.retry_after_seconds ?? 900,
        }, 429);
      }
      return jsonResponse({ verified: false, error: 'Incorrect passcode' }, 403);
    }

    return jsonResponse({ verified: true });
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : 'Server error' }, 500);
  }
});
