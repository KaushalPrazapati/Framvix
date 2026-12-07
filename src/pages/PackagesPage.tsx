import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, ClipboardList } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { BookingCTA } from '@/components/BookingCTA';
import { SectionHeading } from '@/components/SectionHeading';

const coverageOptions = [
  { id: 'wedding-photo', label: 'Wedding photography', note: 'Stills, portraits, rituals and candid moments.' },
  { id: 'wedding-film', label: 'Wedding cinematography', note: 'A film-led record of the celebration.' },
  { id: 'pre-wedding', label: 'Pre-wedding session', note: 'A separate couple session before the wedding.' },
  { id: 'engagement', label: 'Engagement / ring ceremony', note: 'Coverage for the first celebration.' },
  { id: 'mehndi-haldi', label: 'Mehndi / haldi', note: 'Coverage of pre-wedding rituals.' },
  { id: 'sangeet-reception', label: 'Sangeet / reception', note: 'Evening events and family celebrations.' },
  { id: 'album', label: 'Printed album', note: 'Album options to be discussed in the proposal.' },
  { id: 'social-edits', label: 'Short-form social edits', note: 'Reels or short edits, subject to the agreed brief.' },
];

const principles = [
  ['01', 'Built around your events', 'Coverage hours and crew are planned after we understand your function schedule.'],
  ['02', 'Clear deliverables', 'The final quote lists what is included, how many deliverables, and the expected delivery window.'],
  ['03', 'No surprise add-ons', 'Travel, extra events, albums and optional edits are discussed before you confirm.'],
];

export function PackagesPage() {
  const [selected, setSelected] = useState<string[]>(['wedding-photo', 'wedding-film']);
  const selectedLabels = useMemo(() => coverageOptions.filter((option) => selected.includes(option.id)).map((option) => option.label), [selected]);
  const enquiryBrief = selectedLabels.length
    ? `I would like a tailored FRAMVIX coverage proposal for: ${selectedLabels.join(', ')}. Please share availability and the details needed for a quote.`
    : 'I would like to discuss a tailored wedding photography and cinematography proposal.';
  const enquiryHref = `/contact?brief=${encodeURIComponent(enquiryBrief)}`;

  const toggle = (id: string) => setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);

  return (
    <>
      <SEO title="Wedding Photography Packages & Coverage Planner | FRAMVIX Studio" description="Build a wedding photography and cinematography coverage brief with FRAMVIX Studio. Request a tailored proposal from Patna, India." path="/packages" />
      <section className="fvx-editorial-page fvx-packages-page">
        <div className="fvx-editorial-page-head">
          <span className="fvx-eyebrow"><i /> Coverage, considered</span>
          <h1>A collection made<br /><em>around your day.</em></h1>
          <p>There is no one-size-fits-all wedding. Choose the events and deliverables you are considering, then send the selection to the studio for a tailored quote.</p>
          <div className="fvx-editorial-page-meta"><span>YOUR DATE</span><b>·</b><span>YOUR EVENTS</span><b>·</b><span>YOUR STORY</span></div>
        </div>

        <div className="fvx-package-principles">
          {principles.map(([number, title, copy]) => <article key={number}><span>{number}</span><h2>{title}</h2><p>{copy}</p></article>)}
        </div>

        <div className="fvx-package-builder">
          <div className="fvx-package-builder-head">
            <div><span className="fvx-eyebrow"><i /> Your coverage brief</span><h2>What would you like us to capture?</h2><p>Select any combination. You can change this before sending your enquiry.</p></div>
            <span className="fvx-package-builder-count">{selected.length} SELECTED</span>
          </div>
          <div className="fvx-package-options">
            {coverageOptions.map((option) => {
              const checked = selected.includes(option.id);
              return (
                <label key={option.id} className={`fvx-package-option ${checked ? 'is-selected' : ''}`}>
                  <input type="checkbox" checked={checked} onChange={() => toggle(option.id)} />
                  <span className="fvx-package-check"><Check size={14} /></span>
                  <span><strong>{option.label}</strong><small>{option.note}</small></span>
                </label>
              );
            })}
          </div>
          <div className="fvx-package-summary">
            <div><ClipboardList size={18} /><span>Your enquiry brief</span></div>
            {selectedLabels.length ? <p>{selectedLabels.join(' · ')}</p> : <p>No coverage selected yet. Choose the elements you would like to discuss.</p>}
            <Link to={enquiryHref} aria-disabled={!selected.length} onClick={(event) => { if (!selected.length) event.preventDefault(); }} className={`fvx-link-button fvx-link-button-dark ${!selected.length ? 'is-disabled' : ''}`}>Continue to enquiry <ArrowRight size={16} /></Link>
            <small>No package prices are shown because each proposal depends on dates, location, event hours, crew and final deliverables. Everything is confirmed in writing before booking.</small>
          </div>
        </div>

        <div className="fvx-package-note">
          <SectionHeading eyebrow="Before you confirm" title="Clarity is part of the craft." subtitle="Your written proposal will outline the coverage plan, team, deliverables, delivery timeline, travel arrangements (where applicable) and any optional additions." />
          <Link to="/contact" className="fvx-underlined-link">Ask about a custom requirement <ArrowUpRight size={15} /></Link>
        </div>
      </section>
      <BookingCTA headline="Let's build the right coverage." description="Start with your event details. We will take it from there." ctaLabel="Share your requirements" />
    </>
  );
}
