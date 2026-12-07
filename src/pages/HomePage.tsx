import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, Play } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { CinematicHero } from '@/components/CinematicHero';
import { EditorialImage } from '@/components/EditorialImage';
import { SectionHeading } from '@/components/SectionHeading';
import { Reveal } from '@/components/Reveal';
import { VideoModal } from '@/components/VideoModal';
import { BookingCTA } from '@/components/BookingCTA';
import { filmsCatalog } from '@/data/films';
import { portfolioFrames } from '@/data/portfolio';
import { siteConfig } from '@/data/siteConfig';
import type { FilmItem } from '@/types/content';

const offerings = [
  { number: '01', title: 'Wedding photography', description: 'A thoughtful record of the ceremony, the family, the details and everything in between.', image: '/media/placeholders/bridal-portrait.jpg', alt: 'Editorial bridal portrait preview', service: 'Wedding photography' },
  { number: '02', title: 'Wedding films', description: 'A moving keepsake shaped by atmosphere, natural sound and the emotion of the day.', image: '/media/placeholders/wedding-varmala.jpg', alt: 'Wedding ceremony film preview', service: 'Wedding cinematography' },
  { number: '03', title: 'Pre-wedding stories', description: 'An unhurried session built around your chemistry, a place you love and a little room to be yourselves.', image: '/media/placeholders/prewedding-river.jpg', alt: 'Pre-wedding photography preview beside a river', service: 'Pre-wedding photography and film' },
  { number: '04', title: 'Rituals & celebrations', description: 'Mehndi, haldi, engagement, sangeet and the gatherings that make a wedding a family story.', image: '/media/placeholders/mehndi-artistry.jpg', alt: 'Mehndi detail photography preview', service: 'Wedding events and celebrations' },
];

const process = [
  { number: '01', title: 'A conversation', copy: 'Tell us your date, venue, events and what matters most to you.' },
  { number: '02', title: 'A considered plan', copy: 'We shape the coverage, creative direction and deliverables around your celebration.' },
  { number: '03', title: 'Present, not posed', copy: 'On the day, we work with care—observing the real moments as they unfold.' },
  { number: '04', title: 'Made to revisit', copy: 'Your selected photographs and films are edited and delivered through a private client experience.' },
];

const questions = [
  { q: 'How do we check availability for our wedding date?', a: 'Send us your event date, city or venue, and the functions you are planning through the enquiry form. We will review the details and confirm the next steps directly.' },
  { q: 'Do you travel outside Patna?', a: 'Yes. FRAMVIX is based in Patna, Bihar and considers celebrations across India. Travel, stay and event logistics are discussed in the written proposal.' },
  { q: 'Can we book photography and cinematography together?', a: 'Yes. You can request still photography, cinematography or a combined coverage plan. The final crew, schedule and deliverables are confirmed in your quote.' },
  { q: 'When will we receive our photographs and films?', a: 'Delivery timelines depend on the number of events and the selected deliverables. Your proposal will state the agreed timeline before booking.' },
  { q: 'Will our photographs be shared publicly?', a: 'No public sharing is assumed. Selected work is published only after the studio records the required client permissions. Private client galleries remain separate.' },
  { q: 'Can we request an album or additional coverage?', a: 'Share your preferences in the enquiry. Album design, extra event coverage and other additions can be discussed and quoted as part of your coverage plan.' },
];

export function HomePage() {
  const [activeFilm, setActiveFilm] = useState<FilmItem | null>(null);
  const previewFrames = portfolioFrames.slice(0, 4);
  const previewFilms = filmsCatalog.filter((film) => film.videoUrl && film.sourceType !== 'pending').slice(0, 2);

  return (
    <>
      <SEO
        title="FRAMVIX Studio — Wedding Photography & Cinematography | Patna, India"
        description="Thoughtful wedding photography and cinematic films from FRAMVIX Studio, Patna. Documenting weddings, pre-weddings and celebrations across India."
        path="/"
      />
      <CinematicHero />

      <section id="studio-note" className="fvx-home-note">
        <div className="fvx-home-container fvx-home-note-grid">
          <Reveal className="fvx-home-note-copy">
            <span className="fvx-eyebrow"><i /> A studio for stories</span>
            <h2>Not just how it looked.<br /><em>How it felt.</em></h2>
            <p>There is the grand moment everyone waits for. And then there are the quieter ones—the hand held a little tighter, a parent watching from across the room, the laughter between rituals. We make room for both.</p>
            <p>Based in Patna and working across India, FRAMVIX brings photography and cinema together with a calm, thoughtful approach to your celebration.</p>
            <Link className="fvx-underlined-link" to="/about">Meet the studio <ArrowUpRight size={15} /></Link>
          </Reveal>
          <Reveal className="fvx-home-note-image" delay={0.1}>
            <EditorialImage src="/media/placeholders/studio-bts.jpg" alt="FRAMVIX studio direction preview" aspect="landscape" className="h-full" />
            <span className="fvx-image-note">STUDIO PREVIEW / 01</span>
          </Reveal>
        </div>
      </section>

      <section className="fvx-home-services">
        <div className="fvx-home-container">
          <div className="fvx-home-section-top">
            <SectionHeading eyebrow="What we create" title="One celebration. Many ways to remember." subtitle="Choose the coverage that fits your story. Every proposal is shaped around your event schedule and priorities." />
            <Link to="/services" className="fvx-underlined-link">View all services <ArrowUpRight size={15} /></Link>
          </div>
          <div className="fvx-home-offerings">
            {offerings.map((item) => (
              <Link key={item.number} to={`/contact?brief=${encodeURIComponent(`I am interested in ${item.service}.`)}`} className="fvx-home-offering">
                <div className="fvx-home-offering-image">
                  <img src={item.image} alt={item.alt} loading="lazy" />
                  <span>{item.number}</span>
                  <ArrowUpRight className="fvx-home-offering-arrow" size={18} />
                </div>
                <div className="fvx-home-offering-copy">
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <span>Explore coverage <ArrowRight size={14} /></span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="fvx-home-work">
        <div className="fvx-home-container">
          <div className="fvx-home-section-top">
            <SectionHeading eyebrow="A visual preview" title="Frames that hold a feeling." subtitle="A glimpse into the visual direction and image treatments we love. Replace these studio previews with approved FRAMVIX assignments before launch." />
            <Link to="/work" className="fvx-underlined-link">Open the portfolio <ArrowUpRight size={15} /></Link>
          </div>
          <div className="fvx-home-work-grid">
            {previewFrames.map((frame, index) => (
              <Link key={frame.id} to="/work" className={`fvx-home-frame fvx-home-frame-${index + 1}`}>
                <img src={frame.src} alt={frame.alt} loading="lazy" />
                <span className="fvx-home-frame-index">0{index + 1} / PREVIEW</span>
                <span className="fvx-home-frame-caption">{frame.category}<ArrowUpRight size={16} /></span>
              </Link>
            ))}
          </div>
          <p className="fvx-home-disclaimer"><span /> Images shown are studio direction previews, not represented as commissioned client work.</p>
        </div>
      </section>

      <section className="fvx-home-films">
        <div className="fvx-home-container">
          <div className="fvx-home-section-top">
            <SectionHeading eyebrow="Motion picture" title="The day, in motion." subtitle="A wedding film should bring you back to the voices, the atmosphere and the feeling—not just the schedule." />
            <Link to="/films" className="fvx-underlined-link">Visit FRAMVIX Films <ArrowUpRight size={15} /></Link>
          </div>
          <div className="fvx-home-film-grid">
            {previewFilms.map((film) => (
              <article className="fvx-home-film" key={film.id}>
                <button type="button" className="fvx-home-film-poster" onClick={() => setActiveFilm(film)} aria-label={`Play studio preview: ${film.title}`}>
                  <img src={film.poster} alt={film.posterAlt} loading="lazy" />
                  <span className="fvx-home-film-play"><Play size={20} fill="currentColor" /></span>
                  <span className="fvx-home-film-duration">{film.duration}</span>
                </button>
                <div className="fvx-home-film-meta"><span>{film.category}</span><span>Studio preview</span></div>
                <h3>{film.title}</h3>
                <p>{film.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="fvx-home-process">
        <div className="fvx-home-container">
          <SectionHeading eyebrow="The FRAMVIX experience" title="Clear from the first conversation." subtitle="The best work starts with good preparation. Here is how we take an enquiry from an idea to a finished keepsake." />
          <div className="fvx-home-process-grid">
            {process.map((step) => (
              <Reveal key={step.number} className="fvx-home-process-step">
                <span>{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.copy}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="fvx-home-trust">
        <div className="fvx-home-container fvx-home-trust-grid">
          <div>
            <span className="fvx-eyebrow"><i /> The FRAMVIX standard</span>
            <h2>Considered work.<br /><em>Careful delivery.</em></h2>
          </div>
          <div className="fvx-home-trust-list">
            <p><Check size={17} /> A plan built around your real event schedule</p>
            <p><Check size={17} /> Photography and films with a consistent visual approach</p>
            <p><Check size={17} /> Clear deliverables and timelines in your written quote</p>
            <p><Check size={17} /> Private client delivery and permission-led public publishing</p>
            <Link to="/packages" className="fvx-link-button fvx-link-button-outline">Explore coverage options <ArrowUpRight size={16} /></Link>
          </div>
        </div>
      </section>

      <section className="fvx-home-faq">
        <div className="fvx-home-container fvx-home-faq-grid">
          <div className="fvx-home-faq-intro">
            <span className="fvx-eyebrow"><i /> Before you enquire</span>
            <h2>A few things<br /><em>worth knowing.</em></h2>
            <p>Have a question not covered here? Send us your details and we will take it from there.</p>
            <Link to="/contact" className="fvx-underlined-link">Ask the studio <ArrowUpRight size={15} /></Link>
          </div>
          <div className="fvx-home-faq-list">
            {questions.map((item, index) => (
              <details key={item.q} className="fvx-faq-item" open={index === 0}>
                <summary><span>{item.q}</span><b aria-hidden="true">+</b></summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="fvx-home-words">
        <div className="fvx-home-container">
          <span className="fvx-eyebrow"><i /> A note on trust</span>
          <h2>Real voices.<br /><em>Never invented.</em></h2>
          <p>We only publish client words with permission. As approved testimonials are collected, this space will become a home for their own stories—not marketing scripts.</p>
          <Link to="/contact" className="fvx-text-link">Start a conversation <span>↗</span></Link>
        </div>
      </section>

      <BookingCTA
        headline="Let's make something worth coming back to."
        description="Tell us the date, the place and the moments you want to keep. We will help you shape the right coverage."
        ctaLabel="Enquire about your date"
      />
      <VideoModal film={activeFilm} onClose={() => setActiveFilm(null)} />
    </>
  );
}
