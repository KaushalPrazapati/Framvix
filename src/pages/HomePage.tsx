import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, Play, Sparkles } from 'lucide-react';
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
import { portfolioFrames } from '@/data/portfolio';
import { weddingStories } from '@/data/stories';
import { filmsCatalog } from '@/data/films';
import { siteConfig } from '@/data/siteConfig';
import type { FilmItem, MediaAsset } from '@/types/content';

const services = [
  { no: '01', label: 'Wedding Photography', intro: 'Candid moments, portraits and every ritual in between.', image: '/media/placeholders/bridal-portrait.jpg', category: 'Weddings' },
  { no: '02', label: 'Wedding Cinematography', intro: 'Your day, told through movement, voices and atmosphere.', image: '/media/placeholders/wedding-varmala.jpg', category: 'Wedding Films' },
  { no: '03', label: 'Pre-Wedding Stories', intro: 'A relaxed couple session with a visual direction of its own.', image: '/media/placeholders/prewedding-river.jpg', category: 'Pre-Weddings' },
  { no: '04', label: 'Engagements & Celebrations', intro: 'The gatherings and traditions that make it all personal.', image: '/media/placeholders/celebration-sangeet.jpg', category: 'Engagements' },
];

const questions = [
  { question: 'How do we check whether our date is available?', answer: 'Send your event date, city or venue, and the functions you are planning through the enquiry form. We will review the details and respond directly.' },
  { question: 'Do you travel outside Patna?', answer: 'Yes. FRAMVIX is based in Patna, Bihar and considers celebrations across India. Travel and event logistics are discussed in your written proposal.' },
  { question: 'Can we book photography and cinematography together?', answer: 'Yes. You can request still photography, cinematography or combined coverage. The final crew, schedule and deliverables are confirmed in your quote.' },
  { question: 'When will our photographs and films be delivered?', answer: 'Delivery timelines depend on the number of events and selected deliverables. The agreed timeline will be included in your proposal before confirmation.' },
  { question: 'Will our wedding be shared on the public website?', answer: 'No public sharing is assumed. Selected work is published only after the studio records the required client permission. Private galleries remain separate.' },
];

export function HomePage() {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activeFilm, setActiveFilm] = useState<FilmItem | null>(null);
  const displayFrames = portfolioFrames.slice(0, 6);
  const displayStories = weddingStories.filter((story) => story.isSampleShowcase).slice(0, 3);
  const displayFilms = filmsCatalog.filter((film) => Boolean(film.videoUrl) && film.sourceType !== 'pending').slice(0, 3);

  const openFrame = (item: MediaAsset) => {
    const index = displayFrames.findIndex((frame) => frame.id === item.id);
    setLightboxIndex(index < 0 ? 0 : index);
  };

  return (
    <>
      <SEO title="FRAMVIX Studio — Wedding Photography & Cinematography | Patna, India"
        description="Thoughtful wedding photography and cinematic films from FRAMVIX Studio, Patna. Documenting weddings, pre-weddings and celebrations across India." path="/" />
      <CinematicHero />

      <section className="fvx-trust-strip">
        <div className="fvx-trust-strip-inner">
          <div><span>01</span><strong>Photography</strong><small>Honest, emotion-led stills</small></div>
          <div><span>02</span><strong>Cinematography</strong><small>Films shaped around feeling</small></div>
          <div><span>03</span><strong>Private delivery</strong><small>Your memories, in your hands</small></div>
          <div><span>04</span><strong>Patna to India</strong><small>One studio, many stories</small></div>
        </div>
      </section>

      <section id="home-films" className="fvx-home-films">
        <div className="fvx-section-container">
          <div className="fvx-section-head-row">
            <SectionHeading eyebrow="FRAMVIX films" title="Feel the day all over again." subtitle="Wedding films, teasers and motion stories shaped around real moments and the atmosphere of your celebration." />
            <Link to="/films" className="fvx-round-link">Explore all films <ArrowUpRight size={16} /></Link>
          </div>
          <div className="fvx-film-showcase">
            {displayFilms.map((film, index) => (
              <article className={'fvx-film-card fvx-film-card-' + (index + 1)} key={film.id}>
                <button type="button" className="fvx-film-poster" onClick={() => setActiveFilm(film)} aria-label={'Play preview: ' + film.title}>
                  <img src={film.poster} alt={film.posterAlt} loading="lazy" />
                  <span className="fvx-film-play"><Play size={18} fill="currentColor" /></span>
                  <span className="fvx-film-length">{film.duration}</span>
                </button>
                <div className="fvx-film-info">
                  <span>{film.category} <i /> Studio preview</span>
                  <h3>{film.title}</h3>
                  <p>{film.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="fvx-home-about">
        <div className="fvx-section-container fvx-home-about-grid">
          <Reveal className="fvx-home-about-image">
            <EditorialImage src="/media/placeholders/studio-bts.jpg" alt="FRAMVIX Studio visual direction preview" aspect="portrait" className="h-full" priority />
            <span className="fvx-image-caption"><Sparkles size={13} /> A studio for your story</span>
          </Reveal>
          <Reveal className="fvx-home-about-copy" delay={0.1}>
            <span className="fvx-section-eyebrow"><i /> A little about FRAMVIX</span>
            <h2>We don’t just capture how it looked.<br /><em>We keep how it felt.</em></h2>
            <p>Every celebration has its own rhythm. We look for the grand moments everyone waits for—and the quieter gestures that make the day yours. Based in Patna, FRAMVIX brings wedding photography and cinema together with a thoughtful, personal approach.</p>
            <div className="fvx-home-about-points">
              <span><Check size={15} /> Emotion-led photography</span>
              <span><Check size={15} /> Story-first wedding films</span>
              <span><Check size={15} /> Permission-led public sharing</span>
            </div>
            <Link to="/about" className="fvx-round-link">Meet the studio <ArrowUpRight size={16} /></Link>
          </Reveal>
        </div>
      </section>

      <section className="fvx-home-services">
        <div className="fvx-section-container">
          <div className="fvx-section-head-row">
            <SectionHeading eyebrow="What we offer" title="Every celebration, thoughtfully covered." subtitle="From the first promise to the final dance, choose the stills and films that make sense for your day." />
            <Link to="/services" className="fvx-round-link">View all services <ArrowUpRight size={16} /></Link>
          </div>
          <div className="fvx-service-cards">
            {services.map((service) => (
              <Link key={service.no} to={'/services#' + service.category.toLowerCase().replaceAll(' ', '-')}
                className="fvx-service-card">
                <div className="fvx-service-card-image">
                  <img src={service.image} alt={service.label + ' preview'} loading="lazy" />
                  <span className="fvx-service-card-no">{service.no}</span>
                  <span className="fvx-service-card-arrow"><ArrowUpRight size={17} /></span>
                </div>
                <div className="fvx-service-card-copy">
                  <h3>{service.label}</h3>
                  <p>{service.intro}</p>
                  <span>Discover coverage <ArrowRight size={14} /></span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="fvx-home-gallery">
        <div className="fvx-section-container">
          <div className="fvx-section-head-row">
            <SectionHeading eyebrow="Selected gallery" title="A few frames. A thousand feelings." subtitle="Explore the visual direction across weddings, pre-weddings, engagements and celebrations." />
            <Link to="/work" className="fvx-round-link">View full gallery <ArrowUpRight size={16} /></Link>
          </div>
          <div className="fvx-home-gallery-grid">
            {displayFrames.slice(0, 5).map((frame, index) => (
              <button key={frame.id} type="button" onClick={() => openFrame(frame)}
                className={'fvx-home-gallery-tile fvx-home-gallery-tile-' + (index + 1)}
                aria-label={'Open preview frame: ' + frame.alt}>
                <img src={frame.src} alt={frame.alt} loading="lazy" />
                <span className="fvx-gallery-number">0{index + 1}</span>
                <span className="fvx-gallery-caption">{frame.category} <ArrowUpRight size={15} /></span>
              </button>
            ))}
          </div>
          <div className="fvx-preview-disclaimer"><i /> Studio direction preview images are illustrative, not presented as commissioned client work.</div>
        </div>
      </section>

      <section className="fvx-home-stories">
        <div className="fvx-section-container">
          <div className="fvx-section-head-row">
            <SectionHeading eyebrow="Wedding journals" title="Stories, told one chapter at a time." subtitle="Step inside the rituals, the people and the moments between them." />
            <Link to="/stories" className="fvx-round-link">Explore wedding stories <ArrowUpRight size={16} /></Link>
          </div>
          <div className="fvx-home-story-grid">
            {displayStories.map((story) => <StoryCard key={story.slug} story={story} aspect="landscape" />)}
          </div>
          <div className="fvx-preview-disclaimer"><i /> Sample stories show the storytelling format. Public client stories require recorded permission.</div>
        </div>
      </section>

      <section className="fvx-home-experience">
        <div className="fvx-section-container">
          <div className="fvx-section-head-row">
            <SectionHeading eyebrow="The FRAMVIX experience" title="Clear at every step." subtitle="Good work starts with a thoughtful conversation and finishes with a delivery plan you understand." />
          </div>
          <div className="fvx-experience-steps">
            <article><span>01</span><h3>Tell us your plans</h3><p>Share the date, venue, events and what matters most to you.</p></article>
            <article><span>02</span><h3>Shape the coverage</h3><p>We discuss the team, schedule, deliverables and a clear written quote.</p></article>
            <article><span>03</span><h3>Be present</h3><p>We work with care, letting real moments unfold without forcing the day.</p></article>
            <article><span>04</span><h3>Relive it privately</h3><p>Your photographs and films are delivered through a private client experience.</p></article>
          </div>
        </div>
      </section>

      <section className="fvx-home-faq">
        <div className="fvx-section-container fvx-home-faq-grid">
          <div className="fvx-home-faq-intro">
            <span className="fvx-section-eyebrow"><i /> Frequently asked</span>
            <h2>A few things<br /><em>worth knowing.</em></h2>
            <p>Have another question? Tell us what you are planning and we will help you work through it.</p>
            <Link to="/contact" className="fvx-round-link">Ask the studio <ArrowUpRight size={16} /></Link>
          </div>
          <div className="fvx-faq-list">
            {questions.map((item, index) => (
              <details key={item.question} className="fvx-faq-item" open={index === 0}>
                <summary><span>{item.question}</span><b aria-hidden="true">+</b></summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <BookingCTA headline="Your story deserves to be remembered beautifully."
        description="Tell us what you are celebrating. We will help you plan photography and films around the moments that matter." />
      <Lightbox items={displayFrames} currentIndex={lightboxIndex} onClose={() => setLightboxIndex(null)}
        onNavigate={(next) => setLightboxIndex(next)} />
      <VideoModal film={activeFilm} onClose={() => setActiveFilm(null)} />
    </>
  );
}
