import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { EditorialImage } from './EditorialImage';
import type { AspectPreset, WeddingStory } from '@/types/content';

interface StoryCardProps {
  story: WeddingStory;
  aspect?: AspectPreset;
  className?: string;
}

export function StoryCard({ story, aspect = 'landscape', className = '' }: StoryCardProps) {
  const totalPhotos = story.chapters.reduce((sum, ch) => sum + ch.images.length, 0);

  return (
    <article
      className={`group flex flex-col border border-hairline bg-charcoal/50 transition-colors duration-500 hover:border-copper/50 ${className}`}
    >
      <Link to={`/stories/${story.slug}`} className="block overflow-hidden">
        <div className="relative overflow-hidden">
          <EditorialImage
            src={story.coverImage}
            alt={story.coverAlt}
            aspect={aspect}
            imgClassName="group-hover:scale-[1.03]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-void/70 via-transparent to-transparent"
          />
          <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
            <span className="border border-ivory/20 bg-void/75 px-3 py-1 text-[10px] uppercase tracking-widest2 text-ivory backdrop-blur-sm">
              {story.category}
            </span>
            {story.isSampleShowcase && (
              <span className="border border-copper/40 bg-void/75 px-2.5 py-1 text-[10px] uppercase tracking-editorial text-copper backdrop-blur-sm">
                Editorial Showcase
              </span>
            )}
          </div>
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
        <div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] uppercase tracking-editorial text-muted">
            <span>{story.location}</span>
            {totalPhotos > 0 && (
              <>
                <span className="h-1 w-1 rounded-full bg-copper/70" aria-hidden="true" />
                <span>{totalPhotos} Photographs</span>
              </>
            )}
          </div>

          <Link to={`/stories/${story.slug}`} className="mt-3 block">
            <h3 className="font-serif text-2xl font-light text-ivory transition-colors duration-300 group-hover:text-copper sm:text-3xl">
              {story.title}
            </h3>
          </Link>

          <p className="mt-3 text-sm leading-relaxed text-muted">{story.intro}</p>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-hairline pt-4">
          <span className="text-[11px] uppercase tracking-editorial text-muted">
            {story.chapters.length} {story.chapters.length === 1 ? 'Chapter' : 'Chapters'}
          </span>
          <Link
            to={`/stories/${story.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-editorial text-ivory transition-colors duration-300 hover:text-copper"
          >
            <span>View Story</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
