import { Link } from 'react-router-dom';
import { ArrowUpRight, Instagram, Lock, MapPin, Shield } from 'lucide-react';
import { siteConfig } from '@/data/siteConfig';
import { useConsent } from '@/contexts/ConsentContext';

export function Footer() {
  const currentYear = new Date().getFullYear();
  const { openPreferencesModal } = useConsent();

  return (
    <footer className="fvx-site-footer">
      <div className="fvx-footer-main">
        <div className="fvx-footer-brand">
          <Link to="/" aria-label="FRAMVIX Studio home"><img src={siteConfig.assets.logoHorizontal} alt="FRAMVIX Studio" /></Link>
          <p>Photographs for the memory.<br /><em>Films for the feeling.</em></p>
          <span><MapPin size={13} /> {siteConfig.locationFull}</span>
          <a href={siteConfig.instagramUrl} target="_blank" rel="noopener noreferrer"><Instagram size={14} /> {siteConfig.instagramHandle} <ArrowUpRight size={12} /></a>
        </div>
        <div className="fvx-footer-links">
          <h3>Explore</h3>
          {siteConfig.navigation.map((item) => <Link key={item.path} to={item.path}>{item.label}</Link>)}
        </div>
        <div className="fvx-footer-links">
          <h3>Private &amp; legal</h3>
          <Link to="/portal/login"><Lock size={13} /> Client gallery</Link>
          <Link to="/admin/login">Studio admin</Link>
          <Link to="/privacy-policy">Privacy policy</Link>
          <Link to="/cookie-policy">Cookie policy</Link>
          <Link to="/privacy-center"><Shield size={13} /> Privacy centre</Link>
          <Link to="/privacy-requests">Data requests</Link>
          <Link to="/grievance-redressal">Grievance redressal</Link>
          <button type="button" onClick={openPreferencesModal}>Cookie preferences</button>
        </div>
        <div className="fvx-footer-contact">
          <span className="fvx-eyebrow"><i /> Begin with a conversation</span>
          <h2>Something worth<br /><em>remembering.</em></h2>
          <p>Tell us your dates, your place and what you are celebrating. We will help shape the right coverage.</p>
          <Link to="/contact" className="fvx-link-button fvx-link-button-dark">Enquire with the studio <ArrowUpRight size={16} /></Link>
        </div>
      </div>
      <div className="fvx-footer-bottom">
        <span>© {currentYear} {siteConfig.brandName}. All rights reserved.</span>
        <span>Made with care in {siteConfig.locationShort}</span>
      </div>
    </footer>
  );
}