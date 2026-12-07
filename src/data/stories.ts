import type { WeddingStory } from '@/types/content';

/**
 * FRAMVIX Studio — Wedding Stories Data
 * -------------------------------------
 * Every story below renders automatically via `/stories/:slug`.
 * These entries are clearly marked Editorial Demonstration Showcases
 * (`isSampleShowcase: true`) with replaceable placeholder imagery.
 * Add real client stories here without creating new page components.
 */

export const weddingStories: WeddingStory[] = [
  {
    slug: 'sample-wedding-story',
    title: 'Twilight Courtyard Vows',
    subtitle: 'An Editorial Wedding Showcase',
    category: 'Weddings',
    location: 'Heritage Courtyard · Editorial Sample',
    seasonOrYear: 'Sample Story Format',
    coverImage: '/media/placeholders/hero-wedding.jpg',
    coverAlt: 'Bride and groom walking through candlelit sandstone courtyard arches at twilight',
    intro:
      'Built to demonstrate how FRAMVIX Studio weaves quiet portraits, architectural stillness, and high-energy rituals into one cohesive visual narrative.',
    closingNote:
      'When the last brass diya flickered down to embers, what remained was not the scale of the celebration—it was the quiet ease between two people finally exhaling together.',
    featured: true,
    isSampleShowcase: true,
    highlightFilm: {
      title: 'Twilight Courtyard — Motion Teaser (Sample Reel)',
      poster: '/media/placeholders/wedding-varmala.jpg',
      videoUrl: '/media/placeholders/framvix-hero-reel.mp4',
      sourceType: 'mp4',
      duration: '0:12',
    },
    chapters: [
      {
        id: 'beginning',
        title: 'The Beginning',
        narrative:
          'Before the music rises and rooms fill with family, there is always an hour of quiet light. We begin by observing—allowing portraits to emerge from natural gestures rather than stiff direction.',
        images: [
          {
            src: '/media/placeholders/bridal-portrait.jpg',
            alt: 'Bridal portrait in warm directional window light',
            caption: 'Soft chiaroscuro light during bridal preparation',
            aspect: 'portrait',
            isPlaceholder: true,
          },
          {
            src: '/media/placeholders/groom-editorial.jpg',
            alt: 'Groom editorial portrait in heritage corridor',
            caption: 'Quiet anticipation in the sandstone colonnade',
            aspect: 'portrait',
            isPlaceholder: true,
          },
        ],
      },
      {
        id: 'wedding-day',
        title: 'Wedding Day',
        narrative:
          'As twilight settles across the courtyard, warm brass lamps and cascading florals frame the rituals. Every frame is timed to preserve atmosphere alongside emotion.',
        images: [
          {
            src: '/media/placeholders/wedding-mandap.jpg',
            alt: 'Evening wedding mandap illuminated by brass diyas',
            caption: 'The courtyard mandap at dusk',
            aspect: 'wide',
            isPlaceholder: true,
          },
          {
            src: '/media/placeholders/wedding-varmala.jpg',
            alt: 'Varmala exchange beneath warm sparkler light',
            caption: 'Varmala beneath warm evening light',
            aspect: 'landscape',
            isPlaceholder: true,
          },
        ],
      },
      {
        id: 'reception',
        title: 'Reception',
        narrative:
          'Once the formalities soften into celebration, we move unobtrusively through candlelight and silhouette to capture unguarded joy.',
        images: [
          {
            src: '/media/placeholders/couple-embrace.jpg',
            alt: 'Newlywed couple close-up with sheer veil in warm rim light',
            caption: 'Last golden rim light after the vows',
            aspect: 'portrait',
            isPlaceholder: true,
          },
          {
            src: '/media/placeholders/hero-wedding.jpg',
            alt: 'Couple walking through lit sandstone arches',
            caption: 'Walking out into the evening reception',
            aspect: 'wide',
            isPlaceholder: true,
          },
        ],
      },
    ],
    seo: {
      title: 'Twilight Courtyard Vows — Editorial Wedding Story | FRAMVIX Studio',
      description:
        'Explore an editorial wedding photography and cinematography story showcase by FRAMVIX Studio.',
    },
  },
  {
    slug: 'monsoon-courtyard-celebration',
    title: 'Lanterns & Henna',
    subtitle: 'Mehndi & Sangeet Editorial Showcase',
    category: 'Mehndi',
    location: 'Patna Heritage Setting · Editorial Sample',
    seasonOrYear: 'Sample Story Format',
    coverImage: '/media/placeholders/celebration-sangeet.jpg',
    coverAlt: 'Joyful sangeet celebration beneath warm string lights',
    intro:
      'From intricate henna artistry in quiet afternoon rooms to swirling silk and acoustic warmth under night skies—a demonstration of multi-event storytelling.',
    closingNote:
      'Celebrations pass in a blur of rhythm and laughter; intentional framing lets you step right back inside the warmth years later.',
    featured: true,
    isSampleShowcase: true,
    chapters: [
      {
        id: 'mehndi',
        title: 'Mehndi',
        narrative:
          'Deep henna stains, heirloom bangles, and unhurried conversations—captured with rich tonal contrast and tactile detail.',
        images: [
          {
            src: '/media/placeholders/mehndi-artistry.jpg',
            alt: 'Bridal hands with intricate dark mehndi and antique gold bangles',
            caption: 'Intricate henna artistry against dark velvet',
            aspect: 'portrait',
            isPlaceholder: true,
          },
          {
            src: '/media/placeholders/engagement-hands.jpg',
            alt: 'Couple holding hands under warm evening bokeh',
            caption: 'Quiet pause between ceremonies',
            aspect: 'landscape',
            isPlaceholder: true,
          },
        ],
      },
      {
        id: 'celebration',
        title: 'The Celebration',
        narrative:
          'As evening descends, warm overhead bulbs and open-air acoustics invite candid movement—documented with cinema-grade low-light sensitivity.',
        images: [
          {
            src: '/media/placeholders/celebration-sangeet.jpg',
            alt: 'Evening sangeet dance and candid laughter under fairy lights',
            caption: 'Movement and warmth under the sangeet canopy',
            aspect: 'wide',
            isPlaceholder: true,
          },
        ],
      },
    ],
    seo: {
      title: 'Lanterns & Henna — Mehndi & Celebration Story | FRAMVIX Studio',
      description:
        'Editorial showcase of Mehndi and Sangeet photography by FRAMVIX Studio in Patna, Bihar.',
    },
  },
  {
    slug: 'river-dusk-prewedding',
    title: 'Dusk Along Calm Waters',
    subtitle: 'Pre-Wedding Editorial Showcase',
    category: 'Pre-Weddings',
    location: 'Riverside Dusk · Editorial Sample',
    seasonOrYear: 'Sample Story Format',
    coverImage: '/media/placeholders/prewedding-river.jpg',
    coverAlt: 'Couple silhouetted beside calm river waters at sunset',
    intro:
      'An unhurried pre-wedding visual essay built around natural mist, copper reflections, and unscripted closeness.',
    closingNote:
      'No rigid poses or artificial props—just open air, fading light, and space for two people to feel completely themselves.',
    featured: false,
    isSampleShowcase: true,
    highlightFilm: {
      title: 'Dusk Along Calm Waters — Visual Essay (Sample Reel)',
      poster: '/media/placeholders/prewedding-river.jpg',
      videoUrl: '/media/placeholders/framvix-prewedding-reel.mp4',
      sourceType: 'mp4',
      duration: '0:09',
    },
    chapters: [
      {
        id: 'beginning',
        title: 'The Beginning',
        narrative:
          'Shot in the final forty minutes before nightfall, letting river mist and warm copper horizons shape every composition.',
        images: [
          {
            src: '/media/placeholders/prewedding-river.jpg',
            alt: 'Couple standing beside calm river at dusk',
            caption: 'Warm horizon reflections at sunset',
            aspect: 'wide',
            isPlaceholder: true,
          },
          {
            src: '/media/placeholders/couple-embrace.jpg',
            alt: 'Intimate couple embrace in warm twilight rim light',
            caption: 'Quiet closeness as twilight deepens',
            aspect: 'portrait',
            isPlaceholder: true,
          },
        ],
      },
    ],
    seo: {
      title: 'Dusk Along Calm Waters — Pre-Wedding Story | FRAMVIX Studio',
      description:
        'A poetic pre-wedding photography and motion showcase by FRAMVIX Studio.',
    },
  },
];

export function getStoryBySlug(slug: string): WeddingStory | undefined {
  return weddingStories.find(
    (story) =>
      story.slug === slug &&
      !story.isSampleShowcase &&
      !story.coverImage.includes('/media/placeholders/')
  );
}

export function getNextStory(currentSlug: string): WeddingStory | undefined {
  const publishedStories = weddingStories.filter(
    (story) => !story.isSampleShowcase && !story.coverImage.includes('/media/placeholders/')
  );
  const index = publishedStories.findIndex((story) => story.slug === currentSlug);
  if (index === -1 || publishedStories.length <= 1) return undefined;
  return publishedStories[(index + 1) % publishedStories.length];
}
