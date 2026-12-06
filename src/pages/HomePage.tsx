import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { CinematicHero } from '@/components/CinematicHero';
import { SectionHeading } from '@/components/SectionHeading';
import { EditorialImage } from '@/components/EditorialImage';
import { ProjectCard } from '@/components/ProjectCard';
import { StoryCard } from '@/components/StoryCard';
import { BookingCTA } from '@/components/BookingCTA';
import { Reveal } from '@/components/Reveal';
import { Lightbox } from '@/components/Lightbox';
import { VideoModal } from '@/components/VideoModal';
import { categoryShowcase, portfolioFrames } from '@/data/portfolio';
import { weddingStories } from '@/data/stories';
import { filmsCatalog } from '@/data/films';
import { testimonials } from '@/data/testimonials';
import type { FilmItem, MediaAsset } from '@/types/content';

const whyFramvixPillars = [
  {
    number: '01',
    title: 'Emotion-Driven Storytelling',
    description:
      'We watch for the unspoken gestures—a parent’s quiet breath, a fleeting glance during the pheras, and laughter that cannot be staged.',
  },
  {
    number: '02',
    title: 'Creative Visual Direction',
    description:
      'Every frame is composed with architectural balance, intentional negative space, and timeless shadow-and-light depth.',
  },
  {
    number: '03',
    title: 'Attention to Detail',
    description:
      'From heirloom weave and dark mehndi to ambient candlelight, we document the textures that bring your memory back in full.',
  },
  {
    number: '04',
    title: 'Professional Photography',
    description:
      'True-to-skin color science and fine-art darkroom restraint so your photographs feel dignified decades from today.',
  },
  {
    number: '05',
    title: 'Cinematic Filmmaking',
    description:
      'Narrative-led wedding films shaped by natural sound, measured pacing, and atmospheric color grading—never generic highlight templates.',
  },
  {
    number: '06',
    title: 'Personalized Experiences',
    description:
      'We take on select celebrations so every couple receives unhurried preparation, thoughtful guidance, and calm presence on the day.',
  },
];

export function HomePage() {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activeFilm, setActiveFilm] = useState<FilmItem | null>(null);

  const featuredFrames = portfolioFrames.filter((f) => f.featured).slice(0, 6);
  const featuredStories = weddingStories.slice(0, 3);
  const featuredFilms = filmsCatalog.filter((f) => f.sourceType !== 'pending').slice(0, 3);

  const handleOpenProjectLightbox = (item: MediaAsset) => {
    const idx = featuredFrames.findIndex((f) => f.id === item.id);
    setLightboxIndex(idx >= 0 ? idx : 0);
  };

  return (
    <>
      <SEO
        title="FRAMVIX Studio — Wedding Photography & Cinematography | Patna, India"
        description="Every frame holds a story. FRAMVIX Studio crafts timeless wedding photography and cinematic films from Patna, Bihar — available across India."
        path="/"
      />

      {/* Section 2 — Cinematic Hero */}
      <CinematicHero />

      {/* Section 3 — Brand Introduction */}
      <section
        id="brand-introduction"
        className="border-t border-hairline bg-void py-24 sm:py-32"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-12">
          <div className="lg:col-span-6">
            <Reveal>
              <span className="inline-flex items-center gap-3 text-[11px] font-medium uppercase tracking-widest2 text-copper">
                <span className="h-px w-6 bg-copper/60" aria-hidden="true" />
                The Philosophy
              </span>
              <h2 className="mt-5 font-serif text-4xl font-light leading-[1.1] text-ivory sm:text-5xl lg:text-6xl">
                Not Just Moments. Stories That Stay.
              </h2>
              <p className="mt-7 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                Every celebration has a rhythm. Every couple has a story. At FRAMVIX Studio, we
                capture the emotions, details and unforgettable moments that make your story
                uniquely yours.
              </p>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted/85">
                Rooted in Patna and travelling across India, we work quietly in the midst of the
                joy—framing weddings with editorial restraint and cinematic honesty.
              </p>
              <div className="mt-9">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 border-b border-copper/70 pb-1.5 text-xs font-medium uppercase tracking-editorial text-ivory transition-colors hover:border-copper hover:text-copper"
                >
                  <span>Discover Our Approach</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-6">
            <Reveal delay={0.12}>
              <div className="grid grid-cols-12 gap-4 sm:gap-6">
                <div className="col-span-7 pt-10">
                  <EditorialImage
                    src="/media/placeholders/bridal-portrait.jpg"
                    alt="Fine-art bridal portrait in soft directional window light"
                    aspect="portrait"
                    className="border border-hairline"
                  />
                </div>
                <div className="col-span-5">
                  <EditorialImage
                    src="/media/placeholders/couple-embrace.jpg"
                    alt="Couple embrace in warm twilight rim light"
                    aspect="portrait"
                    className="border border-hairline"
                  />
                  <p className="mt-3 text-[11px] uppercase tracking-editorial text-muted">
                    Every Frame Holds a Story
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Section 4 — Featured Work */}
      <section className="border-t border-hairline bg-charcoal/50 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <SectionHeading
              eyebrow="Selected Portfolio"
              title="A Collection of Beautiful Stories."
              subtitle="Editorial frames curated across weddings, pre-weddings, and intimate celebrations."
            />
            <Reveal delay={0.1}>
              <Link
                to="/work"
                className="inline-flex items-center gap-2 border border-hairline px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory transition-colors hover:border-copper hover:text-copper"
              >
                <span>Explore All Work</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Reveal>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-7">
            {featuredFrames.map((item, idx) => {
              const spanClasses = [
                'md:col-span-7',
                'md:col-span-5',
                'md:col-span-5',
                'md:col-span-7',
                'md:col-span-6',
                'md:col-span-6',
              ];
              return (
                <Reveal key={item.id} delay={(idx % 2) * 0.08} className={spanClasses[idx] ?? 'md:col-span-6'}>
                  <ProjectCard item={item} onSelect={handleOpenProjectLightbox} className="h-full" />
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 5 — Photography Categories */}
      <section className="border-t border-hairline bg-void py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <SectionHeading
            eyebrow="Disciplines"
            title="Curated Around Every Chapter."
            subtitle="Explore photography crafted for every gathering—from quiet henna afternoons to midnight vows."
          />

          <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {categoryShowcase.map((cat, idx) => (
              <Reveal key={cat.category} delay={idx * 0.06}>
                <Link
                  to={`/work?category=${encodeURIComponent(cat.category)}`}
                  className="group relative block overflow-hidden border border-hairline bg-charcoal"
                >
                  <EditorialImage
                    src={cat.image}
                    alt={cat.alt}
                    aspect="portrait"
                    imgClassName="group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-void via-void/35 to-transparent opacity-90 transition-opacity duration-500 group-hover:opacity-95"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <span className="text-[10px] uppercase tracking-widest2 text-copper">
                      0{idx + 1}
                    </span>
                    <h3 className="mt-1 font-serif text-2xl font-light text-ivory transition-colors group-hover:text-copper">
                      {cat.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">
                      {cat.subtitle}
                    </p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Section 6 — Wedding Stories */}
      <section className="border-t border-hairline bg-charcoal/40 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <SectionHeading
              eyebrow="Editorial Journals"
              title="Every Love Story Deserves Its Own Frame."
              subtitle="Step inside complete celebrations—told chapter by chapter through still photographs and motion."
            />
            <Reveal delay={0.1}>
              <Link
                to="/stories"
                className="inline-flex items-center gap-2 border border-hairline px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory transition-colors hover:border-copper hover:text-copper"
              >
                <span>All Wedding Stories</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Reveal>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {featuredStories.map((story, idx) => (
              <Reveal key={story.slug} delay={idx * 0.08}>
                <StoryCard story={story} aspect="landscape" className="h-full" />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Section 7 — Cinematic Films */}
      <section className="border-t border-hairline bg-void py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <SectionHeading
              eyebrow="Cinematography"
              title="Feel Every Moment Again."
              subtitle="Motion studies graded in warm darkroom tones—designed to preserve voice, atmosphere, and emotion."
            />
            <Reveal delay={0.1}>
              <Link
                to="/films"
                className="inline-flex items-center gap-2 border border-hairline px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory transition-colors hover:border-copper hover:text-copper"
              >
                <span>Explore Films</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Reveal>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-7 lg:grid-cols-3">
            {featuredFilms.map((film, idx) => (
              <Reveal key={film.id} delay={idx * 0.08}>
                <article className="group border border-hairline bg-charcoal/50">
                  <button
                    type="button"
                    onClick={() => setActiveFilm(film)}
                    aria-label={`Play film: ${film.title}`}
                    className="relative block w-full overflow-hidden text-left"
                  >
                    <EditorialImage
                      src={film.poster}
                      alt={film.posterAlt}
                      aspect="wide"
                      imgClassName="group-hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-void/40 transition-colors duration-300 group-hover:bg-void/25"
                    />
                    <span className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-ivory/60 bg-void/70 text-ivory backdrop-blur-sm transition-all duration-300 group-hover:scale-105 group-hover:border-copper group-hover:text-copper">
                      <Play className="ml-0.5 h-5 w-5" strokeWidth={1.5} />
                    </span>
                    <span className="absolute bottom-3 right-3 border border-ivory/20 bg-void/80 px-2.5 py-1 text-[10px] uppercase tracking-editorial text-ivory">
                      {film.duration}
                    </span>
                  </button>

                  <div className="p-6">
                    <span className="text-[10px] uppercase tracking-widest2 text-copper">
                      {film.category}
                    </span>
                    <h3 className="mt-2 font-serif text-2xl font-light text-ivory">
                      {film.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm text-muted">{film.description}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Section 8 — Why FRAMVIX */}
      <section className="border-t border-hairline bg-charcoal/40 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <SectionHeading
            eyebrow="Craft & Ethos"
            title="Why Couples Choose FRAMVIX."
            subtitle="No fabricated claims—only deliberate visual craft, sincere presence, and respect for your celebration."
          />

          <div className="mt-14 grid grid-cols-1 gap-px border border-hairline bg-hairline sm:grid-cols-2 lg:grid-cols-3">
            {whyFramvixPillars.map((pillar, idx) => (
              <Reveal key={pillar.number} delay={idx * 0.05} className="bg-void p-8 sm:p-10">
                <span className="text-xs font-medium uppercase tracking-widest2 text-copper">
                  {pillar.number}
                </span>
                <h3 className="mt-4 font-serif text-2xl font-light text-ivory">
                  {pillar.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{pillar.description}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Section 9 — Testimonials (Rendered strictly when real client testimonials are configured) */}
      {testimonials.length > 0 && (
        <section className="border-t border-hairline bg-void py-24 sm:py-32">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
            <SectionHeading eyebrow="Kind Words" title="From Our Couples." align="center" />
            <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((t) => (
                <blockquote
                  key={t.id}
                  className="flex flex-col justify-between border border-hairline bg-charcoal/50 p-8"
                >
                  <p className="font-serif text-xl font-light italic leading-relaxed text-ivory">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <footer className="mt-6 border-t border-hairline pt-4">
                    <p className="text-sm font-medium text-ivory">{t.author}</p>
                    <p className="mt-0.5 text-xs uppercase tracking-editorial text-copper">
                      {t.context}
                    </p>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Section 10 — Booking CTA */}
      <BookingCTA />

      {/* Lightbox & Film Modal */}
      <Lightbox
        items={featuredFrames}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(next) => setLightboxIndex(next)}
      />
      <VideoModal film={activeFilm} onClose={() => setActiveFilm(null)} />
    </>
  );
}
