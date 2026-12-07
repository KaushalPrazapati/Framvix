// @ts-nocheck — Deno Supabase Edge Function runtime
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders, hashPasscode, jsonResponse } from '../_shared/cors.ts';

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
    const { data: caller } = await adminClient.auth.getUser(jwt);
    if (!caller.user) return jsonResponse({ error: 'Invalid session' }, 401);

    const [{ data: profile }, { data: roleRow }] = await Promise.all([
      adminClient.from('profiles').select('account_status').eq('id', caller.user.id).single(),
      adminClient.from('user_roles').select('role').eq('user_id', caller.user.id).single(),
    ]);

    if (!profile || profile.account_status !== 'ACTIVE') {
      return jsonResponse({ error: 'Account access is disabled' }, 403);
    }
    if (!roleRow || !['ADMIN', 'STAFF'].includes(roleRow.role)) {
      return jsonResponse({ error: 'Forbidden' }, 403);
    }

    const body = await req.json();
    const { albumId, passcode, hint, clearPasscode = false } = body;
    if (!albumId) return jsonResponse({ error: 'albumId is required' }, 400);

    const hasNewPasscode = typeof passcode === 'string' && passcode.trim().length > 0;
    if (hasNewPasscode && passcode.trim().length < 8) {
      return jsonResponse({ error: 'Gallery passcodes must contain at least 8 characters.' }, 400);
    }
    if (hasNewPasscode && passcode.trim().length > 128) {
      return jsonResponse({ error: 'Gallery passcodes cannot exceed 128 characters.' }, 400);
    }

    const updates: { passcode_hash?: string | null; passcode_hint?: string | null } = {};

    if (clearPasscode === true) {
      updates.passcode_hash = null;
      updates.passcode_hint = null;
    } else if (hasNewPasscode) {
      const { data: pepper, error: pepperError } = await adminClient.rpc('get_gallery_passcode_pepper');
      if (pepperError || typeof pepper !== 'string' || pepper.length < 32) {
        console.error('Gallery pepper could not be loaded from Vault:', pepperError?.message);
        return jsonResponse({ error: 'Gallery passcode security is not configured. Contact the studio.' }, 503);
      }
      updates.passcode_hash = await hashPasscode(passcode, pepper);
      updates.passcode_hint = typeof hint === 'string' && hint.trim() ? hint.trim().slice(0, 120) : null;
    } else if (Object.prototype.hasOwnProperty.call(body, 'hint')) {
      // An unchanged passcode can keep its hash while the owner edits only the hint.
      updates.passcode_hint = typeof hint === 'string' && hint.trim() ? hint.trim().slice(0, 120) : null;
    }

    let currentPasscodeHash: string | null = null;
    if (Object.keys(updates).length > 0) {
      const { data: updatedAlbum, error } = await adminClient
        .from('albums')
        .update(updates)
        .eq('id', albumId)
        .select('passcode_hash')
        .maybeSingle();
      if (error) return jsonResponse({ error: error.message }, 400);
      if (!updatedAlbum) return jsonResponse({ error: 'Gallery not found' }, 404);
      currentPasscodeHash = updatedAlbum.passcode_hash;
    } else {
      const { data: album, error } = await adminClient
        .from('albums')
        .select('passcode_hash')
        .eq('id', albumId)
        .maybeSingle();
      if (error || !album) return jsonResponse({ error: 'Gallery not found' }, 404);
      currentPasscodeHash = album.passcode_hash;
    }

    return jsonResponse({ success: true, hasPasscode: Boolean(currentPasscodeHash) });
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : 'Server error' }, 500);
  }
});
