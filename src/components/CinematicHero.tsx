import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { siteConfig } from '@/data/siteConfig';

export function CinematicHero() {
  const reduceMotion = useReducedMotion();

  return (
    <section aria-label="FRAMVIX Studio introduction" className="fvx-home-hero">
      <div className="fvx-home-hero-inner">
        <motion.div
          className="fvx-home-hero-copy"
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="fvx-eyebrow"><i /> Wedding photography &amp; cinema</span>
          <p className="fvx-home-edition">THE ART OF REMEMBRANCE <span>—</span> {siteConfig.locationShort}</p>
          <h1>For the moments<br />that <em>stay.</em></h1>
          <p className="fvx-home-hero-description">
            Honest photographs. Thoughtful films. A considered record of the people, rituals and small in-between moments that make a celebration yours.
          </p>
          <div className="fvx-home-hero-actions">
            <Link to="/work" className="fvx-link-button fvx-link-button-dark">Explore our work <ArrowUpRight size={16} /></Link>
            <Link to="/contact" className="fvx-text-link">Plan your celebration <span>↗</span></Link>
          </div>
          <div className="fvx-home-hero-foot">
            <span>01 / 04</span>
            <span>Patna, Bihar · Available across India</span>
          </div>
        </motion.div>

        <motion.div
          className="fvx-home-hero-visual"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.975, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        >
          <img
            src="/media/placeholders/hero-wedding.jpg"
            alt="Editorial wedding photography preview showing a couple in a candlelit heritage setting"
            fetchPriority="high"
          />
          <div className="fvx-home-hero-image-shade" aria-hidden="true" />
          <div className="fvx-home-hero-image-top"><span>FRAMVIX / STUDIO</span><span>VISUAL DIRECTION PREVIEW</span></div>
          <div className="fvx-home-hero-image-bottom">
            <span>Every frame holds a story.</span>
            <span>01 — 04</span>
          </div>
          <div className="fvx-home-hero-stamp" aria-label="Studio preview">
            <span>THE</span><strong>F</strong><span>STUDIO</span>
          </div>
        </motion.div>
      </div>
      <a className="fvx-home-scroll" href="#studio-note" aria-label="Scroll to the studio introduction"><span>Scroll to discover</span><ArrowDown size={14} /></a>
    </section>
  );
}
