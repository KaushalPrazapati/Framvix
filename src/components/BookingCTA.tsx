import { Link } from 'react-router-dom';
import { ArrowUpRight, Heart } from 'lucide-react';
import { Reveal } from './Reveal';

interface BookingCTAProps {
  headline?: string;
  description?: string;
  ctaLabel?: string;
}

export function BookingCTA({
  headline = 'Let’s make something worth remembering.',
  description = 'Tell us the date, the place and the moments you want to keep. We will help shape the right coverage.',
  ctaLabel = 'Enquire about your date',
}: BookingCTAProps) {
  return (
    <section className="fvx-booking-cta">
      <Reveal className="fvx-booking-cta-panel">
        <div className="fvx-booking-cta-icon"><Heart size={18} /></div>
        <span className="fvx-page-eyebrow"><i /> The next chapter starts here</span>
        <h2>{headline}</h2>
        <p>{description}</p>
        <div className="fvx-booking-cta-actions">
          <Link to="/contact" className="fvx-pill-button fvx-pill-button-solid">{ctaLabel} <ArrowUpRight size={16} /></Link>
          <Link to="/packages" className="fvx-pill-button fvx-pill-button-glass">Explore coverage options</Link>
        </div>
      </Reveal>
    </section>
  );
}
