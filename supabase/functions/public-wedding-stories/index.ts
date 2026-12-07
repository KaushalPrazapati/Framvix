// @ts-nocheck — Deno Supabase Edge Function runtime
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders, jsonResponse } from '../_shared/cors.ts';

const SIGNED_URL_TTL_SECONDS = 900;
const MAX_STORIES_PER_RESPONSE = 30;
const MAX_MEDIA_PER_STORY = 80;

function isValidSlug(value: unknown): value is string {
  return typeof value === 'string' &&
    value.length >= 3 &&
    value.length <= 100 &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

function permissionAllowsWebsite(permission: Record<string, unknown> | undefined): boolean {
  return Boolean(
    permission &&
    permission.website_publication === true &&
    permission.consent_confirmed_at &&
    (!permission.minors_present || permission.minor_or_guardian_consent_confirmed === true)
  );
}

async function buildPublicStory(admin: ReturnType<typeof createClient>, project: Record<string, any>, includeAllMedia: boolean) {
  if (!project.client_id || !project.public_story_published || !isValidSlug(project.public_story_slug)) {
    return null;
  }

  const { data: albums, error: albumError } = await admin
    .from('albums')
    .select('id, title, category, description, sort_order')
    .eq('project_id', project.id)
    .order('sort_order', { ascending: true });

  if (albumError || !albums?.length) return null;
  const albumIds = albums.map((album: any) => album.id);

  // Public pages only consume album-scoped consent belonging to this project's client.
  // Private gallery publication is not treated as website permission.
  const { data: albumPermissions, error: permissionError } = await admin
    .from('media_publication_permissions')
    .select('id, album_id, client_id, website_publication, consent_confirmed_at, minors_present, minor_or_guardian_consent_confirmed')
    .eq('client_id', project.client_id)
    .in('album_id', albumIds)
    .is('media_id', null)
    .eq('website_publication', true);

  if (permissionError || !albumPermissions?.length) return null;
  const allowedPermissions = albumPermissions.filter(permissionAllowsWebsite);
  const allowedAlbumIds = allowedPermissions.map((permission: any) => permission.album_id);
  if (!allowedAlbumIds.length) return null;

  const { data: assets, error: mediaError } = await admin
    .from('media_assets')
    .select('id, album_id, media_type, title, caption, preview_path, mime_type, sort_order')
    .in('album_id', allowedAlbumIds)
    .order('sort_order', { ascending: true })
    .limit(MAX_MEDIA_PER_STORY);

  if (mediaError || !assets?.length) return null;

  // A media-specific permission, when present, overrides the broader curated-album grant.
  const assetIds = assets.map((asset: any) => asset.id);
  const { data: mediaPermissions, error: mediaPermissionError } = await admin
    .from('media_publication_permissions')
    .select('media_id, website_publication, consent_confirmed_at, minors_present, minor_or_guardian_consent_confirmed')
    .eq('client_id', project.client_id)
    .in('media_id', assetIds);

  // Consent overrides are privacy controls: never publish when their status
  // cannot be verified. Treat lookup failures as a deny, not as no override.
  if (mediaPermissionError) {
    console.error('Media publication permission lookup failed:', mediaPermissionError.message);
    return null;
  }

  const mediaPermissionById = new Map(
    (mediaPermissions ?? []).map((permission: any) => [permission.media_id, permission])
  );

  const albumById = new Map(albums.map((album: any) => [album.id, album]));
  const allowedAssets = assets.filter((asset: any) => {
    const override = mediaPermissionById.get(asset.id);
    if (override) return permissionAllowsWebsite(override);
    return allowedAlbumIds.includes(asset.album_id);
  });

  if (!allowedAssets.length) return null;

  const signedAssets = await Promise.all(allowedAssets.map(async (asset: any) => {
    const { data, error } = await admin.storage
      .from('framvix-previews')
      .createSignedUrl(asset.preview_path, SIGNED_URL_TTL_SECONDS);
    if (error || !data?.signedUrl) return null;
    return {
      id: asset.id,
      mediaType: asset.media_type,
      title: asset.title,
      caption: asset.caption,
      mimeType: asset.mime_type,
      sortOrder: asset.sort_order,
      signedUrl: data.signedUrl,
      album: albumById.get(asset.album_id),
    };
  }));

  const media = signedAssets.filter(Boolean);
  if (!media.length) return null;

  const firstPhoto = media.find((item: any) => item.mediaType === 'PHOTO') ?? media[0];
  const base = {
    slug: project.public_story_slug,
    title: project.public_story_title,
    subtitle: project.public_story_subtitle,
    intro: project.public_story_intro,
    closingNote: project.public_story_closing_note,
    eventType: project.event_type,
    coverUrl: firstPhoto.signedUrl,
    mediaCount: media.length,
    publishedAt: project.public_story_published_at,
  };

  if (!includeAllMedia) return base;

  const groupedAlbums = albums
    .filter((album: any) => allowedAlbumIds.includes(album.id))
    .map((album: any) => ({
      id: album.id,
      title: album.title,
      category: album.category,
      description: album.description,
      media: media.filter((item: any) => item.album?.id === album.id).map((item: any) => ({
        id: item.id,
        mediaType: item.mediaType,
        title: item.title,
        caption: item.caption,
        mimeType: item.mimeType,
        signedUrl: item.signedUrl,
      })),
    }))
    .filter((album: any) => album.media.length > 0);

  return { ...base, albums: groupedAlbums };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    if (!supabaseUrl || !serviceRoleKey) {
      return jsonResponse({ error: 'Public story service is not configured.' }, 503);
    }

    const { slug } = await req.json().catch(() => ({}));
    if (slug !== undefined && !isValidSlug(slug)) {
      return jsonResponse({ error: 'Invalid story slug.' }, 400);
    }

    const admin = createClient(supabaseUrl, serviceRoleKey);

    if (slug) {
      const { data: project, error } = await admin
        .from('projects')
        .select('id, client_id, event_type, public_story_slug, public_story_title, public_story_subtitle, public_story_intro, public_story_closing_note, public_story_published, public_story_published_at')
        .eq('public_story_slug', slug)
        .eq('public_story_published', true)
        .maybeSingle();

      if (error || !project) return jsonResponse({ error: 'Wedding story not found.' }, 404);
      const story = await buildPublicStory(admin, project, true);
      if (!story) return jsonResponse({ error: 'This wedding story is not publicly available.' }, 404);
      return new Response(JSON.stringify({ story }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store, private', 'X-Content-Type-Options': 'nosniff' },
      });
    }

    const { data: projects, error } = await admin
      .from('projects')
      .select('id, client_id, event_type, public_story_slug, public_story_title, public_story_subtitle, public_story_intro, public_story_closing_note, public_story_published, public_story_published_at')
      .eq('public_story_published', true)
      .order('public_story_published_at', { ascending: false })
      .limit(MAX_STORIES_PER_RESPONSE);

    if (error) return jsonResponse({ error: 'Public wedding stories could not be loaded.' }, 500);

    const stories = [];
    for (const project of projects ?? []) {
      const story = await buildPublicStory(admin, project, false);
      if (story) stories.push(story);
    }

    return new Response(JSON.stringify({ stories }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store, private', 'X-Content-Type-Options': 'nosniff' },
    });
  } catch (error) {
    console.error('Public wedding stories request failed:', error);
    return jsonResponse({ error: 'Public wedding stories could not be loaded.' }, 500);
  }
});
