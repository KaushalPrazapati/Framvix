export type PortfolioCategory =
  | 'All'
  | 'Weddings'
  | 'Pre-Weddings'
  | 'Engagements'
  | 'Mehndi'
  | 'Events'
  | 'Celebrations';

export type FilmCategory =
  | 'All'
  | 'Wedding Films'
  | 'Pre-Wedding Films'
  | 'Highlights'
  | 'Event Films';

export type AspectPreset = 'landscape' | 'portrait' | 'wide' | 'square';

export interface MediaAsset {
  id: string;
  src: string;
  alt: string;
  caption?: string;
  category: Exclude<PortfolioCategory, 'All'>;
  aspect: AspectPreset;
  featured?: boolean;
  storySlug?: string;
  locationLabel?: string;
  isPlaceholder?: boolean;
}

export interface StoryChapter {
  id: string;
  title:
    | 'The Beginning'
    | 'Engagement'
    | 'Mehndi'
    | 'Haldi'
    | 'Wedding Day'
    | 'Reception'
    | 'The Celebration';
  narrative: string;
  images: Array<{
    src: string;
    alt: string;
    caption?: string;
    aspect: AspectPreset;
    isPlaceholder?: boolean;
  }>;
}

export interface WeddingStory {
  slug: string;
  title: string;
  subtitle: string;
  category: Exclude<PortfolioCategory, 'All'>;
  location: string;
  seasonOrYear?: string;
  coverImage: string;
  coverAlt: string;
  intro: string;
  closingNote: string;
  featured?: boolean;
  isSampleShowcase: boolean;
  highlightFilm?: {
    title: string;
    poster: string;
    videoUrl?: string;
    sourceType: 'mp4' | 'youtube' | 'vimeo';
    duration?: string;
  };
  chapters: StoryChapter[];
  seo: {
    title: string;
    description: string;
  };
}

export interface FilmItem {
  id: string;
  title: string;
  category: Exclude<FilmCategory, 'All'>;
  location: string;
  duration: string;
  description: string;
  poster: string;
  posterAlt: string;
  videoUrl?: string;
  sourceType: 'mp4' | 'youtube' | 'vimeo' | 'pending';
  featured?: boolean;
  isSampleShowcase?: boolean;
  storySlug?: string;
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  context: string;
}
