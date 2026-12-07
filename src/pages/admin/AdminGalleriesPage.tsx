import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Lock, Plus, X } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { AlbumCategory, AlbumRow, ClientRow, ProjectRow, PublicationPermissionRow } from '@/types/platform';

const GALLERY_CATEGORIES: AlbumCategory[] = [
  'Engagement',
  'Mehndi',
  'Haldi',
  'Wedding',
  'Reception',
  'Pre-Wedding',
  'Custom',
];

export function AdminGalleriesPage() {
  const { user } = useAuth();
  const [albums, setAlbums] = useState<AlbumRow[]>([]);
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [clients, setClients] = useState<ClientRow[]>([]);
  const [publicationPermissions, setPublicationPermissions] = useState<PublicationPermissionRow[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [formError, setFormError] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [projectId, setProjectId] = useState('');
  const [clientId, setClientId] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<AlbumCategory>('Wedding');
  const [description, setDescription] = useState('');
  const [isPublished, setIsPublished] = useState(false);
  const [expiresAt, setExpiresAt] = useState('');
  const [passcode, setPasscode] = useState('');
  const [passcodeHint, setPasscodeHint] = useState('');
  const [removePasscode, setRemovePasscode] = useState(false);
  const [allowIndividual, setAllowIndividual] = useState(true);
  const [allowAlbum, setAllowAlbum] = useState(true);
  const [allowOriginal, setAllowOriginal] = useState(false);
  const [allowFavourites, setAllowFavourites] = useState(true);
  const [deliveryStatus, setDeliveryStatus] = useState<AlbumRow['delivery_status']>('CURATING');
  const [allowWebsitePublication, setAllowWebsitePublication] = useState(false);
  const [identifiableGuests, setIdentifiableGuests] = useState(false);
  const [minorsPresent, setMinorsPresent] = useState(false);
  const [guardianConsentConfirmed, setGuardianConsentConfirmed] = useState(false);
  const [consentMethod, setConsentMethod] = useState<PublicationPermissionRow['consent_method']>('OFFLINE_RECORD');
  const [permissionNotes, setPermissionNotes] = useState('');

  const load = useCallback(async () => {
    if (!supabase) return;
    const [aRes, pRes, cRes, permissionRes] = await Promise.all([
      supabase.from('albums').select('*, projects(title, client_id, event_date)').order('created_at', { ascending: false }),
      supabase.from('projects').select('*').order('created_at', { ascending: false }),
      supabase.from('clients').select('*').order('full_name', { ascending: true }),
      supabase.from('media_publication_permissions').select('*').order('updated_at', { ascending: false }),
    ]);
    setAlbums((aRes.data as AlbumRow[]) ?? []);
    setProjects((pRes.data as ProjectRow[]) ?? []);
    setClients((cRes.data as ClientRow[]) ?? []);
    setPublicationPermissions((permissionRes.data as PublicationPermissionRow[]) ?? []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setFormError('');
    setEditingId(null);
    setProjectId(projects[0]?.id ?? '');
    setClientId('');
    setTitle('');
    setCategory('Wedding');
    setDescription('');
    setIsPublished(false);
    setExpiresAt('');
    setPasscode('');
    setPasscodeHint('');
    setRemovePasscode(false);
    setAllowIndividual(true);
    setAllowAlbum(true);
    setAllowOriginal(false);
    setAllowFavourites(true);
    setDeliveryStatus('CURATING');
    setAllowWebsitePublication(false);
    setIdentifiableGuests(false);
    setMinorsPresent(false);
    setGuardianConsentConfirmed(false);
    setConsentMethod('OFFLINE_RECORD');
    setPermissionNotes('');
    setModalOpen(true);
  };

  const openEdit = (a: AlbumRow) => {
    setFormError('');
    setEditingId(a.id);
    setProjectId(a.project_id);
    setClientId(a.projects?.client_id ?? '');
    setTitle(a.title);
    setCategory(a.category);
    setDescription(a.description ?? '');
    setIsPublished(a.is_published);
    setExpiresAt(a.expires_at ? a.expires_at.slice(0, 10) : '');
    setPasscode('');
    setPasscodeHint(a.passcode_hint ?? '');
    setRemovePasscode(false);
    setAllowIndividual(a.allow_individual_download);
    setAllowAlbum(a.allow_album_download);
    setAllowOriginal(a.allow_original_download);
    setAllowFavourites(a.allow_favourites);
    setDeliveryStatus(a.delivery_status);
    const linkedClientId = a.projects?.client_id ?? '';
    const publicationRecord = publicationPermissions.find((permission) => permission.album_id === a.id && permission.client_id === linkedClientId);
    setAllowWebsitePublication(Boolean(publicationRecord?.website_publication));
    setIdentifiableGuests(Boolean(publicationRecord?.identifiable_guests_present));
    setMinorsPresent(Boolean(publicationRecord?.minors_present));
    setGuardianConsentConfirmed(Boolean(publicationRecord?.minor_or_guardian_consent_confirmed));
    setConsentMethod(publicationRecord?.consent_method ?? 'OFFLINE_RECORD');
    setPermissionNotes(publicationRecord?.permission_notes ?? '');
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !projectId) return;

    const payload = {
      project_id: projectId,
      title: title.trim(),
      category,
      description: description.trim() || null,
      is_published: isPublished,
      expires_at: expiresAt ? new Date(`${expiresAt}T23:59:59Z`).toISOString() : null,
      allow_individual_download: allowIndividual,
      allow_album_download: allowAlbum,
      allow_original_download: allowOriginal,
      allow_favourites: allowFavourites,
      delivery_status: deliveryStatus,
      created_by: user?.id ?? null,
    };

    setFormError('');
    const selectedProject = projects.find((project) => project.id === projectId);
    const effectiveClientId = clientId || selectedProject?.client_id || '';

    let albumId = editingId;

    if (editingId) {
      const { error } = await supabase.from('albums').update(payload).eq('id', editingId);
      if (error) {
        setFormError(error.message);
        return;
      }
    } else {
      const { data: created, error } = await supabase.from('albums').insert(payload).select('id').single();
      if (error || !created?.id) {
        setFormError(error?.message || 'The gallery could not be created.');
        return;
      }
      albumId = created.id;
    }

    if (albumId && effectiveClientId) {
      const { error } = await supabase.from('gallery_permissions').upsert(
        {
          album_id: albumId,
          client_id: effectiveClientId,
          can_view: true,
          can_download_preview: allowIndividual,
          can_download_original: allowOriginal,
          can_download_album: allowAlbum,
          can_favourite: allowFavourites,
          expires_at: payload.expires_at,
          granted_by: user?.id ?? null,
        },
        { onConflict: 'album_id,client_id' }
      );
      if (error) {
        setFormError(`Gallery saved, but client access could not be assigned: ${error.message}`);
        return;
      }
    }

    const projectClientId = selectedProject?.client_id ?? '';
    if (allowWebsitePublication && !projectClientId) {
      setFormError('Link the correct client to this project before recording website-publication permission.');
      return;
    }
    if (allowWebsitePublication && minorsPresent && !guardianConsentConfirmed) {
      setFormError('Guardian consent must be confirmed before publishing an album containing minors.');
      return;
    }
    if (allowWebsitePublication && !permissionNotes.trim()) {
      setFormError('Add a reference to the signed form, email or WhatsApp evidence before enabling website publication.');
      return;
    }

    if (albumId && projectClientId) {
      const permissionPayload = {
        project_id: projectId,
        album_id: albumId,
        media_id: null,
        client_id: projectClientId,
        private_gallery_delivery: true,
        website_publication: allowWebsitePublication,
        identifiable_guests_present: identifiableGuests,
        minors_present: minorsPresent,
        minor_or_guardian_consent_confirmed: guardianConsentConfirmed,
        consent_method: consentMethod,
        consent_confirmed_at: allowWebsitePublication
          ? publicationPermissions.find((permission) => permission.album_id === albumId && permission.client_id === projectClientId)?.consent_confirmed_at ?? new Date().toISOString()
          : null,
        permission_notes: permissionNotes.trim() || null,
        policy_version: '1.0',
        updated_by: user?.id ?? null,
      };
      const { data: existingPermission, error: lookupError } = await supabase
        .from('media_publication_permissions')
        .select('id')
        .eq('album_id', albumId)
        .eq('client_id', projectClientId)
        .maybeSingle();
      if (lookupError) {
        setFormError('Gallery saved, but publication permission could not be checked: ' + lookupError.message);
        return;
      }
      const permissionResult = existingPermission?.id
        ? await supabase.from('media_publication_permissions').update(permissionPayload).eq('id', existingPermission.id)
        : await supabase.from('media_publication_permissions').insert(permissionPayload);
      if (permissionResult.error) {
        setFormError('Gallery saved, but publication permission could not be saved: ' + permissionResult.error.message);
        return;
      }
    }
    if (albumId) {
      const { data, error } = await supabase.functions.invoke('set-gallery-passcode', {
        body: {
          albumId,
          passcode: passcode.trim() || null,
          hint: passcodeHint.trim() || null,
          clearPasscode: removePasscode,
        },
      });
      if (error || !data?.success) {
        setFormError(`Gallery saved, but passcode settings could not be updated: ${error?.message ?? data?.error ?? 'Unknown error'}`);
        return;
      }
    }

    setModalOpen(false);
    await load();
  };

  return (
    <>
      <SEO title="Galleries — Admin | FRAMVIX Studio" description="Manage private client galleries." path="/admin/galleries" />

      <AdminLayout>
        <div className="flex flex-col justify-between gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="text-[11px] uppercase tracking-widest2 text-copper">
              Private Galleries
            </span>
            <h1 className="mt-2 font-serif text-4xl font-light text-ivory">
              Albums &amp; Access Controls.
            </h1>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 border border-copper bg-copper px-5 py-3 text-xs font-medium uppercase tracking-editorial text-void"
          >
            <Plus className="h-4 w-4" />
            <span>Create Gallery</span>
          </button>
        </div>

        {albums.length === 0 ? (
          <div className="mt-8 fvx-empty-state">
            <div className="max-w-lg">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#d6a36d]/20 bg-[#d6a36d]/[0.08] text-[#e6b987]"><Lock className="h-6 w-6" /></span>
              <h2 className="mt-5 font-serif text-3xl font-light text-white">No private galleries yet.</h2>
              <p className="mt-3 text-sm leading-relaxed text-white/50">Create a gallery from an existing project, assign its client access and choose download permissions before publishing.</p>
              <button type="button" onClick={openCreate} className="fvx-button-primary mt-6">Create a gallery <Plus className="h-4 w-4" /></button>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {albums.map((a) => (
            <article key={a.id} className="flex flex-col justify-between border border-hairline bg-charcoal/50 p-6">
              <div>
                <div className="flex items-center justify-between text-[10px] uppercase tracking-widest2">
                  <span className="text-copper">{a.category}</span>
                  <span className={a.is_published ? 'text-ivory' : 'text-muted'}>
                    {a.is_published ? 'Published' : 'Draft / Hidden'}
                  </span>
                </div>
                <h2 className="mt-3 font-serif text-2xl font-light text-ivory">{a.title}</h2>
                <p className="mt-1 text-xs text-muted">{a.projects?.title ?? 'Unlinked project'}</p>
                <div className="mt-4 space-y-1 text-[11px] text-muted">
                  <p>Delivery: {a.delivery_status}</p>
                  <p>
                    Downloads: {a.allow_individual_download ? 'Web' : 'Off'} /{' '}
                    {a.allow_original_download ? 'Originals' : 'No Originals'}
                  </p>
                  {a.passcode_hash && (
                    <p className="inline-flex items-center gap-1 text-copper">
                      <Lock className="h-3 w-3" /> Extra Passcode Active
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => openEdit(a)}
                className="mt-5 w-full border border-hairline py-2 text-xs uppercase tracking-editorial text-ivory hover:border-copper"
              >
                Configure Gallery
              </button>
            </article>
          ))}
          </div>
        )}

        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto overscroll-contain bg-void/90 px-3 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm sm:items-center sm:px-6 sm:py-6">
            <form
              onSubmit={handleSave}
              className="my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-2xl border border-hairline bg-charcoal p-4 shadow-2xl sm:max-h-[calc(100dvh-3rem)] sm:rounded-3xl sm:p-7"
            >
              <div className="flex items-center justify-between border-b border-hairline pb-4">
                <h2 className="font-serif text-2xl text-ivory">
                  {editingId ? 'Configure Private Gallery' : 'Create Private Gallery'}
                </h2>
                <button type="button" onClick={() => setModalOpen(false)}>
                  <X className="h-4 w-4 text-muted" />
                </button>
              </div>

              {formError && <p role="alert" className="mt-5 rounded-xl border border-red-400/25 bg-red-400/[0.06] p-3 text-xs text-red-200">{formError}</p>}

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Project *
                  </label>
                  <select
                    required
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  >
                    <option value="">-- Select Project --</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Assign Client Permission
                  </label>
                  <select
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  >
                    <option value="">-- Use Project Client --</option>
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.full_name} ({c.email})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Gallery Name *
                  </label>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Haldi Morning / Reception"
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  />
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as AlbumCategory)}
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  >
                    {GALLERY_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Delivery Status
                  </label>
                  <select
                    value={deliveryStatus}
                    onChange={(e) => setDeliveryStatus(e.target.value as AlbumRow['delivery_status'])}
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  >
                    {['CURATING', 'IN_REVIEW', 'READY', 'DELIVERED'].map((ds) => (
                      <option key={ds} value={ds}>
                        {ds}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Expiry Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  />
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Extra Passcode (Optional)
                  </label>
                  <input
                    type="password"
                    value={passcode}
                    onChange={(e) => {
                      setPasscode(e.target.value);
                      if (e.target.value) setRemovePasscode(false);
                    }}
                    placeholder="At least 8 characters"
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  />
                  <p className="mt-1.5 text-[10px] leading-relaxed text-muted">
                    {editingId ? 'Leave blank to keep the current passcode. Enter a new one to replace it.' : 'Use 8–128 characters. The passcode is stored only as a keyed hash.'}
                  </p>
                  {editingId && albums.find((album) => album.id === editingId)?.passcode_hash && (
                    <label className="mt-3 flex items-center gap-2 text-xs text-muted">
                      <input
                        type="checkbox"
                        checked={removePasscode}
                        onChange={(e) => {
                          setRemovePasscode(e.target.checked);
                          if (e.target.checked) setPasscode('');
                        }}
                        className="accent-[#C98245]"
                      />
                      <span>Remove the extra gallery passcode</span>
                    </label>
                  )}
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Passcode Hint
                  </label>
                  <input
                    value={passcodeHint}
                    onChange={(e) => setPasscodeHint(e.target.value)}
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  />
                </div>
                <div className="sm:col-span-2">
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

              <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {[
                  { label: 'Publish Gallery to Assigned Client', val: isPublished, set: setIsPublished },
                  { label: 'Allow Individual Photo Downloads', val: allowIndividual, set: setAllowIndividual },
                  { label: 'Allow Album Download', val: allowAlbum, set: setAllowAlbum },
                  { label: 'Allow Original-Resolution Downloads', val: allowOriginal, set: setAllowOriginal },
                  { label: 'Allow Client Favourites', val: allowFavourites, set: setAllowFavourites },
                ].map((chk) => (
                  <label key={chk.label} className="flex items-center gap-2.5 text-xs text-ivory">
                    <input
                      type="checkbox"
                      checked={chk.val}
                      onChange={(e) => chk.set(e.target.checked)}
                      className="accent-[#C98245]"
                    />
                    <span>{chk.label}</span>
                  </label>
                ))}
              </div>

              <section className="mt-7 border border-copper/30 bg-void/50 p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <input id="website-publication" type="checkbox" checked={allowWebsitePublication} onChange={(e) => setAllowWebsitePublication(e.target.checked)} className="mt-0.5 accent-[#C98245]" />
                  <div>
                    <label htmlFor="website-publication" className="text-xs font-semibold text-ivory">Allow selected album on the public FRAMVIX website</label>
                    <p className="mt-1 text-[11px] leading-relaxed text-muted">This is separate from private client-gallery access. Only use a curated album and record the client’s actual permission before enabling it.</p>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="flex items-center gap-2 text-xs text-ivory"><input type="checkbox" checked={identifiableGuests} onChange={(e) => setIdentifiableGuests(e.target.checked)} className="accent-[#C98245]" /><span>Identifiable guests appear</span></label>
                  <label className="flex items-center gap-2 text-xs text-ivory"><input type="checkbox" checked={minorsPresent} onChange={(e) => setMinorsPresent(e.target.checked)} className="accent-[#C98245]" /><span>Minors appear in this album</span></label>
                  <label className="flex items-center gap-2 text-xs text-ivory sm:col-span-2"><input type="checkbox" checked={guardianConsentConfirmed} onChange={(e) => setGuardianConsentConfirmed(e.target.checked)} className="accent-[#C98245]" /><span>Parent/guardian permission is confirmed where minors appear</span></label>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-[10px] uppercase tracking-editorial text-muted">Consent evidence method</label>
                    <select value={consentMethod} onChange={(e) => setConsentMethod(e.target.value as PublicationPermissionRow['consent_method'])} className="mt-1 w-full border border-hairline bg-charcoal px-3 py-2 text-xs text-ivory">
                      <option value="SIGNED_FORM">Signed form / agreement</option><option value="EMAIL">Email</option><option value="WHATSAPP">WhatsApp</option><option value="WRITTEN_MESSAGE">Other written message</option><option value="OFFLINE_RECORD">Offline record / documented confirmation</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-editorial text-muted">Permission notes (internal)</label>
                    <input value={permissionNotes} onChange={(e) => setPermissionNotes(e.target.value)} maxLength={500} placeholder="Reference/date (no sensitive details)" className="mt-1 w-full border border-hairline bg-charcoal px-3 py-2 text-xs text-ivory" />
                  </div>
                </div>
                <p className="mt-3 text-[10px] leading-relaxed text-muted">Enabling publication records a studio attestation; it does not itself obtain consent. Keep the signed/email/WhatsApp evidence in your normal records.</p>
              </section>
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
                  Save Gallery
                </button>
              </div>
            </form>
          </div>
        )}
      </AdminLayout>
    </>
  );
}
