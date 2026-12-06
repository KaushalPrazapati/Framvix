import { Expand } from 'lucide-react';
import { EditorialImage } from './EditorialImage';
import { Reveal } from './Reveal';
import type { MediaAsset } from '@/types/content';

interface GalleryGridProps {
  frames: MediaAsset[];
  onOpenLightbox: (index: number) => void;
}

export function GalleryGrid({ frames, onOpenLightbox }: GalleryGridProps) {
  if (frames.length === 0) {
    return (
      <div className="border border-hairline bg-charcoal/40 px-6 py-16 text-center">
        <p className="font-serif text-2xl font-light text-ivory">No frames in this category yet.</p>
        <p className="mt-2 text-sm text-muted">
          Select another category to continue exploring the portfolio.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-7">
      {frames.map((frame, index) => {
        // Editorial asymmetric span rhythm across 12 columns
        const mod = index % 5;
        const spanClass =
          mod === 0
            ? 'md:col-span-7'
            : mod === 1
              ? 'md:col-span-5'
              : mod === 2
                ? 'md:col-span-4'
                : mod === 3
                  ? 'md:col-span-4'
                  : 'md:col-span-4';

        return (
          <Reveal key={frame.id} delay={(index % 3) * 0.06} className={spanClass}>
            <figure className="group relative flex h-full flex-col border border-hairline/80 bg-charcoal">
              <button
                type="button"
                onClick={() => onOpenLightbox(index)}
                className="relative block w-full overflow-hidden text-left focus-visible:outline-none"
                aria-label={`Open ${frame.caption || frame.alt} in fullscreen lightbox`}
              >
                <EditorialImage
                  src={frame.src}
                  alt={frame.alt}
                  aspect={mod === 0 ? 'wide' : mod === 1 ? 'landscape' : 'portrait'}
                  imgClassName="group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-void/80 via-transparent to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-90"
                />
                <div className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center border border-ivory/25 bg-void/60 text-ivory opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
                  <Expand className="h-3.5 w-3.5" strokeWidth={1.5} />
                </div>
              </button>

              <figcaption className="flex items-center justify-between gap-4 px-5 py-4">
                <div className="min-w-0">
                  <span className="block text-[10px] uppercase tracking-widest2 text-copper">
                    {frame.category}
                  </span>
                  <p className="mt-1 truncate text-sm text-ivory/90">
                    {frame.caption || frame.alt}
                  </p>
                </div>
              </figcaption>
            </figure>
          </Reveal>
        );
      })}
    </div>
  );
}
