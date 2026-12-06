import type { MediaAsset, PortfolioCategory } from '@/types/content';

/**
 * FRAMVIX Studio — Portfolio Frames Data
 * --------------------------------------
 * All current media files under `/media/placeholders/` are isolated
 * editorial demonstration placeholders. Replace `src` with your real
 * photographs under `/media/portfolio/...` when ready.
 */

export const portfolioCategories: PortfolioCategory[] = [
  'All',
  'Weddings',
  'Pre-Weddings',
  'Engagements',
  'Mehndi',
  'Events',
  'Celebrations',
];

export const categoryShowcase: Array<{
  category: Exclude<PortfolioCategory, 'All'>;
  title: string;
  subtitle: string;
  image: string;
  alt: string;
}> = [
  {
    category: 'Weddings',
    title: 'Weddings',
    subtitle: 'Sacred rituals, quiet glances, and heirloom moments.',
    image: '/media/placeholders/wedding-varmala.jpg',
    alt: 'Indian wedding varmala ceremony under cascading floral garlands at dusk',
  },
  {
    category: 'Pre-Weddings',
    title: 'Pre-Weddings',
    subtitle: 'Unscripted poetry in golden light before the vows.',
    image: '/media/placeholders/prewedding-river.jpg',
    alt: 'Couple standing beside calm river waters during golden hour',
  },
  {
    category: 'Engagements',
    title: 'Engagements',
    subtitle: 'Intimate promises framed against warm twilight.',
    image: '/media/placeholders/engagement-hands.jpg',
    alt: 'Couple holding hands softly under warm evening bokeh lights',
  },
  {
    category: 'Mehndi',
    title: 'Mehndi',
    subtitle: 'Intricate artistry, heirloom gold, and sunlit laughter.',
    image: '/media/placeholders/mehndi-artistry.jpg',
    alt: 'Bridal hands adorned with dark mehndi and gold bangles',
  },
  {
    category: 'Celebrations',
    title: 'Events & Celebrations',
    subtitle: 'Music, movement, and late-night warmth in full flow.',
    image: '/media/placeholders/celebration-sangeet.jpg',
    alt: 'Evening sangeet celebration under warm hanging lights',
  },
];

export const portfolioFrames: MediaAsset[] = [
  {
    id: 'frame-01',
    src: '/media/placeholders/hero-wedding.jpg',
    alt: 'Bride and groom walking through candlelit sandstone courtyard arches at twilight',
    caption: 'Twilight walk beneath heritage courtyard arches — Editorial Wedding Showcase',
    category: 'Weddings',
    aspect: 'wide',
    featured: true,
    storySlug: 'sample-wedding-story',
    locationLabel: 'Editorial Showcase',
    isPlaceholder: true,
  },
  {
    id: 'frame-02',
    src: '/media/placeholders/bridal-portrait.jpg',
    alt: 'Editorial fine-art bridal portrait in crimson and antique gold lehenga',
    caption: 'Quiet stillness before the ceremony — Editorial Bridal Portrait',
    category: 'Weddings',
    aspect: 'portrait',
    featured: true,
    storySlug: 'sample-wedding-story',
    locationLabel: 'Editorial Showcase',
    isPlaceholder: true,
  },
  {
    id: 'frame-03',
    src: '/media/placeholders/wedding-varmala.jpg',
    alt: 'Evening varmala ceremony illuminated by warm sparkler glow and jasmine garlands',
    caption: 'Varmala beneath cascading florals — Editorial Wedding Showcase',
    category: 'Weddings',
    aspect: 'landscape',
    featured: true,
    storySlug: 'sample-wedding-story',
    locationLabel: 'Editorial Showcase',
    isPlaceholder: true,
  },
  {
    id: 'frame-04',
    src: '/media/placeholders/prewedding-river.jpg',
    alt: 'Couple silhouetted beside calm river waters at dusk with warm copper reflections',
    caption: 'Dusk along calm waters — Pre-Wedding Editorial Showcase',
    category: 'Pre-Weddings',
    aspect: 'wide',
    featured: true,
    storySlug: 'river-dusk-prewedding',
    locationLabel: 'Editorial Showcase',
    isPlaceholder: true,
  },
  {
    id: 'frame-05',
    src: '/media/placeholders/couple-embrace.jpg',
    alt: 'Newlywed couple forehead-to-forehead with sheer veil catching sunset rim light',
    caption: 'Golden veil light after twilight vows — Editorial Showcase',
    category: 'Weddings',
    aspect: 'portrait',
    featured: true,
    storySlug: 'sample-wedding-story',
    locationLabel: 'Editorial Showcase',
    isPlaceholder: true,
  },
  {
    id: 'frame-06',
    src: '/media/placeholders/mehndi-artistry.jpg',
    alt: 'Close-up of intricate dark mehndi on bridal hands with antique gold bangles',
    caption: 'Henna details and heirloom gold — Mehndi Editorial Showcase',
    category: 'Mehndi',
    aspect: 'portrait',
    featured: true,
    storySlug: 'monsoon-courtyard-celebration',
    locationLabel: 'Editorial Showcase',
    isPlaceholder: true,
  },
  {
    id: 'frame-07',
    src: '/media/placeholders/groom-editorial.jpg',
    alt: 'Groom in ivory raw-silk sherwani standing inside a dimly lit heritage corridor',
    caption: 'Measured calm in the heritage corridor — Editorial Portrait',
    category: 'Weddings',
    aspect: 'portrait',
    featured: false,
    storySlug: 'sample-wedding-story',
    locationLabel: 'Editorial Showcase',
    isPlaceholder: true,
  },
  {
    id: 'frame-08',
    src: '/media/placeholders/engagement-hands.jpg',
    alt: 'Couple holding hands under warm evening garden lights during an engagement',
    caption: 'An evening promise — Engagement Editorial Showcase',
    category: 'Engagements',
    aspect: 'landscape',
    featured: false,
    locationLabel: 'Editorial Showcase',
    isPlaceholder: true,
  },
  {
    id: 'frame-09',
    src: '/media/placeholders/celebration-sangeet.jpg',
    alt: 'Joyful evening sangeet celebration with swirling silk and warm string lights',
    caption: 'Sangeet night in full movement — Celebration Editorial Showcase',
    category: 'Celebrations',
    aspect: 'landscape',
    featured: false,
    storySlug: 'monsoon-courtyard-celebration',
    locationLabel: 'Editorial Showcase',
    isPlaceholder: true,
  },
  {
    id: 'frame-10',
    src: '/media/placeholders/wedding-mandap.jpg',
    alt: 'Evening wedding mandap in a historic sandstone courtyard lit by brass diyas',
    caption: 'Lantern-lit evening mandap — Events & Architecture Showcase',
    category: 'Events',
    aspect: 'wide',
    featured: false,
    storySlug: 'monsoon-courtyard-celebration',
    locationLabel: 'Editorial Showcase',
    isPlaceholder: true,
  },
];
