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

    const { data: callerRole } = await adminClient
      .from('user_roles')
      .select('role')
      .eq('user_id', callerData.user.id)
      .single();

    if (!callerRole || !['ADMIN', 'STAFF'].includes(callerRole.role)) {
      return jsonResponse({ error: 'Only Admin or Staff can invite clients' }, 403);
    }

    const { clientId, email, fullName, redirectTo } = await req.json();
    if (!clientId || !email) {
      return jsonResponse({ error: 'clientId and email are required' }, 400);
    }

    const { data: inviteData, error: inviteErr } = await adminClient.auth.admin.inviteUserByEmail(
      email.trim().toLowerCase(),
      {
        data: { full_name: fullName ?? '', role: 'CLIENT' },
        redirectTo: redirectTo || undefined,
      }
    );

    if (inviteErr || !inviteData.user) {
      return jsonResponse({ error: inviteErr?.message ?? 'Invitation failed' }, 400);
    }

    const invitedUserId = inviteData.user.id;

    await adminClient
      .from('clients')
      .update({
        user_id: invitedUserId,
        access_enabled: true,
        invited_at: new Date().toISOString(),
      })
      .eq('id', clientId);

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
