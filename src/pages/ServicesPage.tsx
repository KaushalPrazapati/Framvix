import { Link } from 'react-router-dom';
import { ArrowUpRight, Camera, Clapperboard, Heart, Images, Users } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { BookingCTA } from '@/components/BookingCTA';
import { Reveal } from '@/components/Reveal';
import { SectionHeading } from '@/components/SectionHeading';

const services = [
  { icon: Camera, no: '01', title: 'Wedding photography', image: '/media/placeholders/bridal-portrait.jpg', summary: 'A complete still-image record of your celebration—from portraits and rituals to the people who make the day.', details: ['Couple and family portraits', 'Ceremony and candid coverage', 'Details, rituals and celebrations', 'Curated edited photographs'] },
  { icon: Clapperboard, no: '02', title: 'Wedding cinematography', image: '/media/placeholders/wedding-varmala.jpg', summary: 'A film-led approach that preserves movement, real sound and the atmosphere of the day.', details: ['Wedding highlight film', 'Ceremony and event coverage', 'Natural audio moments', 'Short-form social edits by request'] },
  { icon: Heart, no: '03', title: 'Pre-wedding stories', image: '/media/placeholders/prewedding-river.jpg', summary: 'A relaxed session planned around a location, a visual mood and the way you are together.', details: ['Concept and location discussion', 'Couple portraits', 'Photo or film-led sessions', 'Travel planning where required'] },
  { icon: Users, no: '04', title: 'Engagement & family events', image: '/media/placeholders/engagement-hands.jpg', summary: 'The first celebrations, family gatherings and meaningful moments before the wedding day.', details: ['Engagement and ring ceremony', 'Family portraits', 'Candid event coverage', 'Photography and film options'] },
  { icon: Images, no: '05', title: 'Mehndi, haldi & celebrations', image: '/media/placeholders/mehndi-artistry.jpg', summary: 'Colour, craft, traditions and the energy of the celebrations around the wedding.', details: ['Mehndi and haldi coverage', 'Sangeet and reception', 'Detail-led documentary frames', 'Multi-event schedules'] },
];

export function ServicesPage() {
  return (
    <>
      <SEO title="Wedding Photography & Cinematography Services | FRAMVIX Studio" description="Explore FRAMVIX Studio wedding photography, cinematography, pre-wedding and celebration coverage from Patna, Bihar." path="/services" />
      <section className="fvx-editorial-page">
        <div className="fvx-editorial-page-head">
          <span className="fvx-eyebrow"><i /> What we do</span>
          <h1>Coverage with<br /><em>a point of view.</em></h1>
          <p>Photography and cinema for weddings and the celebrations around them. Choose one discipline or bring the full story together.</p>
          <div className="fvx-editorial-page-meta"><span>STILLS</span><b>·</b><span>MOTION</span><b>·</b><span>STORY</span></div>
        </div>
        <div className="fvx-service-list">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <Reveal key={service.no} className="fvx-service-row">
                <div className="fvx-service-image"><img src={service.image} alt={`${service.title} studio preview`} loading="lazy" /><span>0{service.no.replace(/^0/, '')} / PREVIEW</span></div>
                <div className="fvx-service-copy">
                  <div className="fvx-service-index"><Icon size={17} /><span>{service.no}</span></div>
                  <h2>{service.title}</h2>
                  <p>{service.summary}</p>
                  <ul>{service.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
                  <Link to={`/contact?brief=${encodeURIComponent(`I would like to enquire about ${service.title.toLowerCase()}.`)}`} className="fvx-underlined-link">Enquire about this service <ArrowUpRight size={15} /></Link>
                </div>
              </Reveal>
            );
          })}
        </div>
        <div className="fvx-preview-disclaimer">Photography shown on this page is studio direction preview imagery. Public portfolio selections will be replaced with client-approved FRAMVIX work.</div>
      </section>
      <BookingCTA headline="Tell us what you are planning." description="Share your dates, venue and the events you would like covered. We will help shape a clear proposal." ctaLabel="Start an enquiry" />
    </>
  );
}
