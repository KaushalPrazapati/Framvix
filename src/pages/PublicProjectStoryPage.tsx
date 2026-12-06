import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Expand, ImageOff } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { SectionHeading } from '@/components/SectionHeading';
import { EditorialImage } from '@/components/EditorialImage';
import { VideoPlayer } from '@/components/VideoPlayer';
import { Lightbox, type LightboxItem } from '@/components/Lightbox';
import { BookingCTA } from '@/components/BookingCTA';
import { Reveal } from '@/components/Reveal';
import { siteConfig } from '@/data/siteConfig';
import { supabase } from '@/lib/supabase';
import type { PublicWeddingStory } from '@/types/publicStories';

export function PublicProjectStoryPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const [story, setStory] = useState<PublicWeddingStory | null>(null);
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!supabase || !slug) {
        setUnavailable(true);
        setLoading(false);
        return;
      }
      setLoading(true);
      const { data, error } = await supabase.functions.invoke('public-wedding-stories', {
        body: { slug },
      });
      if (!active) return;
      if (error || !data?.story) {
        setUnavailable(true);
        setStory(null);
      } else {
        setStory(data.story as PublicWeddingStory);
        setUnavailable(false);
      }
      setLoading(false);
    };
    void load();
    return () => { active = false; };
  }, [slug]);

  const lightboxItems: LightboxItem[] = useMemo(() => {
    if (!story) return [];
    return story.albums.flatMap((album) =>
      album.media
        .filter((item) => item.mediaType === 'PHOTO')
        .map((item) => ({
          id: item.id,
          src: item.signedUrl,
          alt: item.title || story.title,
          caption: item.caption || item.title || album.title,
          category: album.category,
        }))
    );
  }, [story]);

  if (loading) {
    return (
      <section className="min-h-[70vh] bg-void px-5 pt-40 text-center">
        <span className="text-[11px] uppercase tracking-widest2 text-copper">Wedding Journal</span>
        <p className="mt-5 font-serif text-3xl font-light text-ivory">Opening the story…</p>
      </section>
    );
  }

  if (unavailable || !story) {
    return (
      <>
        <SEO title="Wedding Story Unavailable | FRAMVIX Studio" description="This wedding story is not currently available." path={`/stories/project/${slug}`} />
        <section className="flex min-h-[75vh] flex-col items-center justify-center bg-void px-5 pt-28 text-center">
          <ImageOff className="h-8 w-8 text-copper" />
          <h1 className="mt-5 font-serif text-4xl font-light text-ivory">This Story Is Not Available.</h1>
          <p className="mt-4 max-w-md text-sm text-muted">The story may be unpublished or its website-publication permission may have changed.</p>
          <Link to="/stories" className="mt-8 inline-flex items-center gap-2 border border-copper px-6 py-3.5 text-xs uppercase tracking-editorial text-ivory hover:bg-copper hover:text-void">
            <ArrowLeft className="h-4 w-4" /> All Stories
          </Link>
        </section>
      </>
    );
  }

  const canonicalUrl = `${siteConfig.domain}/stories/project/${story.slug}`;

  return (
    <>
      <SEO
        title={`${story.title} — Wedding Story | FRAMVIX Studio`}
        description={story.intro}
        path={`/stories/project/${story.slug}`}
        image={story.coverUrl}
        type="article"
      />

      <section className="relative flex min-h-[78svh] items-end overflow-hidden bg-void pb-14 pt-32 sm:pb-20">
        <div className="absolute inset-0">
          <img src={story.coverUrl} alt={story.title} className="h-full w-full object-cover opacity-70" />
          <div className="absolute inset-0 bg-gradient-to-t from-void via-void/45 to-void/25" />
        </div>
        <div className="relative z-10 mx-auto w-full max-w-5xl px-5 sm:px-8">
          <Link to="/stories" className="mb-7 inline-flex items-center gap-2 text-xs uppercase tracking-editorial text-ivory/80 hover:text-copper">
            <ArrowLeft className="h-3.5 w-3.5" /> All Stories
          </Link>
          <span className="block text-[11px] uppercase tracking-widest2 text-copper">{story.eventType} · FRAMVIX Wedding Journal</span>
          <h1 className="mt-4 max-w-4xl font-serif text-4xl font-light leading-tight text-ivory sm:text-6xl lg:text-7xl">{story.title}</h1>
          {story.subtitle && <p className="mt-4 font-serif text-xl italic text-ivory/80 sm:text-2xl">{story.subtitle}</p>}
          <div className="mt-8 flex flex-wrap items-center gap-5 border-t border-ivory/20 pt-5 text-xs uppercase tracking-editorial text-muted">
            <span>{story.mediaCount} selected frames</span>
            <button type="button" onClick={() => void navigator.clipboard?.writeText(canonicalUrl)} className="inline-flex items-center gap-2 text-copper hover:text-ivory">
              Copy story link <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      <section className="border-t border-hairline bg-void py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-5 text-center sm:px-8">
          <Reveal>
            <p className="font-serif text-2xl font-light leading-relaxed text-ivory sm:text-3xl">{story.intro}</p>
          </Reveal>
        </div>
      </section>

      {story.albums.map((album, albumIndex) => {
        const photoItems = lightboxItems.filter((item) => item.category === album.category);
        return (
          <section key={album.id} className={albumIndex % 2 === 0 ? 'border-t border-hairline bg-charcoal/30 py-16 sm:py-24' : 'border-t border-hairline bg-void py-16 sm:py-24'}>
            <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-12">
              <SectionHeading eyebrow={album.category} title={album.title} subtitle={album.description || 'A selection of moments from this chapter.'} />
              <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {album.media.map((item, itemIndex) => {
                  const photoIndex = lightboxItems.findIndex((photo) => photo.id === item.id);
                  return (
                    <Reveal key={item.id} delay={itemIndex * 0.04}>
                      {item.mediaType === 'VIDEO' ? (
                        <VideoPlayer title={item.title || album.title} poster={story.coverUrl} videoUrl={item.signedUrl} sourceType="mp4" />
                      ) : (
                        <figure className="group border border-hairline bg-charcoal">
                          <button type="button" onClick={() => { if (photoIndex >= 0) setLightboxIndex(photoIndex); }} aria-label={`View ${item.title || album.title}`} className="relative block w-full overflow-hidden text-left">
                            <EditorialImage src={item.signedUrl} alt={item.title || story.title} aspect="landscape" imgClassName="group-hover:scale-[1.03]" />
                            <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center border border-ivory/25 bg-void/65 text-ivory opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100"><Expand className="h-3.5 w-3.5" /></span>
                          </button>
                          {(item.caption || item.title) && <figcaption className="px-4 py-3 text-xs text-muted">{item.caption || item.title}</figcaption>}
                        </figure>
                      )}
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </section>
        );
      })}

      {story.closingNote && (
        <section className="border-t border-hairline bg-charcoal/40 py-20 sm:py-24">
          <div className="mx-auto max-w-3xl px-5 text-center sm:px-8">
            <span className="text-[11px] uppercase tracking-widest2 text-copper">Closing Frame</span>
            <p className="mt-5 font-serif text-2xl font-light italic leading-relaxed text-ivory sm:text-3xl">“{story.closingNote}”</p>
          </div>
        </section>
      )}

      <BookingCTA />
      <Lightbox items={lightboxItems} currentIndex={lightboxIndex} onClose={() => setLightboxIndex(null)} onNavigate={setLightboxIndex} />
    </>
  );
}
