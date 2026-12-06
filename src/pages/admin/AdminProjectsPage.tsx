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
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState('');
  const [eventType, setEventType] = useState('Wedding');
  const [eventDate, setEventDate] = useState('');
  const [location, setLocation] = useState('');
  const [clientId, setClientId] = useState('');
  const [bookingId, setBookingId] = useState('');
  const [status, setStatus] = useState<ProjectRow['status']>('PLANNING');
  const [description, setDescription] = useState('');
  const [publicStoryPublished, setPublicStoryPublished] = useState(false);
  const [publicSlug, setPublicSlug] = useState('');
  const [publicTitle, setPublicTitle] = useState('');
  const [publicSubtitle, setPublicSubtitle] = useState('');
  const [publicIntro, setPublicIntro] = useState('');
  const [publicClosingNote, setPublicClosingNote] = useState('');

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

  useEffect(() => {
    if (!modalOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !saving) setModalOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [modalOpen, saving]);

  const openCreate = () => {
    setEditingId(null);
    setTitle('');
    setEventType('Wedding');
    setEventDate('');
    setLocation('');
    setClientId('');
    setBookingId('');
    setStatus('PLANNING');
    setDescription('');
    setPublicStoryPublished(false);
    setPublicSlug('');
    setPublicTitle('');
    setPublicSubtitle('');
    setPublicIntro('');
    setPublicClosingNote('');
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (project: ProjectRow) => {
    setEditingId(project.id);
    setTitle(project.title);
    setEventType(project.event_type);
    setEventDate(project.event_date ?? '');
    setLocation(project.location ?? '');
    setClientId(project.client_id ?? '');
    setBookingId(project.booking_id ?? '');
    setStatus(project.status);
    setDescription(project.description ?? '');
    setPublicStoryPublished(project.public_story_published ?? false);
    setPublicSlug(project.public_story_slug ?? project.title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));
    setPublicTitle(project.public_story_title ?? project.title);
    setPublicSubtitle(project.public_story_subtitle ?? '');
    setPublicIntro(project.public_story_intro ?? project.description ?? '');
    setPublicClosingNote(project.public_story_closing_note ?? '');
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    setFormError('');
    const slug = (publicSlug.trim() || title.trim())
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 100);

    if (publicStoryPublished && !clientId) {
      setFormError('Assign a client to this project before publishing its wedding story.');
      return;
    }
    if (publicStoryPublished && (publicTitle.trim().length < 3 || publicIntro.trim().length < 20)) {
      setFormError('A public story needs a title and an introduction of at least 20 characters.');
      return;
    }
    if (publicStoryPublished && slug.length < 3) {
      setFormError('The public story URL needs at least 3 valid characters.');
      return;
    }

    const payload = {
      title: title.trim(),
      event_type: eventType,
      event_date: eventDate || null,
      location: location.trim() || null,
      client_id: clientId || null,
      booking_id: bookingId || null,
      status,
      description: description.trim() || null,
      public_story_slug: publicStoryPublished ? slug : null,
      public_story_title: publicTitle.trim() || title.trim(),
      public_story_subtitle: publicSubtitle.trim() || null,
      public_story_intro: publicIntro.trim() || description.trim() || null,
      public_story_closing_note: publicClosingNote.trim() || null,
      public_story_published: publicStoryPublished,
      public_story_published_at: publicStoryPublished
        ? projects.find((project) => project.id === editingId)?.public_story_published_at ?? new Date().toISOString()
        : null,
      created_by: user?.id ?? null,
    };

    setSaving(true);
    try {
      const result = editingId
        ? await supabase.from('projects').update(payload).eq('id', editingId)
        : await supabase.from('projects').insert(payload);

      if (result.error) {
        setFormError(result.error.message);
        return;
      }

      await load();
      setModalOpen(false);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'The project could not be saved. Please try again.');
    } finally {
      setSaving(false);
    }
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
            onClick={openCreate}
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
              <button type="button" onClick={openCreate} className="fvx-button-primary mt-6">Create first project <Plus className="h-4 w-4" /></button>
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
              <p className="mt-2 text-[10px] uppercase tracking-editorial">
                <span className={proj.public_story_published ? 'text-copper' : 'text-muted'}>{proj.public_story_published ? 'Public story enabled' : 'Private production project'}</span>
              </p>
              <button type="button" onClick={() => openEdit(proj)} className="mt-5 w-full border border-hairline py-2 text-xs uppercase tracking-editorial text-ivory hover:border-copper">Edit project & story</button>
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
          <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto overscroll-contain bg-void/90 px-3 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm sm:items-center sm:px-6 sm:py-6">
            <form
              onSubmit={handleSave}
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-modal-title"
              className="my-auto flex max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl flex-col overflow-y-auto overscroll-contain rounded-2xl border border-hairline bg-charcoal p-4 shadow-2xl sm:max-h-[calc(100dvh-3rem)] sm:rounded-3xl sm:p-7"
            >
              <div className="sticky top-0 z-20 -mx-4 -mt-4 flex items-center justify-between border-b border-hairline bg-charcoal/95 px-4 py-4 backdrop-blur-xl sm:-mx-7 sm:-mt-7 sm:px-7">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-copper">Studio workspace</span>
                  <h2 id="project-modal-title" className="mt-1 font-serif text-2xl text-ivory sm:text-3xl">{editingId ? 'Edit Project' : 'Create Project'}</h2>
                </div>
                <button type="button" aria-label="Close project form" disabled={saving} onClick={() => setModalOpen(false)} className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-muted transition hover:border-copper hover:text-ivory disabled:opacity-40">
                  <X className="h-4 w-4" />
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

              <section className="mt-6 border border-copper/30 bg-void/50 p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <input id="public-story-published" type="checkbox" checked={publicStoryPublished} onChange={(e) => setPublicStoryPublished(e.target.checked)} className="mt-0.5 accent-[#C98245]" />
                  <div>
                    <label htmlFor="public-story-published" className="text-xs font-semibold text-ivory">Publish as a public wedding story</label>
                    <p className="mt-1 text-[11px] leading-relaxed text-muted">This does not publish the private client gallery. The public story appears only when at least one linked album has explicit website-publication permission recorded in Gallery Settings.</p>
                  </div>
                </div>
                <div className="mt-4 space-y-3">
                  <div>
                    <label className="text-[10px] uppercase tracking-editorial text-muted">Public story URL slug</label>
                    <input value={publicSlug} onChange={(e) => setPublicSlug(e.target.value)} placeholder="aarav-meera-patna-wedding" className="mt-1 w-full border border-hairline bg-charcoal px-3 py-2 text-xs text-ivory" />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-editorial text-muted">Public story title</label>
                    <input value={publicTitle} onChange={(e) => setPublicTitle(e.target.value)} placeholder="Aarav & Meera — A Wedding Story" className="mt-1 w-full border border-hairline bg-charcoal px-3 py-2 text-xs text-ivory" />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-editorial text-muted">Subtitle</label>
                    <input value={publicSubtitle} onChange={(e) => setPublicSubtitle(e.target.value)} maxLength={180} placeholder="A celebration of two families" className="mt-1 w-full border border-hairline bg-charcoal px-3 py-2 text-xs text-ivory" />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-editorial text-muted">Story introduction (minimum 20 characters to publish)</label>
                    <textarea rows={3} value={publicIntro} onChange={(e) => setPublicIntro(e.target.value)} maxLength={2000} placeholder="Tell the story in your own words…" className="mt-1 w-full border border-hairline bg-charcoal px-3 py-2 text-xs text-ivory" />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-editorial text-muted">Closing note (optional)</label>
                    <textarea rows={2} value={publicClosingNote} onChange={(e) => setPublicClosingNote(e.target.value)} maxLength={600} placeholder="A final note from the studio…" className="mt-1 w-full border border-hairline bg-charcoal px-3 py-2 text-xs text-ivory" />
                  </div>
                </div>
              </section>

              <div className="sticky bottom-0 z-20 -mx-4 -mb-4 mt-6 flex flex-col-reverse gap-2 border-t border-hairline bg-charcoal/95 px-4 py-4 backdrop-blur-xl sm:-mx-7 sm:-mb-7 sm:flex-row sm:justify-end sm:gap-3 sm:px-7">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                  className="min-h-11 rounded-full border border-hairline px-5 py-2 text-xs uppercase tracking-editorial text-muted transition hover:border-white/25 hover:text-ivory disabled:opacity-40"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="fvx-button-primary min-h-11 disabled:cursor-wait disabled:opacity-60"
                >
                  <span>{saving ? 'Saving project…' : editingId ? 'Save Changes' : 'Save Project'}</span>
                  {saving ? <span className="ml-1 h-3 w-3 animate-spin rounded-full border-2 border-void/30 border-t-void" /> : <Plus className="h-4 w-4" />}
                </button>
              </div>
            </form>
          </div>
        )}
      </AdminLayout>
    </>
  );
}
