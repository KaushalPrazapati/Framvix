import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { siteConfig } from '@/data/siteConfig';

export function CinematicHero() {
  const reduceMotion = useReducedMotion();
  return (
    <section className="fvx-home-hero" aria-label="FRAMVIX Studio introduction">
      <div className="fvx-home-hero-wrap">
        <div className="fvx-home-hero-photo">
          <img src="/media/placeholders/hero-wedding.jpg"
            alt="Wedding photography visual direction preview for FRAMVIX Studio" fetchPriority="high" />
          <div className="fvx-home-hero-shade" aria-hidden="true" />
          <div className="fvx-home-hero-topline">
            <span>FRAMVIX STUDIO <i /> {siteConfig.locationShort}</span>
            <span>WEDDING PHOTOGRAPHY · CINEMATOGRAPHY</span>
          </div>
          <motion.div className="fvx-home-hero-copy"
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
            <span className="fvx-hero-pill"><i /> A visual story, made personal</span>
            <h1>Every love story<br />deserves to be<br /><em>remembered.</em></h1>
            <p>Honest photographs and cinematic films for the moments, people and traditions that make your celebration yours.</p>
            <div className="fvx-home-hero-actions">
              <Link to="/work" className="fvx-pill-button fvx-pill-button-solid">Explore the gallery <ArrowUpRight size={16} /></Link>
              <Link to="/contact" className="fvx-hero-secondary">Plan your celebration <span>↗</span></Link>
            </div>
          </motion.div>
          <div className="fvx-home-hero-bottomline">
            <span>01 / THE BEGINNING</span>
            <span>BASED IN PATNA · AVAILABLE ACROSS INDIA</span>
          </div>
          <div className="fvx-home-hero-side-note"><span>STILLS</span><b>·</b><span>MOTION</span><b>·</b><span>MEMORIES</span></div>
        </div>
        <div className="fvx-home-hero-caption">
          <span>THE ART OF KEEPING WHAT MATTERS</span>
          <a href="#home-films">Discover FRAMVIX <ArrowDown size={14} /></a>
        </div>
      </div>
    </section>
  );
}
