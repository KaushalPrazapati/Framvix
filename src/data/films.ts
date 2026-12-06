import type { FilmCategory, FilmItem } from '@/types/content';

/**
 * FRAMVIX Studio — Cinematography & Films Data
 * --------------------------------------------
 * Supports `mp4` (direct URL or local `/media/...`), `youtube` (video ID or URL),
 * `vimeo` (video ID or URL), or `pending` (gracefully renders an upcoming state
 * without displaying a fake play button).
 */

export const filmCategories: FilmCategory[] = [
  'All',
  'Wedding Films',
  'Pre-Wedding Films',
  'Highlights',
  'Event Films',
];

export const filmsCatalog: FilmItem[] = [
  {
    id: 'film-twilight-vows',
    title: 'Twilight Courtyard Vows',
    category: 'Wedding Films',
    location: 'Editorial Sample Reel · India',
    duration: '0:12',
    description:
      'An atmospheric wedding cinema showcase combining twilight courtyard architecture, candid emotion, and warm copper tonal grading.',
    poster: '/media/placeholders/hero-wedding.jpg',
    posterAlt: 'Twilight wedding film still beneath lit sandstone arches',
    videoUrl: '/media/placeholders/framvix-hero-reel.mp4',
    sourceType: 'mp4',
    featured: true,
    isSampleShowcase: true,
    storySlug: 'sample-wedding-story',
  },
  {
    id: 'film-river-dusk',
    title: 'Dusk Along Calm Waters',
    category: 'Pre-Wedding Films',
    location: 'Editorial Sample Reel · Riverside',
    duration: '0:09',
    description:
      'Poetic pre-wedding motion study filmed in soft twilight mist and warm golden-hour river reflections.',
    poster: '/media/placeholders/prewedding-river.jpg',
    posterAlt: 'Pre-wedding couple beside calm river waters at dusk',
    videoUrl: '/media/placeholders/framvix-prewedding-reel.mp4',
    sourceType: 'mp4',
    featured: true,
    isSampleShowcase: true,
    storySlug: 'river-dusk-prewedding',
  },
  {
    id: 'film-varmala-highlights',
    title: 'Lanterns, Florals & Firelight',
    category: 'Highlights',
    location: 'Editorial Sample Reel · Evening Ceremony',
    duration: '0:12',
    description:
      'High-emotion ceremony highlights centered on the varmala, lantern-lit mandap, and unguarded family moments.',
    poster: '/media/placeholders/wedding-varmala.jpg',
    posterAlt: 'Varmala ceremony highlight still under warm lights',
    videoUrl: '/media/placeholders/framvix-hero-reel.mp4',
    sourceType: 'mp4',
    featured: true,
    isSampleShowcase: true,
    storySlug: 'sample-wedding-story',
  },
  {
    id: 'film-sangeet-archive',
    title: 'Sangeet & Celebration Reel',
    category: 'Event Films',
    location: 'Patna · Coming Soon',
    duration: 'Upcoming',
    description:
      'Upcoming sangeet and celebration highlight film currently in studio curation.',
    poster: '/media/placeholders/celebration-sangeet.jpg',
    posterAlt: 'Evening sangeet celebration frame',
    sourceType: 'pending',
    featured: false,
    isSampleShowcase: true,
    storySlug: 'monsoon-courtyard-celebration',
  },
];
