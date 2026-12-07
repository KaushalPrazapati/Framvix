import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Mail, Plus, ShieldCheck, ShieldOff, X } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { ClientRow } from '@/types/platform';

export function AdminClientsPage() {
  const { user, role } = useAuth();
  const [clients, setClients] = useState<ClientRow[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ClientRow | null>(null);
  const [fullName, setFullName] = useState('');
  const [partnerName, setPartnerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [notes, setNotes] = useState('');
  const [feedback, setFeedback] = useState('');
  const [modalError, setModalError] = useState('');
  const [saving, setSaving] = useState(false);
  const [busyClientId, setBusyClientId] = useState<string | null>(null);

  const loadClients = useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase
      .from('clients')
      .select('*')
      .order('created_at', { ascending: false });
    setClients((data as ClientRow[]) ?? []);
  }, []);

  useEffect(() => {
    void loadClients();
  }, [loadClients]);

  const openModal = (client?: ClientRow) => {
    if (client) {
      setEditing(client);
      setFullName(client.full_name);
      setPartnerName(client.partner_name ?? '');
      setEmail(client.email);
      setPhone(client.phone ?? '');
      setCity(client.city ?? '');
      setNotes(client.notes ?? '');
    } else {
      setEditing(null);
      setFullName('');
      setPartnerName('');
      setEmail('');
      setPhone('');
      setCity('');
      setNotes('');
    }
    setModalError('');
    setFeedback('');
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    setModalError('');
    setSaving(true);
    const payload = {
      full_name: fullName.trim(),
      partner_name: partnerName.trim() || null,
      email: email.trim().toLowerCase(),
      phone: phone.trim() || null,
      city: city.trim() || null,
      notes: notes.trim() || null,
    };

    const result = editing
      ? await supabase.from('clients').update(payload).eq('id', editing.id)
      : await supabase.from('clients').insert({ ...payload, created_by: user?.id ?? null });

    setSaving(false);
    if (result.error) {
      setModalError(result.error.message);
      return;
    }

    setModalOpen(false);
    setFeedback(editing ? 'Client details updated.' : 'Client created successfully.');
    await loadClients();
  };

  const handleInvite = async (client: ClientRow) => {
    if (!supabase) return;
    setFeedback('');

    const normalizedEmail = client.email.trim().toLowerCase();
    const domain = normalizedEmail.split('@')[1] ?? '';
    const reservedDemoDomain =
      ['example.com', 'example.net', 'example.org', 'example.edu', 'invalid', 'test', 'localhost'].includes(domain) ||
      domain.endsWith('.example') || domain.endsWith('.invalid') || domain.endsWith('.test') || domain.endsWith('.localhost');

    if (reservedDemoDomain) {
      setFeedback('This is a reserved demo email address and cannot receive invitations. Edit this client and enter a real email inbox you can access.');
      return;
    }

    setBusyClientId(client.id);

    if (client.user_id) {
      const { error } = await supabase.auth.resetPasswordForEmail(client.email, {
        redirectTo: `${window.location.origin}/auth/set-password`,
      });
      setBusyClientId(null);
      setFeedback(
        error
          ? `Access link could not be sent: ${error.message}`
          : `A secure password/access link has been sent to ${client.email}.`
      );
      return;
    }

    const { data, error } = await supabase.functions.invoke('invite-client', {
      body: {
        clientId: client.id,
        email: client.email,
        fullName: client.full_name,
        redirectTo: `${window.location.origin}/auth/set-password`,
      },
    });

    setBusyClientId(null);
    if (error || !data?.success) {
      let message = data?.error ?? error?.message ?? 'The invitation could not be sent.';
      const functionError = error as (typeof error & { context?: Response }) | null;
      if (functionError?.context instanceof Response) {
        const responseBody = await functionError.context.clone().json().catch(() => null);
        if (typeof responseBody?.error === 'string') message = responseBody.error;
      }
      setFeedback(`Invitation error: ${message}`);
    } else {
      setFeedback(`Portal invitation email sent to ${client.email}.`);
      await loadClients();
    }
  };

  const handleToggleAccess = async (client: ClientRow) => {
    if (!supabase) return;
    if (role !== 'ADMIN') {
      setFeedback('Only Admins may revoke or restore portal access.');
      return;
    }

    setBusyClientId(client.id);
    const { data, error } = await supabase.functions.invoke('toggle-client-access', {
      body: {
        clientId: client.id,
        userId: client.user_id,
        enabled: !client.access_enabled,
      },
    });
    setBusyClientId(null);

    if (error || !data?.success) {
      setFeedback(error?.message ?? data?.error ?? 'Client access could not be updated.');
    } else {
      setFeedback(
        `${client.full_name}'s portal access is now ${!client.access_enabled ? 'ACTIVE' : 'DISABLED'}.`
      );
      await loadClients();
    }
  };

  return (
    <>
      <SEO title="Clients — Admin | FRAMVIX Studio" description="Manage wedding clients and portal invitations." path="/admin/clients" />

      <AdminLayout>
        <div className="flex flex-col justify-between gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="text-[11px] uppercase tracking-widest2 text-copper">Client Roster</span>
            <h1 className="mt-2 font-serif text-4xl font-light text-ivory">Clients &amp; Access.</h1>
          </div>
          <button
            type="button"
            onClick={() => openModal()}
            className="inline-flex items-center gap-2 border border-copper bg-copper px-5 py-3 text-xs font-medium uppercase tracking-editorial text-void"
          >
            <Plus className="h-4 w-4" />
            <span>Add Client</span>
          </button>
        </div>

        {feedback && (
          <div className="mt-6 border border-copper/50 bg-charcoal p-4 text-xs text-ivory">
            {feedback}
          </div>
        )}

        {clients.length === 0 ? (
          <div className="mt-6 fvx-empty-state">
            <div className="max-w-lg">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#d6a36d]/20 bg-[#d6a36d]/[0.08] text-[#e6b987]"><Plus className="h-6 w-6" /></span>
              <h2 className="mt-5 font-serif text-3xl font-light text-white">Your first client starts here.</h2>
              <p className="mt-3 text-sm leading-relaxed text-white/50">Create a client record with their real email address, then send a secure portal invitation when the booking is ready.</p>
              <button type="button" onClick={() => openModal()} className="fvx-button-primary mt-6">Add first client <Plus className="h-4 w-4" /></button>
            </div>
          </div>
        ) : (
          <>
          <div className="mt-6 hidden overflow-x-auto border border-hairline sm:block">
          <table className="w-full min-w-[760px] border-collapse text-left text-xs">
            <thead className="border-b border-hairline bg-charcoal uppercase tracking-editorial text-copper">
              <tr>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Email &amp; Phone</th>
                <th className="px-4 py-3">Portal Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline bg-void">
              {clients.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-4">
                    <p className="font-medium text-ivory">
                      {c.full_name}
                      {c.partner_name ? ` & ${c.partner_name}` : ''}
                    </p>
                    <p className="text-muted">{c.city || 'Location TBD'}</p>
                  </td>
                  <td className="px-4 py-4">
                    <p className="text-ivory">{c.email}</p>
                    <p className="text-muted">{c.phone || '-'}</p>
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`border px-2.5 py-1 text-[10px] uppercase tracking-editorial ${
                        c.access_enabled
                          ? 'border-copper/40 text-copper'
                          : 'border-hairline text-muted'
                      }`}
                    >
                      {c.user_id ? (c.access_enabled ? 'Active' : 'Revoked') : 'Not Invited'}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => openModal(c)}
                        className="text-ivory underline decoration-copper/60 underline-offset-4"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleInvite(c)}
                        disabled={busyClientId === c.id}
                        className="inline-flex items-center gap-1 text-copper hover:text-ivory"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        <span>{busyClientId === c.id ? 'Working…' : c.user_id ? 'Resend Access Link' : 'Invite'}</span>
                      </button>
                      {role === 'ADMIN' && c.user_id && (
                        <button
                          type="button"
                          onClick={() => void handleToggleAccess(c)}
                          disabled={busyClientId === c.id}
                          className="inline-flex items-center gap-1 text-muted hover:text-ivory"
                        >
                          {c.access_enabled ? (
                            <>
                              <ShieldOff className="h-3.5 w-3.5" />
                              <span>Revoke</span>
                            </>
                          ) : (
                            <>
                              <ShieldCheck className="h-3.5 w-3.5 text-copper" />
                              <span>Restore</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
          <div className="mt-6 space-y-3 sm:hidden">
            {clients.map((client) => (
              <article key={client.id} className="rounded-2xl border border-white/[0.09] bg-white/[0.025] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      {client.full_name}{client.partner_name ? ` & ${client.partner_name}` : ''}
                    </p>
                    <p className="mt-1 truncate text-xs text-white/50">{client.email}</p>
                    <p className="mt-1 text-xs text-white/35">{client.phone || 'No phone'} · {client.city || 'Location TBD'}</p>
                  </div>
                  <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider ${client.user_id ? client.access_enabled ? 'border-emerald-400/25 bg-emerald-400/[0.06] text-emerald-200' : 'border-red-400/25 bg-red-400/[0.06] text-red-200' : 'border-white/10 bg-white/[0.035] text-white/45'}`}>
                    {client.user_id ? client.access_enabled ? 'Active' : 'Revoked' : 'Not invited'}
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-white/[0.08] pt-3 text-xs">
                  <button type="button" onClick={() => openModal(client)} className="font-semibold text-white/70 underline decoration-[#d6a36d]/50 underline-offset-4">Edit</button>
                  <button type="button" disabled={busyClientId === client.id} onClick={() => void handleInvite(client)} className="font-semibold text-[#edc08d] disabled:opacity-50">
                    {busyClientId === client.id ? 'Working…' : client.user_id ? 'Resend access link' : 'Invite client'}
                  </button>
                  {role === 'ADMIN' && client.user_id && (
                    <button type="button" disabled={busyClientId === client.id} onClick={() => void handleToggleAccess(client)} className="font-semibold text-white/45 disabled:opacity-50">
                      {client.access_enabled ? 'Revoke access' : 'Restore access'}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
          </>
        )}

        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto overscroll-contain bg-void/90 px-3 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm sm:items-center sm:px-6 sm:py-6">
            <form
              onSubmit={handleSave}
              className="my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-2xl border border-hairline bg-charcoal p-4 shadow-2xl sm:max-h-[calc(100dvh-3rem)] sm:rounded-3xl sm:p-7"
            >
              <div className="flex items-center justify-between border-b border-hairline pb-4">
                <h2 className="font-serif text-2xl text-ivory">
                  {editing ? 'Edit Client' : 'Create Client'}
                </h2>
                <button type="button" onClick={() => setModalOpen(false)}>
                  <X className="h-4 w-4 text-muted" />
                </button>
              </div>

              {modalError && <p role="alert" className="mt-5 rounded-xl border border-red-400/25 bg-red-400/[0.06] p-3 text-xs text-red-200">{modalError}</p>}
              <div className="mt-5 space-y-4">
                <div>
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Primary Client Name *
                  </label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  />
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Partner Name
                  </label>
                  <input
                    value={partnerName}
                    onChange={(e) => setPartnerName(e.target.value)}
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  />
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] uppercase tracking-editorial text-muted">
                      Phone
                    </label>
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] uppercase tracking-editorial text-muted">
                      City
                    </label>
                    <input
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Notes
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="border border-hairline px-4 py-2 text-xs uppercase tracking-editorial text-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="fvx-button-primary !min-h-0 !px-5 !py-2.5 !text-xs disabled:cursor-wait disabled:opacity-50"
                >
                  {saving ? 'Saving…' : 'Save Client'}
                </button>
              </div>
            </form>
          </div>
        )}
      </AdminLayout>
    </>
  );
}
