import { useCallback, useEffect, useState } from 'react';
import { SEO } from '@/components/SEO';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { GrievanceRow, PrivacyRequestRow } from '@/types/platform';

export function AdminDataRequestsPage() {
  const { user, role } = useAuth();
  const [requests, setRequests] = useState<PrivacyRequestRow[]>([]);
  const [grievances, setGrievances] = useState<GrievanceRow[]>([]);
  const [activeTab, setActiveTab] = useState<'REQUESTS' | 'GRIEVANCES'>('REQUESTS');

  const load = useCallback(async () => {
    if (!supabase) return;
    const [rRes, gRes] = await Promise.all([
      supabase.from('privacy_requests').select('*').order('created_at', { ascending: false }),
      supabase.from('grievance_requests').select('*').order('created_at', { ascending: false }),
    ]);
    setRequests((rRes.data as PrivacyRequestRow[]) ?? []);
    setGrievances((gRes.data as GrievanceRow[]) ?? []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const updateRequest = async (
    req: PrivacyRequestRow,
    patch: Partial<PrivacyRequestRow>
  ) => {
    if (!supabase) return;
    const completedAt =
      patch.status === 'COMPLETED' ? new Date().toISOString() : req.completed_at;
    await supabase
      .from('privacy_requests')
      .update({ ...patch, completed_at: completedAt })
      .eq('id', req.id);

    await supabase.from('activity_logs').insert({
      actor_user_id: user?.id ?? null,
      actor_role: role,
      action: 'PRIVACY_REQUEST_UPDATED',
      entity_type: 'privacy_requests',
      entity_id: req.id,
      summary: `Updated ${req.reference_number} (${patch.status ?? req.status})`,
    });

    await load();
  };

  const updateGrievance = async (g: GrievanceRow, patch: Partial<GrievanceRow>) => {
    if (!supabase) return;
    const resolvedAt =
      patch.status === 'RESOLVED' || patch.status === 'CLOSED'
        ? new Date().toISOString()
        : g.resolved_at;
    await supabase
      .from('grievance_requests')
      .update({ ...patch, resolved_at: resolvedAt })
      .eq('id', g.id);
    await load();
  };

  return (
    <>
      <SEO title="Data Requests & Grievances — Admin | FRAMVIX Studio" description="Review DPDP data principal rights and grievance queue." path="/admin/data-requests" />

      <AdminLayout>
        <div className="border-b border-hairline pb-6">
          <span className="text-[11px] uppercase tracking-widest2 text-copper">
            DPDP Rights Queue
          </span>
          <h1 className="mt-2 font-serif text-4xl font-light text-ivory">
            Data Requests &amp; Grievances.
          </h1>
        </div>

        <div className="mt-6 flex gap-5 border-b border-hairline pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('REQUESTS')}
            className={`text-xs uppercase tracking-editorial ${
              activeTab === 'REQUESTS' ? 'text-copper' : 'text-muted hover:text-ivory'
            }`}
          >
            Data Principal Requests ({requests.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('GRIEVANCES')}
            className={`text-xs uppercase tracking-editorial ${
              activeTab === 'GRIEVANCES' ? 'text-copper' : 'text-muted hover:text-ivory'
            }`}
          >
            Grievances ({grievances.length})
          </button>
        </div>

        {activeTab === 'REQUESTS' ? (
          <div className="mt-6 space-y-5">
            {requests.length === 0 ? (
              <p className="text-sm text-muted">No privacy requests submitted yet.</p>
            ) : (
              requests.map((req) => (
                <article key={req.id} className="border border-hairline bg-charcoal/40 p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="font-mono text-xs text-copper">{req.reference_number}</span>
                      <h2 className="mt-1 font-serif text-2xl text-ivory">
                        {req.requester_name} &middot; {req.request_type}
                      </h2>
                      <p className="text-xs text-muted">{req.requester_email}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <label className="flex items-center gap-2 text-xs text-ivory">
                        <input
                          type="checkbox"
                          checked={req.identity_verified}
                          onChange={(e) =>
                            void updateRequest(req, { identity_verified: e.target.checked })
                          }
                          className="accent-[#C98245]"
                        />
                        <span>Identity Verified</span>
                      </label>

                      <select
                        value={req.status}
                        onChange={(e) =>
                          void updateRequest(req, {
                            status: e.target.value as PrivacyRequestRow['status'],
                          })
                        }
                        className="border border-hairline bg-void px-3 py-1.5 text-xs text-ivory"
                      >
                        {[
                          'SUBMITTED',
                          'IDENTITY_VERIFICATION',
                          'IN_REVIEW',
                          'ADDITIONAL_INFO_REQUIRED',
                          'COMPLETED',
                          'REJECTED_RETENTION_REQUIRED',
                        ].map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <p className="mt-4 text-xs leading-relaxed text-ivory/90">{req.details}</p>

                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      defaultValue={req.internal_notes ?? ''}
                      onBlur={(e) => void updateRequest(req, { internal_notes: e.target.value })}
                      placeholder="Internal review notes (auto-saves on blur)"
                      className="border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                    />
                    <input
                      defaultValue={req.resolution_reason ?? ''}
                      onBlur={(e) => void updateRequest(req, { resolution_reason: e.target.value })}
                      placeholder="Resolution / statutory retention justification"
                      className="border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                    />
                  </div>
                </article>
              ))
            )}
          </div>
        ) : (
          <div className="mt-6 space-y-5">
            {grievances.length === 0 ? (
              <p className="text-sm text-muted">No grievances filed yet.</p>
            ) : (
              grievances.map((g) => (
                <article key={g.id} className="border border-hairline bg-charcoal/40 p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="font-mono text-xs text-copper">{g.reference_number}</span>
                      <h2 className="mt-1 font-serif text-2xl text-ivory">{g.subject}</h2>
                      <p className="text-xs text-muted">
                        {g.complainant_name} ({g.complainant_email})
                      </p>
                    </div>

                    <select
                      value={g.status}
                      onChange={(e) =>
                        void updateGrievance(g, { status: e.target.value as GrievanceRow['status'] })
                      }
                      className="border border-hairline bg-void px-3 py-1.5 text-xs text-ivory"
                    >
                      {['OPEN', 'ACKNOWLEDGED', 'INVESTIGATING', 'RESOLVED', 'CLOSED'].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <p className="mt-3 text-xs text-ivory/90">{g.description}</p>
                  <input
                    defaultValue={g.resolution_notes ?? ''}
                    onBlur={(e) => void updateGrievance(g, { resolution_notes: e.target.value })}
                    placeholder="Resolution notes (auto-saves on blur)"
                    className="mt-4 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  />
                </article>
              ))
            )}
          </div>
        )}
      </AdminLayout>
    </>
  );
}
