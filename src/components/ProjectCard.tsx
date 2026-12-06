import { Link } from 'react-router-dom';
import { ArrowUpRight, Expand } from 'lucide-react';
import { EditorialImage } from './EditorialImage';
import type { MediaAsset } from '@/types/content';

interface ProjectCardProps {
  item: MediaAsset;
  onSelect?: (item: MediaAsset) => void;
  className?: string;
}

export function ProjectCard({ item, onSelect, className = '' }: ProjectCardProps) {
  const handleClick = () => {
    if (onSelect) {
      onSelect(item);
    }
  };

  return (
    <article className={`group relative overflow-hidden border border-hairline/70 bg-charcoal ${className}`}>
      <button
        type="button"
        onClick={handleClick}
        className="block w-full text-left focus-visible:outline-none"
        aria-label={`View ${item.caption || item.alt}`}
      >
        <div className="relative overflow-hidden">
          <EditorialImage
            src={item.src}
            alt={item.alt}
            aspect={item.aspect}
            imgClassName="group-hover:scale-[1.03]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-void/85 via-void/15 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-95"
          />

          <div className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center border border-ivory/25 bg-void/55 text-ivory opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:opacity-100">
            <Expand className="h-3.5 w-3.5" strokeWidth={1.5} />
          </div>

          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
            <span className="text-[10px] font-medium uppercase tracking-widest2 text-copper">
              {item.category}
            </span>
            <h3 className="mt-1.5 font-serif text-xl font-light leading-snug text-ivory sm:text-2xl">
              {item.caption || item.alt}
            </h3>
          </div>
        </div>
      </button>

      {item.storySlug && (
        <div className="flex items-center justify-between border-t border-hairline/70 bg-void/60 px-5 py-3">
          <span className="text-[11px] uppercase tracking-editorial text-muted">
            {item.locationLabel || 'Featured Story'}
          </span>
          <Link
            to={`/stories/${item.storySlug}`}
            className="inline-flex items-center gap-1 text-[11px] uppercase tracking-editorial text-ivory transition-colors hover:text-copper"
          >
            <span>Open Story</span>
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      )}
    </article>
  );
}
