import { Link } from 'react-router-dom';
import { ArrowUpRight, Camera, Clapperboard, Heart, MapPin } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { PublicPageHero } from '@/components/PublicPageHero';
import { SectionHeading } from '@/components/SectionHeading';
import { BookingCTA } from '@/components/BookingCTA';
import { Reveal } from '@/components/Reveal';
import { siteConfig } from '@/data/siteConfig';

const principles = [
  { no: '01', icon: Heart, title: 'People before poses', copy: 'We pay attention to the real people and relationships at the centre of a wedding, making space for candid moments as they happen.' },
  { no: '02', icon: Camera, title: 'A considered eye', copy: 'From portraits to rituals and details, each frame is approached with care for light, composition and the atmosphere of the day.' },
  { no: '03', icon: Clapperboard, title: 'Stories in motion', copy: 'Our films bring together movement, natural sound and the emotion of a celebration, so the day feels close every time you revisit it.' },
];

export function AboutPage() {
  return (
    <>
      <SEO title="About FRAMVIX Studio — Our Story & Creative Approach" description="Meet FRAMVIX Studio, a wedding photography and cinematography studio based in Patna, Bihar and available across India." path="/about" />
      <section className="fvx-public-page-wrap">
        <div className="fvx-section-container">
          <PublicPageHero eyebrow="Behind the frames" title="A little about" accent="the people behind the camera." description="FRAMVIX Studio is a Patna-based wedding photography and cinematography practice, built around thoughtful visual direction and the belief that the smallest moments often stay with us the longest." imageSrc="/media/placeholders/studio-bts.jpg" imageAlt="Studio direction preview from the FRAMVIX visual archive" imageLabel="The FRAMVIX perspective" meta="Patna, Bihar · Available across India" />
          <div className="fvx-founder-panel">
            <Reveal className="fvx-founder-image">
              <img src="/media/placeholders/studio-bts.jpg" alt="FRAMVIX Studio behind-the-scenes visual preview" />
              <span>FRAMVIX / THE STUDIO</span>
            </Reveal>
            <Reveal className="fvx-founder-copy" delay={0.1}>
              <span className="fvx-section-eyebrow"><i /> Founder &amp; creative direction</span>
              <h2>Crafted with intent.<br /><em>Led by a love for stories.</em></h2>
              <p>Founded by {siteConfig.founderHandle}, FRAMVIX Studio brings a director’s eye for composition and mood to Indian weddings—treating every ceremony, portrait and highlight film as a singular body of visual work.</p>
              <p>Based in Patna, we are available for weddings and celebrations across India. Every assignment begins with understanding the people, the place and the feeling you want to remember.</p>
              <div className="fvx-founder-meta"><span><MapPin size={15} /> {siteConfig.locationFull}</span><a href={siteConfig.instagramUrl} target="_blank" rel="noopener noreferrer">@framvix_studio <ArrowUpRight size={13} /></a></div>
              <Link to="/contact" className="fvx-pill-button fvx-pill-button-solid">Get in touch <ArrowUpRight size={16} /></Link>
            </Reveal>
          </div>
        </div>
      </section>
      <section className="fvx-about-principles">
        <div className="fvx-section-container">
          <SectionHeading eyebrow="The way we see it" title="Thoughtful in every frame." subtitle="A simple creative philosophy guides how we approach photography, cinematography and the experience around it." />
          <div className="fvx-principle-grid">
            {principles.map((item) => {
              const Icon = item.icon;
              return <Reveal key={item.no} className="fvx-principle-card">
                <div className="fvx-principle-icon"><Icon size={20} /></div>
                <span>{item.no}</span><h3>{item.title}</h3><p>{item.copy}</p>
              </Reveal>;
            })}
          </div>
        </div>
      </section>
      <section className="fvx-about-disciplines">
        <div className="fvx-section-container">
          <div className="fvx-about-discipline-grid">
            <article><span>01 / STILL</span><h2>Photographs<br /><em>to come back to.</em></h2><p>Wedding photography that balances candid moments, portraits, rituals, family and the details that make the celebration personal.</p><Link to="/work">Explore the gallery <ArrowUpRight size={15} /></Link></article>
            <article><span>02 / MOTION</span><h2>Films that bring<br /><em>the day alive.</em></h2><p>Wedding cinematography shaped around real sound, movement, music and the atmosphere of the people in the room.</p><Link to="/films">Watch the films <ArrowUpRight size={15} /></Link></article>
          </div>
        </div>
      </section>
      <BookingCTA headline="A good story starts with a conversation." description="Tell us about your celebration, and let’s begin with the details that matter to you." />
    </>
  );
}
