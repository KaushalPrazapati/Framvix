// @ts-nocheck — Deno Supabase Edge Function runtime
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders, jsonResponse } from '../_shared/cors.ts';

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
    const { data: callerData } = await adminClient.auth.getUser(jwt);
    if (!callerData.user) return jsonResponse({ error: 'Invalid session' }, 401);

    const [{ data: callerProfile }, { data: callerRole }] = await Promise.all([
      adminClient.from('profiles').select('account_status').eq('id', callerData.user.id).single(),
      adminClient.from('user_roles').select('role').eq('user_id', callerData.user.id).single(),
    ]);

    if (!callerProfile || callerProfile.account_status !== 'ACTIVE') {
      return jsonResponse({ error: 'Account access is disabled' }, 403);
    }

    if (!callerRole || !['ADMIN', 'STAFF'].includes(callerRole.role)) {
      return jsonResponse({ error: 'Only Admin or Staff can invite clients' }, 403);
    }

    const { clientId, email, fullName, redirectTo } = await req.json();
    if (!clientId || !email || typeof email !== 'string') {
      return jsonResponse({ error: 'clientId and a valid email are required' }, 400);
    }

    const normalizedEmail = email.trim().toLowerCase();
    const { data: clientRow, error: clientLookupError } = await adminClient
      .from('clients')
      .select('id, email, user_id')
      .eq('id', clientId)
      .single();

    if (clientLookupError || !clientRow) {
      return jsonResponse({ error: 'Client record not found' }, 404);
    }
    if (clientRow.user_id) {
      return jsonResponse({ error: 'This client already has a portal account' }, 409);
    }
    if (clientRow.email.trim().toLowerCase() !== normalizedEmail) {
      return jsonResponse({ error: 'Invitation email must match the client record email' }, 400);
    }

    const { data: inviteData, error: inviteErr } = await adminClient.auth.admin.inviteUserByEmail(
      normalizedEmail,
      {
        data: { full_name: fullName ?? clientRow.email, role: 'CLIENT' },
        redirectTo: redirectTo || undefined,
      }
    );

    if (inviteErr || !inviteData.user) {
      return jsonResponse({ error: inviteErr?.message ?? 'Invitation failed' }, 400);
    }

    const invitedUserId = inviteData.user.id;

    const { error: clientUpdateError } = await adminClient
      .from('clients')
      .update({
        user_id: invitedUserId,
        access_enabled: true,
        invited_at: new Date().toISOString(),
      })
      .eq('id', clientId);

    if (clientUpdateError) {
      // Keep an orphaned Auth invitation from becoming an untracked portal account.
      await adminClient.auth.admin.deleteUser(invitedUserId);
      return jsonResponse({ error: 'Invitation was created but client linking failed. Please retry.' }, 500);
    }

    await adminClient.from('activity_logs').insert({
      actor_user_id: callerData.user.id,
      actor_role: callerRole.role,
      action: 'CLIENT_INVITED',
      entity_type: 'clients',
      entity_id: clientId,
      summary: `Sent portal invitation to ${email}`,
    });

    return jsonResponse({ success: true, userId: invitedUserId });
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : 'Server error' }, 500);
  }
});
