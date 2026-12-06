import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { siteConfig } from '@/data/siteConfig';

export function CinematicHero() {
  const prefersReducedMotion = useReducedMotion();
  const [videoFailed, setVideoFailed] = useState(false);

  const showVideo =
    Boolean(siteConfig.assets.heroVideoUrl) && !prefersReducedMotion && !videoFailed;

  return (
    <section
      aria-label="FRAMVIX Studio Hero"
      className="relative flex min-h-[100svh] items-end overflow-hidden bg-void pb-16 pt-28 sm:pb-24 lg:items-center lg:pb-0"
    >
      {/* Full-bleed Visual Layer: Muted Looping Reel with Poster + Static Fallback */}
      <div className="absolute inset-0">
        {showVideo ? (
          <video
            autoPlay
            muted
            loop
            playsInline
            poster={siteConfig.assets.heroPoster}
            onError={() => setVideoFailed(true)}
            aria-hidden="true"
            className="h-full w-full object-cover object-center opacity-75"
          >
            <source src={siteConfig.assets.heroVideoUrl} type="video/mp4" />
          </video>
        ) : (
          <motion.img
            src={siteConfig.assets.heroPoster}
            alt="Indian bride and groom walking beneath candlelit sandstone arches at twilight"
            initial={prefersReducedMotion ? false : { scale: 1.07 }}
            animate={prefersReducedMotion ? undefined : { scale: 1 }}
            transition={{ duration: 8, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full object-cover object-center opacity-75"
          />
        )}

        {/* Editorial Atmospheric Vignette */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-void via-void/50 to-void/45"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-void/85 via-void/35 to-transparent"
        />
      </div>

      {/* Editorial Typography Foreground */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="max-w-3xl">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-3 text-[11px] font-medium uppercase tracking-widest2 text-copper"
          >
            <span className="h-px w-8 bg-copper" aria-hidden="true" />
            <span>{siteConfig.brandName}</span>
          </motion.div>

          <motion.h1
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 font-serif text-5xl font-light leading-[1.03] tracking-tight text-ivory sm:text-6xl md:text-7xl lg:text-[5.25rem]"
          >
            {siteConfig.headline}
          </motion.h1>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 flex flex-col gap-1.5 text-sm text-ivory/90 sm:text-base"
          >
            <p className="font-light tracking-wide">{siteConfig.serviceLine}</p>
            <p className="text-xs uppercase tracking-editorial text-muted">
              Patna, India &middot; Available Across India
            </p>
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <Link
              to="/work"
              className="inline-flex items-center gap-2.5 border border-copper bg-copper px-7 py-4 text-xs font-medium uppercase tracking-editorial text-void transition-all duration-300 hover:bg-copper-soft"
            >
              <span>Explore Our Work</span>
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
            </Link>

            <Link
              to="/contact"
              className="inline-flex items-center gap-2.5 border border-ivory/35 bg-void/45 px-7 py-4 text-xs font-medium uppercase tracking-editorial text-ivory backdrop-blur-sm transition-colors duration-300 hover:border-copper hover:text-copper"
            >
              <span>Let&apos;s Create Something Beautiful</span>
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Subtle Scroll Indicator */}
      <a
        href="#brand-introduction"
        aria-label="Scroll to brand introduction"
        className="absolute bottom-6 right-5 z-10 hidden items-center gap-3 text-[10px] uppercase tracking-widest2 text-muted transition-colors hover:text-ivory sm:right-8 sm:inline-flex lg:bottom-10 lg:right-12"
      >
        <span>Scroll</span>
        <motion.span
          animate={prefersReducedMotion ? undefined : { y: [0, 5, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          className="inline-flex h-8 w-8 items-center justify-center border border-hairline bg-void/60 text-copper"
        >
          <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.5} />
        </motion.span>
      </a>
    </section>
  );
}
