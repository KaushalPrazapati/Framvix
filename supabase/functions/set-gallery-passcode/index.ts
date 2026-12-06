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
    if (passcode && typeof passcode === 'string' && passcode.trim().length > 0 && passcode.trim().length < 8) {
      return jsonResponse({ error: 'Gallery passcodes must contain at least 8 characters.' }, 400);
    }
    if (passcode && typeof passcode === 'string' && passcode.trim().length > 128) {
      return jsonResponse({ error: 'Gallery passcodes cannot exceed 128 characters.' }, 400);
    }

    let passcode_hash: string | null = null;
    if (passcode && passcode.trim().length > 0) {
      const { data: pepper, error: pepperError } = await adminClient.rpc('get_gallery_passcode_pepper');
      if (pepperError || typeof pepper !== 'string' || pepper.length < 32) {
        console.error('Gallery pepper could not be loaded from Vault:', pepperError?.message);
        return jsonResponse({ error: 'Gallery passcode security is not configured. Contact the studio.' }, 503);
      }
      passcode_hash = await hashPasscode(passcode, pepper);
    }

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
