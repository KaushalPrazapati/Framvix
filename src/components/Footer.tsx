import { Link } from 'react-router-dom';
import { ArrowUpRight, Camera, Instagram, LockKeyhole, MapPin, Shield } from 'lucide-react';
import { siteConfig } from '@/data/siteConfig';
import { useConsent } from '@/contexts/ConsentContext';

export function Footer() {
  const year = new Date().getFullYear();
  const { openPreferencesModal } = useConsent();

  return (
    <footer className="fvx-footer">
      <div className="fvx-footer-cta">
        <div>
          <span className="fvx-page-eyebrow"><i /> Tell us what you are celebrating</span>
          <h2>Good stories deserve<br /><em>to be kept close.</em></h2>
        </div>
        <Link to="/contact" className="fvx-pill-button fvx-pill-button-solid">Let's talk dates <ArrowUpRight size={16} /></Link>
      </div>
      <div className="fvx-footer-main">
        <div className="fvx-footer-brand">
          <Link to="/" aria-label="FRAMVIX Studio home"><img src={siteConfig.assets.logoHorizontal} alt="FRAMVIX Studio" /></Link>
          <p>Photographs for the memory.<br /><em>Films for the feeling.</em></p>
          <span><MapPin size={14} /> {siteConfig.locationFull}</span>
          <a href={siteConfig.instagramUrl} target="_blank" rel="noopener noreferrer"><Instagram size={15} /> {siteConfig.instagramHandle} <ArrowUpRight size={12} /></a>
        </div>
        <div className="fvx-footer-column">
          <h3>Explore</h3>
          {siteConfig.navigation.map((item) => <Link key={item.path} to={item.path}>{item.label}</Link>)}
          <Link to="/stories">Wedding stories</Link>
        </div>
        <div className="fvx-footer-column">
          <h3>Studio &amp; privacy</h3>
          <Link to="/about"><Camera size={14} /> About the studio</Link>
          <Link to="/portal/login"><LockKeyhole size={14} /> Client gallery</Link>
          <Link to="/admin/login">Studio admin</Link>
          <Link to="/privacy-policy">Privacy policy</Link>
          <Link to="/cookie-policy">Cookie policy</Link>
          <Link to="/privacy-center"><Shield size={14} /> Privacy centre</Link>
          <button type="button" onClick={openPreferencesModal}>Cookie preferences</button>
        </div>
        <div className="fvx-footer-contact">
          <span className="fvx-footer-kicker">FRAMVIX STUDIO / PATNA</span>
          <h3>Let’s create<br /><em>something timeless.</em></h3>
          <p>Wedding photography and cinematography, thoughtfully planned around your celebrations.</p>
          <Link to="/contact" className="fvx-footer-contact-link">Start an enquiry <ArrowUpRight size={15} /></Link>
        </div>
      </div>
      <div className="fvx-footer-bottom">
        <span>© {year} {siteConfig.brandName}. All rights reserved.</span>
        <span>Made with care in {siteConfig.locationShort}</span>
      </div>
    </footer>
  );
}
