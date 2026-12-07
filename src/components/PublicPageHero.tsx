import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { EditorialImage } from '@/components/EditorialImage';

interface PublicPageHeroProps {
  eyebrow: string;
  title: string;
  accent?: string;
  description: string;
  imageSrc?: string;
  imageAlt?: string;
  imageLabel?: string;
  meta?: string;
  compact?: boolean;
}

export function PublicPageHero({
  eyebrow,
  title,
  accent,
  description,
  imageSrc,
  imageAlt = '',
  imageLabel = 'A FRAMVIX frame',
  meta = 'Patna, India · Available across India',
  compact = false,
}: PublicPageHeroProps) {
  return (
    <section className={'fvx-page-hero' + (compact ? ' is-compact' : '')}>
      <div className="fvx-page-hero-copy">
        <span className="fvx-page-eyebrow"><i /> {eyebrow}</span>
        <h1>{title}{accent && <> <em>{accent}</em></>}</h1>
        <p>{description}</p>
        <div className="fvx-page-hero-meta"><span>{meta}</span><span className="fvx-page-meta-dot" /><span>Stories worth reliving</span></div>
        <a href="#collection-content" className="fvx-page-scroll">Explore this collection <ArrowDown size={14} /></a>
      </div>
      {imageSrc && (
        <div className="fvx-page-hero-visual">
          <EditorialImage src={imageSrc} alt={imageAlt} aspect="wide" className="h-full"
            imgClassName="fvx-page-hero-image" priority />
          <div className="fvx-page-visual-gradient" aria-hidden="true" />
          <div className="fvx-page-visual-caption"><span>{imageLabel}</span><ArrowUpRight size={15} /></div>
          <span className="fvx-page-visual-index">F / STUDIO</span>
        </div>
      )}
    </section>
  );
}
