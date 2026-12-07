import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, ClipboardList, Camera, Clapperboard, Layers } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { PublicPageHero } from '@/components/PublicPageHero';
import { BookingCTA } from '@/components/BookingCTA';
import { SectionHeading } from '@/components/SectionHeading';

const coverageTypes = [
  { id: 'photo', title: 'Photography', note: 'Candid, portrait, ritual and detail coverage', icon: Camera },
  { id: 'film', title: 'Cinematography', note: 'Highlight films and event motion coverage', icon: Clapperboard },
  { id: 'combined', title: 'Photo + Film', note: 'A consistent visual approach across both', icon: Layers },
];

const eventOptions = [
  { id: 'wedding', title: 'Wedding day', note: 'Ceremony, portraits and celebrations' },
  { id: 'prewedding', title: 'Pre-wedding', note: 'A separate couple session' },
  { id: 'engagement', title: 'Engagement / ring ceremony', note: 'The first chapter of the celebration' },
  { id: 'mehndi', title: 'Mehndi / haldi', note: 'Pre-wedding rituals and family moments' },
  { id: 'sangeet', title: 'Sangeet / reception', note: 'Evening celebrations and performances' },
  { id: 'other', title: 'Other family events', note: 'Share any additional function in your brief' },
];

const deliveryOptions = [
  { id: 'edited', title: 'Edited photographs', note: 'Curated, colour-finished image delivery' },
  { id: 'highlights', title: 'Cinematic highlight', note: 'A film that brings the day together' },
  { id: 'fullfilm', title: 'Full event film', note: 'Long-form ceremony or event coverage' },
  { id: 'reels', title: 'Short-form edits', note: 'Reels or social edits, subject to the brief' },
  { id: 'album', title: 'Printed album discussion', note: 'Album format and design can be discussed' },
  { id: 'private', title: 'Private client gallery', note: 'Secure online viewing and delivery' },
];

export function PackagesPage() {
  const [coverage, setCoverage] = useState<string>('combined');
  const [events, setEvents] = useState<string[]>(['wedding']);
  const [deliverables, setDeliverables] = useState<string[]>(['edited', 'highlights', 'private']);

  const coverageLabel = coverageTypes.find((item) => item.id === coverage)?.title ?? 'Photo + Film';
  const selectedEvents = useMemo(() => eventOptions.filter((item) => events.includes(item.id)), [events]);
  const selectedDeliverables = useMemo(() => deliveryOptions.filter((item) => deliverables.includes(item.id)), [deliverables]);
  const brief = [
    'I would like a tailored FRAMVIX coverage proposal.',
    'Coverage: ' + coverageLabel,
    'Events: ' + (selectedEvents.map((item) => item.title).join(', ') || 'To be discussed'),
    'Deliverables: ' + (selectedDeliverables.map((item) => item.title).join(', ') || 'To be discussed'),
  ].join('\n');
  const briefUrl = '/contact?brief=' + encodeURIComponent(brief);

  const toggle = (list: string[], setter: (value: string[]) => void, id: string) => {
    setter(list.includes(id) ? list.filter((item) => item !== id) : [...list, id]);
  };

  return (
    <>
      <SEO title="Wedding Photography Packages & Coverage Planner | FRAMVIX Studio" description="Build a wedding photography and cinematography brief with FRAMVIX Studio and request a tailored proposal." path="/packages" />
      <section className="fvx-public-page-wrap">
        <div className="fvx-section-container">
          <PublicPageHero eyebrow="Packages & coverage" title="Your celebration." accent="Your kind of story." description="Choose the photography, films, events and deliverables you are considering. We will use your selections to prepare a clear proposal around your actual schedule." imageSrc="/media/placeholders/bridal-portrait.jpg" imageAlt="Bridal portrait visual direction preview" imageLabel="Coverage, considered" meta="Flexible coverage · Written deliverables · Personal planning" />

          <div className="fvx-package-intro">
            <SectionHeading eyebrow="Choose your coverage" title="Start with what matters to you." subtitle="The right package depends on event days, hours, location, crew and deliverables. Build a brief here—final inclusions and pricing are confirmed in a written quote." />
            <div className="fvx-package-coverage-grid">
              {coverageTypes.map((item) => {
                const Icon = item.icon;
                return <button key={item.id} type="button" onClick={() => setCoverage(item.id)} className={'fvx-package-coverage-card' + (coverage === item.id ? ' is-selected' : '')}>
                  <span className="fvx-package-choice-icon"><Icon size={20} /></span>
                  <strong>{item.title}</strong><small>{item.note}</small>
                  <span className="fvx-package-choice-check"><Check size={13} /></span>
                </button>;
              })}
            </div>
          </div>

          <div className="fvx-package-builder">
            <div className="fvx-package-builder-head">
              <div><span className="fvx-section-eyebrow"><i /> Build your event plan</span><h2>What would you like us to cover?</h2><p>Select any combination. You can explain the rest in your enquiry.</p></div>
              <span className="fvx-package-count">{events.length + deliverables.length} selections</span>
            </div>
            <div className="fvx-package-builder-sections">
              <div><h3>01 / Events</h3><div className="fvx-package-choice-list">{eventOptions.map((item) => (
                <label key={item.id} className={'fvx-package-option' + (events.includes(item.id) ? ' is-selected' : '')}>
                  <input type="checkbox" checked={events.includes(item.id)} onChange={() => toggle(events, setEvents, item.id)} />
                  <span className="fvx-package-checkbox"><Check size={13} /></span><span><strong>{item.title}</strong><small>{item.note}</small></span>
                </label>
              ))}</div></div>
              <div><h3>02 / Deliverables</h3><div className="fvx-package-choice-list">{deliveryOptions.map((item) => (
                <label key={item.id} className={'fvx-package-option' + (deliverables.includes(item.id) ? ' is-selected' : '')}>
                  <input type="checkbox" checked={deliverables.includes(item.id)} onChange={() => toggle(deliverables, setDeliverables, item.id)} />
                  <span className="fvx-package-checkbox"><Check size={13} /></span><span><strong>{item.title}</strong><small>{item.note}</small></span>
                </label>
              ))}</div></div>
            </div>
            <div className="fvx-package-summary">
              <div className="fvx-package-summary-heading"><ClipboardList size={18} /><span>Your enquiry brief</span></div>
              <p><b>Coverage:</b> {coverageLabel}</p>
              <p><b>Events:</b> {selectedEvents.map((item) => item.title).join(' · ') || 'To be discussed'}</p>
              <p><b>Deliverables:</b> {selectedDeliverables.map((item) => item.title).join(' · ') || 'To be discussed'}</p>
              <Link to={briefUrl} className="fvx-pill-button fvx-pill-button-solid">Continue to enquiry <ArrowRight size={16} /></Link>
              <small>We do not display generic or unconfirmed prices. Your proposal will state the agreed scope, crew, deliverables, timeline and any travel requirements before booking.</small>
            </div>
          </div>
        </div>
      </section>
      <BookingCTA headline="A package should fit your celebration—not the other way around." description="Share your plans and we will help put together the right coverage." />
    </>
  );
}
