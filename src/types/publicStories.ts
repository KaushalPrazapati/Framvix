export interface PublicStorySummary {
  slug: string;
  title: string;
  subtitle: string | null;
  intro: string;
  eventType: string;
  coverUrl: string;
  mediaCount: number;
  publishedAt: string | null;
}

export interface PublicStoryMedia {
  id: string;
  mediaType: 'PHOTO' | 'VIDEO';
  title: string | null;
  caption: string | null;
  mimeType: string | null;
  signedUrl: string;
}

export interface PublicStoryAlbum {
  id: string;
  title: string;
  category: string;
  description: string | null;
  media: PublicStoryMedia[];
}

export interface PublicWeddingStory extends PublicStorySummary {
  closingNote: string | null;
  albums: PublicStoryAlbum[];
}
