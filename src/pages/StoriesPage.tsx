import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BookOpen } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { SectionHeading } from '@/components/SectionHeading';
import { CategoryFilter } from '@/components/CategoryFilter';
import { StoryCard } from '@/components/StoryCard';
import { EditorialImage } from '@/components/EditorialImage';
import { BookingCTA } from '@/components/BookingCTA';
import { Reveal } from '@/components/Reveal';
import { weddingStories } from '@/data/stories';

export function StoriesPage() {
  const publishedStories = weddingStories.filter((story) => !story.isSampleShowcase && !story.coverImage.includes('/media/placeholders/'));

  const categories = useMemo(() => {
    const unique = Array.from(new Set(publishedStories.map((s) => s.category)));
    return ['All', ...unique] as const;
  }, [publishedStories]);

  const [activeCategory, setActiveCategory] = useState<string>('All');

  const filteredStories = useMemo(() => {
    if (activeCategory === 'All') return publishedStories;
    return publishedStories.filter((story) => story.category === activeCategory);
  }, [activeCategory, publishedStories]);

  const featuredLead = filteredStories[0];
  const remainingStories = filteredStories.slice(1);

  return (
    <>
      <SEO
        title="Wedding Stories — Editorial Journals | FRAMVIX Studio"
        description="Explore complete wedding and pre-wedding stories told chapter by chapter by FRAMVIX Studio."
        path="/stories"
      />

      <section className="bg-void pb-24 pt-32 sm:pb-32 sm:pt-40">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <SectionHeading
            eyebrow="Wedding Journals"
            title="Every Love Story Deserves Its Own Frame."
            subtitle="Dedicated visual essays structured into intimate chapters—from quiet beginnings to the final celebration."
          />

          <div className="mt-12">
            <CategoryFilter
              categories={categories}
              active={activeCategory}
              onChange={setActiveCategory}
              ariaLabel="Wedding story categories"
            />
          </div>

          {featuredLead && (
            <Reveal className="mt-12">
              <article className="group grid grid-cols-1 overflow-hidden border border-hairline bg-charcoal/50 lg:grid-cols-12">
                <Link
                  to={`/stories/${featuredLead.slug}`}
                  className="relative block overflow-hidden lg:col-span-7"
                >
                  <EditorialImage
                    src={featuredLead.coverImage}
                    alt={featuredLead.coverAlt}
                    aspect="wide"
                    priority
                    className="h-full"
                    imgClassName="group-hover:scale-[1.03]"
                  />
                </Link>

                <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="border border-ivory/20 px-3 py-1 text-[10px] uppercase tracking-widest2 text-ivory">
                        Featured Story
                      </span>
                      <span className="border border-copper/40 px-3 py-1 text-[10px] uppercase tracking-widest2 text-copper">
                        {featuredLead.category}
                      </span>
                    </div>

                    <p className="mt-6 text-xs uppercase tracking-editorial text-muted">
                      {featuredLead.location}
                    </p>
                    <Link to={`/stories/${featuredLead.slug}`} className="mt-2 block">
                      <h2 className="font-serif text-3xl font-light text-ivory transition-colors group-hover:text-copper sm:text-4xl">
                        {featuredLead.title}
                      </h2>
                    </Link>
                    <p className="mt-1 font-serif text-lg italic text-muted">
                      {featuredLead.subtitle}
                    </p>
                    <p className="mt-5 text-sm leading-relaxed text-muted">
                      {featuredLead.intro}
                    </p>
                  </div>

                  <div className="mt-8 flex items-center justify-between border-t border-hairline pt-5">
                    <span className="text-xs uppercase tracking-editorial text-muted">
                      {featuredLead.chapters.length} Chapters
                    </span>
                    <Link
                      to={`/stories/${featuredLead.slug}`}
                      className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-editorial text-copper transition-colors hover:text-ivory"
                    >
                      <span>Explore Story</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </article>
            </Reveal>
          )}

          {remainingStories.length > 0 && (
            <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2">
              {remainingStories.map((story, idx) => (
                <Reveal key={story.slug} delay={idx * 0.08}>
                  <StoryCard story={story} aspect="landscape" className="h-full" />
                </Reveal>
              ))}
            </div>
          )}
          {!featuredLead && (
            <div className="mt-12 fvx-empty-state">
              <div className="max-w-lg">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#d6a36d]/20 bg-[#d6a36d]/[0.08] text-[#e6b987]"><BookOpen className="h-6 w-6" /></span>
                <h2 className="mt-5 font-serif text-3xl font-light text-white sm:text-4xl">Stories worth sharing, soon.</h2>
                <p className="mt-3 text-sm leading-relaxed text-white/50">This journal is reserved for real couples and real celebrations captured by FRAMVIX Studio. We are preparing the first stories for publication.</p>
                <Link to="/contact" className="fvx-button-secondary mt-6">Start your story <ArrowUpRight className="h-4 w-4" /></Link>
              </div>
            </div>
          )}
        </div>
      </section>

      <BookingCTA />
    </>
  );
}
