// @ts-nocheck — Supabase Edge Function runtime
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders, jsonResponse } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return jsonResponse({ error: 'Method not allowed' }, 405);

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    if (!supabaseUrl || !serviceRoleKey) {
      return jsonResponse({ error: 'Access management is not configured.' }, 503);
    }

    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) return jsonResponse({ error: 'Unauthorized' }, 401);

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: callerData, error: authError } = await adminClient.auth.getUser(
      authHeader.slice('Bearer '.length)
    );
    if (authError || !callerData.user) return jsonResponse({ error: 'Invalid session' }, 401);

    const [{ data: callerProfile }, { data: callerRole }] = await Promise.all([
      adminClient.from('profiles').select('account_status').eq('id', callerData.user.id).single(),
      adminClient.from('user_roles').select('role').eq('user_id', callerData.user.id).single(),
    ]);

    if (!callerProfile || callerProfile.account_status !== 'ACTIVE') {
      return jsonResponse({ error: 'Account access is disabled' }, 403);
    }
    if (!callerRole || callerRole.role !== 'ADMIN') {
      return jsonResponse({ error: 'Only Admins may revoke or restore user access' }, 403);
    }

    const body = await req.json().catch(() => null);
    const clientId = typeof body?.clientId === 'string' ? body.clientId : '';
    const requestedUserId = typeof body?.userId === 'string' ? body.userId : '';
    const enabled = body?.enabled;
    if (!clientId || typeof enabled !== 'boolean') {
      return jsonResponse({ error: 'clientId and enabled boolean are required' }, 400);
    }

    const { data: clientRow, error: clientLookupError } = await adminClient
      .from('clients')
      .select('id, user_id, access_enabled')
      .eq('id', clientId)
      .maybeSingle();

    if (clientLookupError) {
      console.error('Client access lookup failed:', clientLookupError.message);
      return jsonResponse({ error: 'Could not verify the client account.' }, 500);
    }
    if (!clientRow) return jsonResponse({ error: 'Client record not found.' }, 404);
    if (!clientRow.user_id) {
      return jsonResponse({ error: 'This client has no linked portal account yet.' }, 409);
    }
    if (requestedUserId && requestedUserId !== clientRow.user_id) {
      return jsonResponse({ error: 'The supplied user does not belong to this client record.' }, 400);
    }

    const userId = clientRow.user_id;
    const previousEnabled = Boolean(clientRow.access_enabled);
    const nextProfileStatus = enabled ? 'ACTIVE' : 'DISABLED';
    const previousProfileStatus = previousEnabled ? 'ACTIVE' : 'DISABLED';

    if (previousEnabled === enabled) {
      return jsonResponse({ success: true, enabled, unchanged: true });
    }

    const { error: authUpdateError } = await adminClient.auth.admin.updateUserById(userId, {
      ban_duration: enabled ? 'none' : '876000h',
    });
    if (authUpdateError) {
      console.error('Auth access update failed:', authUpdateError.message);
      return jsonResponse({ error: 'Supabase Auth could not update this account.' }, 502);
    }

    const { error: profileUpdateError } = await adminClient
      .from('profiles')
      .update({ account_status: nextProfileStatus })
      .eq('id', userId);
    if (profileUpdateError) {
      await adminClient.auth.admin.updateUserById(userId, {
        ban_duration: previousEnabled ? 'none' : '876000h',
      });
      console.error('Profile access update failed:', profileUpdateError.message);
      return jsonResponse({ error: 'Account status could not be saved. The previous access state was restored.' }, 500);
    }

    const { error: clientUpdateError } = await adminClient
      .from('clients')
      .update({ access_enabled: enabled })
      .eq('id', clientId)
      .eq('user_id', userId);
    if (clientUpdateError) {
      await adminClient.from('profiles').update({ account_status: previousProfileStatus }).eq('id', userId);
      await adminClient.auth.admin.updateUserById(userId, {
        ban_duration: previousEnabled ? 'none' : '876000h',
      });
      console.error('Client access update failed:', clientUpdateError.message);
      return jsonResponse({ error: 'Client access could not be saved. The previous access state was restored.' }, 500);
    }

    const { error: auditError } = await adminClient.from('activity_logs').insert({
      actor_user_id: callerData.user.id,
      actor_role: callerRole.role,
      action: enabled ? 'ACCESS_RESTORED' : 'ACCESS_REVOKED',
      entity_type: 'clients',
      entity_id: clientId,
      summary: (enabled ? 'Enabled' : 'Disabled') + ' client portal access',
    });
    if (auditError) {
      console.error('Client access audit log failed:', auditError.message);
      return jsonResponse({
        success: true,
        enabled,
        warning: 'Access changed, but the activity log could not be written.',
      });
    }

    return jsonResponse({ success: true, enabled });
  } catch (err) {
    console.error('Client access change failed:', err);
    return jsonResponse({ error: 'Client access could not be updated.' }, 500);
  }
});
