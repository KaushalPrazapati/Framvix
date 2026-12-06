import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Plus, X } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { BookingRow, ClientRow, ProjectRow } from '@/types/platform';

export function AdminProjectsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [clients, setClients] = useState<ClientRow[]>([]);
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [formError, setFormError] = useState('');

  const [title, setTitle] = useState('');
  const [eventType, setEventType] = useState('Wedding');
  const [eventDate, setEventDate] = useState('');
  const [location, setLocation] = useState('');
  const [clientId, setClientId] = useState('');
  const [bookingId, setBookingId] = useState('');
  const [status, setStatus] = useState<ProjectRow['status']>('PLANNING');
  const [description, setDescription] = useState('');

  const load = useCallback(async () => {
    if (!supabase) return;
    const [pRes, cRes, bRes] = await Promise.all([
      supabase.from('projects').select('*').order('created_at', { ascending: false }),
      supabase.from('clients').select('*').order('full_name', { ascending: true }),
      supabase.from('bookings').select('*').order('event_date', { ascending: false }),
    ]);
    setProjects((pRes.data as ProjectRow[]) ?? []);
    setClients((cRes.data as ClientRow[]) ?? []);
    setBookings((bRes.data as BookingRow[]) ?? []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    setFormError('');
    const { error } = await supabase.from('projects').insert({
      title: title.trim(),
      event_type: eventType,
      event_date: eventDate || null,
      location: location.trim() || null,
      client_id: clientId || null,
      booking_id: bookingId || null,
      status,
      description: description.trim() || null,
      created_by: user?.id ?? null,
    });

    if (error) {
      setFormError(error.message);
      return;
    }

    setModalOpen(false);
    setTitle('');
    setDescription('');
    await load();
  };

  return (
    <>
      <SEO title="Projects — Admin | FRAMVIX Studio" description="Manage wedding projects." path="/admin/projects" />

      <AdminLayout>
        <div className="flex flex-col justify-between gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="text-[11px] uppercase tracking-widest2 text-copper">Production</span>
            <h1 className="mt-2 font-serif text-4xl font-light text-ivory">Wedding Projects.</h1>
          </div>
          <button
            type="button"
            onClick={() => { setFormError(''); setModalOpen(true); }}
            className="inline-flex items-center gap-2 border border-copper bg-copper px-5 py-3 text-xs font-medium uppercase tracking-editorial text-void"
          >
            <Plus className="h-4 w-4" />
            <span>New Project</span>
          </button>
        </div>

        {projects.length === 0 ? (
          <div className="mt-8 fvx-empty-state">
            <div className="max-w-lg">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#d6a36d]/20 bg-[#d6a36d]/[0.08] text-[#e6b987]"><Plus className="h-6 w-6" /></span>
              <h2 className="mt-5 font-serif text-3xl font-light text-white">Your production board starts here.</h2>
              <p className="mt-3 text-sm leading-relaxed text-white/50">Create a project after a booking is confirmed. Link a client and booking to keep the shoot, gallery and delivery workflow connected.</p>
              <button type="button" onClick={() => { setFormError(''); setModalOpen(true); }} className="fvx-button-primary mt-6">Create first project <Plus className="h-4 w-4" /></button>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((proj) => (
            <article key={proj.id} className="border border-hairline bg-charcoal/50 p-6">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-widest2 text-copper">
                <span>{proj.event_type}</span>
                <span>{proj.status}</span>
              </div>
              <h2 className="mt-3 font-serif text-2xl font-light text-ivory">{proj.title}</h2>
              <p className="mt-1 text-xs text-muted">
                {proj.location || 'Location TBD'} {proj.event_date ? `· ${proj.event_date}` : ''}
              </p>
              {proj.description && (
                <p className="mt-3 text-xs leading-relaxed text-muted">{proj.description}</p>
              )}
            </article>
          ))}
          </div>
        )}

        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-void/90 p-4 backdrop-blur-sm">
            <form onSubmit={handleSave} className="w-full max-w-lg border border-hairline bg-charcoal p-6 sm:p-8">
              <div className="flex items-center justify-between border-b border-hairline pb-4">
                <h2 className="font-serif text-2xl text-ivory">Create Project</h2>
                <button type="button" onClick={() => setModalOpen(false)}>
                  <X className="h-4 w-4 text-muted" />
                </button>
              </div>

              {formError && <p role="alert" className="mt-5 rounded-xl border border-red-400/25 bg-red-400/[0.06] p-3 text-xs text-red-200">{formError}</p>}

              <div className="mt-5 space-y-4">
                <div>
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Project Title *
                  </label>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Aarav & Meera — Patna Wedding"
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] uppercase tracking-editorial text-muted">
                      Client
                    </label>
                    <select
                      value={clientId}
                      onChange={(e) => setClientId(e.target.value)}
                      className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                    >
                      <option value="">-- Select Client --</option>
                      {clients.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.full_name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] uppercase tracking-editorial text-muted">
                      Linked Booking
                    </label>
                    <select
                      value={bookingId}
                      onChange={(e) => setBookingId(e.target.value)}
                      className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                    >
                      <option value="">-- Optional --</option>
                      {bookings.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.client_name} ({b.event_date})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] uppercase tracking-editorial text-muted">
                      Event Type
                    </label>
                    <input
                      value={eventType}
                      onChange={(e) => setEventType(e.target.value)}
                      className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] uppercase tracking-editorial text-muted">
                      Event Date
                    </label>
                    <input
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] uppercase tracking-editorial text-muted">
                      Location
                    </label>
                    <input
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] uppercase tracking-editorial text-muted">
                      Status
                    </label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as ProjectRow['status'])}
                      className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                    >
                      {['PLANNING', 'SHOOT_COMPLETED', 'EDITING', 'GALLERY_LIVE', 'ARCHIVED'].map(
                        (s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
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
                  className="border border-copper bg-copper px-5 py-2 text-xs font-medium uppercase tracking-editorial text-void"
                >
                  Save Project
                </button>
              </div>
            </form>
          </div>
        )}
      </AdminLayout>
    </>
  );
}
