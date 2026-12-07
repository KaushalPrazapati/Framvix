import { Link } from 'react-router-dom';
import { ArrowUpRight, Camera, Clapperboard, Heart, Users, Sparkles } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { PublicPageHero } from '@/components/PublicPageHero';
import { BookingCTA } from '@/components/BookingCTA';
import { Reveal } from '@/components/Reveal';

const services = [
  { id: 'wedding-photography', no: '01', label: 'MOMENTS', title: 'Wedding Photography', description: 'Candid expressions, family portraits, sacred rituals and the quiet details that become part of your family story.', image: '/media/placeholders/bridal-portrait.jpg', icon: Camera, items: ['Candid and documentary coverage', 'Couple and family portraits', 'Ceremony and ritual photographs', 'Curated edited image delivery'] },
  { id: 'pre-wedding', no: '02', label: 'ROMANCE', title: 'Pre-Wedding Shoots', description: 'A relaxed visual story made around your chemistry, a place you love and a little room to be yourselves.', image: '/media/placeholders/prewedding-river.jpg', icon: Heart, items: ['Concept and mood discussion', 'Location and schedule planning', 'Couple photography', 'Photo or film-led sessions'] },
  { id: 'candid-events', no: '03', label: 'CELEBRATIONS', title: 'Engagement & Wedding Events', description: 'The celebrations before and after the wedding day, captured with the same care as the main ceremony.', image: '/media/placeholders/celebration-sangeet.jpg', icon: Users, items: ['Engagement and ring ceremony', 'Mehndi and haldi', 'Sangeet and reception', 'Family and celebration coverage'] },
  { id: 'cinematography', no: '04', label: 'MOTION', title: 'Wedding Cinematography', description: 'A cinematic record of your day, built around real sound, movement and the atmosphere of the celebration.', image: '/media/placeholders/wedding-varmala.jpg', icon: Clapperboard, items: ['Wedding highlight films', 'Ceremony and event films', 'Natural audio moments', 'Short-form edits by request'] },
  { id: 'special-events', no: '05', label: 'EVERY CHAPTER', title: 'Special Events & Celebrations', description: 'Meaningful gatherings beyond the wedding—documented with a thoughtful, people-first approach.', image: '/media/placeholders/engagement-hands.jpg', icon: Sparkles, items: ['Anniversaries and family events', 'Birthday and milestone celebrations', 'Portrait sessions', 'Custom coverage discussions'] },
];

export function ServicesPage() {
  return (
    <>
      <SEO title="Wedding Photography & Cinematography Services | FRAMVIX Studio" description="Explore FRAMVIX Studio wedding photography, cinematography, pre-wedding, engagement and celebration coverage from Patna, Bihar." path="/services" />
      <section className="fvx-public-page-wrap">
        <div className="fvx-section-container">
          <PublicPageHero eyebrow="What we offer" title="Your moments," accent="beautifully told." description="From heartfelt wedding moments to cinematic celebrations, explore the photography and films FRAMVIX can shape around your story." imageSrc="/media/placeholders/wedding-varmala.jpg" imageAlt="Wedding cinematography visual direction preview" imageLabel="Wedding stories in motion" meta="Photography · Cinematography · Celebrations" />
          <div className="fvx-service-intro-row"><span>THE FRAMVIX SERVICE COLLECTION</span><p>Choose one discipline or bring your full celebration together. Every proposal is discussed around your event schedule and priorities.</p></div>
          <div className="fvx-service-catalogue">
            {services.map((service) => {
              const Icon = service.icon;
              return <Reveal key={service.id} className="fvx-service-feature"><div id={service.id} className="fvx-service-feature-anchor" />
                <div className="fvx-service-feature-image">
                  <img src={service.image} alt={service.title + ' visual direction preview'} loading="lazy" />
                  <span>{service.no} / {service.label}</span>
                </div>
                <div className="fvx-service-feature-copy">
                  <div className="fvx-service-feature-icon"><Icon size={20} /></div>
                  <h2>{service.title}</h2><p>{service.description}</p>
                  <ul>{service.items.map((item) => <li key={item}>{item}</li>)}</ul>
                  <Link to={'/contact?brief=' + encodeURIComponent('I would like to enquire about ' + service.title + '. Please share availability and coverage details.')} className="fvx-round-link">Enquire about this service <ArrowUpRight size={15} /></Link>
                </div>
              </Reveal>;
            })}
          </div>
          <div className="fvx-preview-disclaimer"><i /> Images on this page are studio direction previews. Client assignments are published only with permission.</div>
        </div>
      </section>
      <BookingCTA headline="Let's find the right coverage for your day." description="Share your date, venue and event schedule. We will help shape a considered photography and film plan." />
    </>
  );
}
