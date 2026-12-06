import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SEO } from '@/components/SEO';
import { SectionHeading } from '@/components/SectionHeading';
import { CategoryFilter } from '@/components/CategoryFilter';
import { GalleryGrid } from '@/components/GalleryGrid';
import { Lightbox } from '@/components/Lightbox';
import { BookingCTA } from '@/components/BookingCTA';
import { portfolioCategories, portfolioFrames } from '@/data/portfolio';
import type { PortfolioCategory } from '@/types/content';

export function WorkPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const paramCategory = searchParams.get('category') as PortfolioCategory | null;

  const initialCategory: PortfolioCategory =
    paramCategory && portfolioCategories.includes(paramCategory) ? paramCategory : 'All';

  const [activeCategory, setActiveCategory] = useState<PortfolioCategory>(initialCategory);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    if (paramCategory && portfolioCategories.includes(paramCategory)) {
      setActiveCategory(paramCategory);
    } else if (!paramCategory) {
      setActiveCategory('All');
    }
  }, [paramCategory]);

  const handleCategoryChange = (category: PortfolioCategory) => {
    setActiveCategory(category);
    setLightboxIndex(null);
    if (category === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ category });
    }
  };

  const filteredFrames = useMemo(() => {
    if (activeCategory === 'All') return portfolioFrames;
    return portfolioFrames.filter((frame) => frame.category === activeCategory);
  }, [activeCategory]);

  return (
    <>
      <SEO
        title="Selected Frames — Photography Portfolio | FRAMVIX Studio"
        description="Explore curated wedding, pre-wedding, engagement, mehndi, and celebration photography by FRAMVIX Studio."
        path="/work"
      />

      <section className="bg-void pb-20 pt-32 sm:pb-28 sm:pt-40">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <SectionHeading
            eyebrow="Portfolio"
            title="Selected Frames."
            subtitle="A glimpse into the stories we've been fortunate to capture."
          />

          <div className="mt-12">
            <CategoryFilter
              categories={portfolioCategories}
              active={activeCategory}
              onChange={handleCategoryChange}
              ariaLabel="Portfolio categories"
            />
          </div>

          <div className="mt-4 flex items-center justify-between text-xs uppercase tracking-editorial text-muted">
            <span>
              Showing {filteredFrames.length}{' '}
              {filteredFrames.length === 1 ? 'Frame' : 'Frames'}
            </span>
            <span className="hidden sm:inline">Click any photograph for fullscreen view</span>
          </div>

          <div className="mt-10">
            <GalleryGrid frames={filteredFrames} onOpenLightbox={(idx) => setLightboxIndex(idx)} />
          </div>
        </div>
      </section>

      <BookingCTA />

      <Lightbox
        items={filteredFrames}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(next) => setLightboxIndex(next)}
      />
    </>
  );
}
