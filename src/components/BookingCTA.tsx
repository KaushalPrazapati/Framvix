import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Reveal } from './Reveal';

interface BookingCTAProps {
  headline?: string;
  description?: string;
  ctaLabel?: string;
}

export function BookingCTA({
  headline = 'Your story could be our next favourite.',
  description = "Planning a wedding or celebration? Let's create something timeless together.",
  ctaLabel = 'Tell us about your event',
}: BookingCTAProps) {
  return (
    <section className="fvx-booking-cta">
      <Reveal className="fvx-booking-cta-inner">
        <span className="fvx-eyebrow"><i /> The next chapter starts here</span>
        <h2>{headline}</h2>
        <p>{description}</p>
        <div className="fvx-booking-cta-actions">
          <Link to="/contact" className="fvx-link-button fvx-link-button-dark">{ctaLabel} <ArrowUpRight size={16} /></Link>
          <Link to="/packages" className="fvx-text-link">Explore coverage options <span>↗</span></Link>
        </div>
      </Reveal>
    </section>
  );
}
