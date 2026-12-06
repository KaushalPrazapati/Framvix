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
    const pepper = Deno.env.get('GALLERY_PASSCODE_PEPPER') ?? '';

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) return jsonResponse({ error: 'Unauthorized' }, 401);

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const jwt = authHeader.replace('Bearer ', '');
    const { data: caller } = await adminClient.auth.getUser(jwt);
    if (!caller.user) return jsonResponse({ error: 'Invalid session' }, 401);

    const { data: profile } = await adminClient
      .from('profiles')
      .select('account_status')
      .eq('id', caller.user.id)
      .single();

    if (!profile || profile.account_status !== 'ACTIVE') {
      return jsonResponse({ error: 'Account access is disabled' }, 403);
    }

    const { data: roleRow } = await adminClient
      .from('user_roles')
      .select('role')
      .eq('user_id', caller.user.id)
      .single();

    if (!roleRow || !['ADMIN', 'STAFF'].includes(roleRow.role)) {
      return jsonResponse({ error: 'Forbidden' }, 403);
    }

    const { albumId, passcode, hint } = await req.json();
    if (!albumId) return jsonResponse({ error: 'albumId is required' }, 400);

    if (passcode && passcode.trim().length > 0 && pepper.length < 32) {
      return jsonResponse({ error: 'GALLERY_PASSCODE_PEPPER must be configured as a random secret of at least 32 characters.' }, 503);
    }

    const passcode_hash = passcode && passcode.trim().length > 0
      ? await hashPasscode(passcode, pepper)
      : null;

    const { error } = await adminClient
      .from('albums')
      .update({
        passcode_hash,
        passcode_hint: passcode_hash ? (hint ?? null) : null,
      })
      .eq('id', albumId);

    if (error) return jsonResponse({ error: error.message }, 400);

    return jsonResponse({ success: true, hasPasscode: Boolean(passcode_hash) });
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : 'Server error' }, 500);
  }
});
