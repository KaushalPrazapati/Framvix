import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Sparkles } from 'lucide-react';
import { siteConfig } from '@/data/siteConfig';

export function CinematicHero() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      aria-label="FRAMVIX Studio introduction"
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-[#09090c] pb-16 pt-28 sm:pb-20"
    >
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_76%_40%,rgba(177,119,72,0.17),transparent_34%),radial-gradient(ellipse_at_20%_90%,rgba(82,70,104,0.14),transparent_38%)]" />
      <div aria-hidden="true" className="absolute inset-0 opacity-[0.12] [background-image:linear-gradient(rgba(255,255,255,0.055)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.055)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:linear-gradient(to_bottom,black,transparent_90%)]" />

      <div className="relative z-10 mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:px-12">
        <div className="lg:col-span-7">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2 rounded-full border border-[#d6a36d]/20 bg-[#d6a36d]/[0.07] px-4 py-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#edc08d]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Wedding photography · Cinematography</span>
          </motion.div>

          <motion.h1
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 max-w-4xl font-serif text-[clamp(3.6rem,8vw,7.6rem)] font-light leading-[0.88] tracking-[-0.055em] text-[#f5f1eb]"
          >
            Stories worth
            <span className="mt-2 block italic text-[#d9aa78]">reliving.</span>
          </motion.h1>

          <motion.p
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 max-w-xl text-sm leading-7 text-white/55 sm:text-base sm:leading-8"
          >
            We photograph the feeling, not just the occasion. Wedding stories and cinematic films, created with care in Patna and across India.
          </motion.p>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="mt-9 flex flex-wrap items-center gap-3"
          >
            <Link to="/work" className="fvx-button-primary">
              Explore the portfolio <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link to="/contact" className="fvx-button-secondary">
              Tell us your story
            </Link>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="mt-12 flex flex-wrap items-center gap-x-5 gap-y-2 text-[10px] font-semibold uppercase tracking-[0.19em] text-white/35"
          >
            <span>{siteConfig.locationShort}</span>
            <span className="h-1 w-1 rounded-full bg-[#d6a36d]/70" />
            <span>Available across India</span>
            <span className="h-1 w-1 rounded-full bg-[#d6a36d]/70" />
            <span>{siteConfig.instagramHandle}</span>
          </motion.div>
        </div>

        <div className="relative mx-auto w-full max-w-[470px] lg:col-span-5">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.94, rotate: 2 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 1.1, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="relative aspect-[4/5] overflow-hidden rounded-[2.25rem] border border-white/[0.11] bg-[radial-gradient(circle_at_50%_35%,rgba(214,163,109,0.2),transparent_43%),linear-gradient(145deg,#242128,#101014_70%)] p-6 shadow-[0_40px_110px_rgba(0,0,0,0.4)] sm:p-9"
          >
            <div aria-hidden="true" className="absolute inset-4 rounded-[1.75rem] border border-white/[0.075] sm:inset-6" />
            <div aria-hidden="true" className="absolute -right-20 -top-16 h-64 w-64 rounded-full border border-[#d6a36d]/20" />
            <div aria-hidden="true" className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full border border-[#d6a36d]/10" />
            <div className="relative z-10 flex h-full flex-col items-center justify-center text-center">
              <span className="text-[9px] font-bold uppercase tracking-[0.4em] text-[#d6a36d]">The visual house</span>
              <img
                src={siteConfig.assets.markDark}
                alt="FRAMVIX Studio emblem"
                className="mt-7 h-36 w-36 rounded-2xl object-contain shadow-[0_20px_65px_rgba(0,0,0,0.35)] sm:h-48 sm:w-48"
              />
              <p className="mt-8 font-serif text-3xl font-light leading-tight text-white sm:text-4xl">Every frame<br /><span className="italic text-[#d9aa78]">holds a story.</span></p>
              <div className="mt-8 flex items-center gap-3 text-[9px] font-semibold uppercase tracking-[0.25em] text-white/35">
                <span className="h-px w-8 bg-[#d6a36d]/50" />
                FRAMVIX Studio
                <span className="h-px w-8 bg-[#d6a36d]/50" />
              </div>
            </div>
            <span className="absolute bottom-7 left-7 text-[9px] font-semibold uppercase tracking-[0.22em] text-white/25">Patna · India</span>
            <span className="absolute right-7 top-7 rotate-90 text-[9px] font-semibold uppercase tracking-[0.22em] text-white/25">Est. in every moment</span>
          </motion.div>
          <div aria-hidden="true" className="absolute -bottom-5 -left-5 -z-10 h-28 w-28 rounded-full bg-[#a66f46]/20 blur-3xl" />
        </div>
      </div>

      <a href="#brand-introduction" aria-label="Scroll to studio introduction" className="absolute bottom-7 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-3 text-[9px] font-bold uppercase tracking-[0.25em] text-white/35 transition-colors hover:text-[#edc08d] sm:flex">
        Discover FRAMVIX
        <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.035]">
          <ArrowDown className="h-3.5 w-3.5" />
        </span>
      </a>
    </section>
  );
}
