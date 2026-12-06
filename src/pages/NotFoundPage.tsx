import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { SEO } from '@/components/SEO';

export function NotFoundPage() {
  return (
    <>
      <SEO
        title="404 — Frame Not Found | FRAMVIX Studio"
        description="The page you are looking for does not exist on FRAMVIX Studio."
        path="/404"
      />

      <section className="flex min-h-[82svh] flex-col items-center justify-center bg-void px-5 pt-28 text-center">
        <span className="text-xs uppercase tracking-widest2 text-copper">404 &middot; Out of Frame</span>
        <h1 className="mt-5 font-serif text-5xl font-light text-ivory sm:text-7xl">
          Page Not Found.
        </h1>
        <p className="mt-5 max-w-md text-sm leading-relaxed text-muted">
          The page or story you were looking for could not be located. Return to our gallery or
          explore recent wedding stories.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 border border-copper bg-copper px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-void transition-colors hover:bg-copper-soft"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return Home</span>
          </Link>
          <Link
            to="/work"
            className="inline-flex items-center gap-2 border border-hairline px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory transition-colors hover:border-copper hover:text-copper"
          >
            <span>View Portfolio</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
