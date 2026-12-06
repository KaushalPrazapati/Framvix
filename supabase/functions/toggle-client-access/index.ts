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

    if (!callerRole || callerRole.role !== 'ADMIN') {
      return jsonResponse({ error: 'Only Admins may revoke or restore user access' }, 403);
    }

    const { clientId, userId, enabled } = await req.json();
    if (!clientId || typeof enabled !== 'boolean') {
      return jsonResponse({ error: 'clientId and enabled boolean are required' }, 400);
    }

    await adminClient.from('clients').update({ access_enabled: enabled }).eq('id', clientId);

    if (userId) {
      await adminClient
        .from('profiles')
        .update({ account_status: enabled ? 'ACTIVE' : 'DISABLED' })
        .eq('id', userId);

      await adminClient.auth.admin.updateUserById(userId, {
        ban_duration: enabled ? 'none' : '876000h',
      });
    }

    await adminClient.from('activity_logs').insert({
      actor_user_id: callerData.user.id,
      actor_role: callerRole.role,
      action: enabled ? 'ACCESS_RESTORED' : 'ACCESS_REVOKED',
      entity_type: 'clients',
      entity_id: clientId,
      summary: `${enabled ? 'Enabled' : 'Disabled'} client portal access`,
    });

    return jsonResponse({ success: true, enabled });
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : 'Server error' }, 500);
  }
});
