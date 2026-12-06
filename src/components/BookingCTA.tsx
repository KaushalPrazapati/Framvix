import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Reveal } from './Reveal';

interface BookingCTAProps {
  headline?: string;
  description?: string;
  ctaLabel?: string;
}

export function BookingCTA({
  headline = 'Your Story Could Be Our Next Favourite.',
  description = "Planning a wedding or celebration? Let's create something timeless together.",
  ctaLabel = 'Tell Us About Your Event',
}: BookingCTAProps) {
  return (
    <section className="relative overflow-hidden border-t border-hairline bg-charcoal py-20 sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(201,130,69,0.08),transparent_60%)]"
      />
      <div className="relative mx-auto max-w-5xl px-5 text-center sm:px-8">
        <Reveal>
          <span className="inline-flex items-center gap-3 text-[11px] font-medium uppercase tracking-widest2 text-copper">
            <span className="h-px w-6 bg-copper/60" aria-hidden="true" />
            Bookings Open
            <span className="h-px w-6 bg-copper/60" aria-hidden="true" />
          </span>

          <h2 className="mx-auto mt-6 max-w-3xl font-serif text-3xl font-light leading-[1.1] text-ivory sm:text-5xl lg:text-6xl">
            {headline}
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
            {description}
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2.5 border border-copper bg-copper px-7 py-4 text-xs font-medium uppercase tracking-editorial text-void transition-all duration-300 hover:bg-copper-soft"
            >
              <span>{ctaLabel}</span>
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
            </Link>

            <Link
              to="/stories"
              className="inline-flex items-center gap-2 border border-hairline px-7 py-4 text-xs font-medium uppercase tracking-editorial text-ivory transition-colors duration-300 hover:border-copper/70 hover:text-copper"
            >
              <span>Explore Wedding Stories</span>
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
