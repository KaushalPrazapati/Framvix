import { Link } from 'react-router-dom';
import { ArrowUpRight, Sparkles } from 'lucide-react';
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
    <section className="relative overflow-hidden border-t border-white/[0.07] bg-[#0d0d11] py-24 sm:py-32">
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_100%,rgba(214,163,109,0.12),transparent_58%)]" />
      <div className="relative mx-auto max-w-5xl px-5 text-center sm:px-8">
        <Reveal>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#d6a36d]/20 bg-[#d6a36d]/[0.07] px-4 py-2 text-[9px] font-bold uppercase tracking-[0.22em] text-[#edc08d]">
            <Sparkles className="h-3.5 w-3.5" /> Let's make it memorable
          </span>
          <h2 className="mx-auto mt-7 max-w-4xl font-serif text-4xl font-light leading-[0.98] tracking-[-0.04em] text-white sm:text-6xl lg:text-7xl">
            {headline}
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-white/50 sm:text-base">{description}</p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link to="/contact" className="fvx-button-primary">{ctaLabel} <ArrowUpRight className="h-4 w-4" /></Link>
            <Link to="/stories" className="fvx-button-secondary">Explore stories</Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
