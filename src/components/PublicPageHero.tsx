import { ArrowDown, ArrowUpRight, Sparkles } from 'lucide-react';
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
    <section className={`fvx-public-page-hero ${compact ? 'is-compact' : ''}`}>
      <div className="fvx-public-page-hero-glow" aria-hidden="true" />
      <div className="fvx-public-page-hero-grid">
        <div className="fvx-public-page-hero-copy">
          <span className="fvx-public-kicker"><Sparkles className="h-3 w-3"/>{eyebrow}</span>
          <h1>{title}{accent && <> <em>{accent}</em></>}</h1>
          <p>{description}</p>
          <div className="fvx-public-page-meta">
            <span>{meta}</span>
            <span className="fvx-public-page-meta-dot"/>
            <span>Stories worth reliving</span>
          </div>
          <a href="#collection-content" className="fvx-public-page-scroll">
            Explore the collection <ArrowDown className="h-3.5 w-3.5"/>
          </a>
        </div>

        {imageSrc && (
          <div className="fvx-public-page-visual">
            <div className="fvx-public-page-visual-frame">
              <EditorialImage
                src={imageSrc}
                alt={imageAlt}
                aspect="portrait"
                className="h-full"
                imgClassName="fvx-public-page-visual-image"
                priority
              />
              <div className="fvx-public-page-visual-shade" aria-hidden="true"/>
              <div className="fvx-public-page-visual-caption">
                <span>{imageLabel}</span>
                <ArrowUpRight className="h-4 w-4"/>
              </div>
            </div>
            <span className="fvx-public-page-visual-ring ring-a" aria-hidden="true"/>
            <span className="fvx-public-page-visual-ring ring-b" aria-hidden="true"/>
            <span className="fvx-public-page-visual-index" aria-hidden="true">F / STUDIO</span>
          </div>
        )}
      </div>
      <div className="fvx-public-page-hero-bottom" aria-hidden="true">
        <span>FRAMVIX STUDIO</span><span>VISUAL JOURNALS / {eyebrow.toUpperCase()}</span>
      </div>
    </section>
  );
}
