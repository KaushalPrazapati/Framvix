import { useState } from 'react';
import { BookOpen, CalendarDays, ChevronDown } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { PublicPageHero } from '@/components/PublicPageHero';
import { BookingCTA } from '@/components/BookingCTA';
import { Reveal } from '@/components/Reveal';

const articles = [
  { category: 'Planning', read: '5 min read', title: 'A wedding photography timeline that leaves room for the real moments', summary: 'A useful starting point for planning portraits, family photographs, rituals and breathing space around the schedule.', image: '/media/placeholders/wedding-mandap.jpg', body: 'Begin with the fixed parts of the day: ceremony time, venue access, travel between locations and the moments that cannot move. Build portraits and family photographs around those anchors rather than filling every minute. Keep a little buffer before the ceremony and after key rituals. That breathing room gives the photographer time to notice the moments that are not on the schedule—and gives the couple a chance to be present.' },
  { category: 'Photography', read: '4 min read', title: 'Candid, portraits and rituals: why a wedding story needs all three', summary: 'The balance between unscripted emotion, considered portraits and the details that hold a ceremony together.', image: '/media/placeholders/bridal-portrait.jpg', body: 'Candid photographs preserve how a celebration felt. Portraits make space for the people at its centre. Ritual photographs help remember the meaning and sequence of the day. None needs to compete with the others. A thoughtful coverage plan gives each its place, and lets the collection feel like one connected story rather than a list of poses.' },
  { category: 'Films', read: '4 min read', title: 'What makes a wedding film feel like your day again?', summary: 'Natural sound, atmosphere, pacing and the small details that turn event footage into a personal film.', image: '/media/placeholders/wedding-varmala.jpg', body: 'A wedding film is more than a montage of beautiful shots. The voices, music, room tone, laughter and pauses create a sense of being there again. Thoughtful pacing allows the important moments to breathe. A consistent visual treatment helps the film feel cohesive, while the real sounds of the day keep it personal.' },
];

export function JournalPage() {
  const [expanded, setExpanded] = useState<string | null>(articles[0].title);
  return (
    <>
      <SEO title="FRAMVIX Journal — Wedding Photography & Film Notes" description="Planning notes and creative perspectives on wedding photography, cinematography and celebrations from FRAMVIX Studio." path="/journal" />
      <section className="fvx-public-page-wrap">
        <div className="fvx-section-container">
          <PublicPageHero eyebrow="FRAMVIX journal" title="Ideas for the day." accent="Stories for afterwards." description="A few thoughtful notes on planning a celebration, choosing coverage and keeping the moments that matter close." imageSrc="/media/placeholders/studio-bts.jpg" imageAlt="FRAMVIX Studio creative direction preview" imageLabel="From the studio journal" meta="Planning · Photography · Cinematography" />
          <div className="fvx-journal-layout">
            <div className="fvx-journal-heading"><span className="fvx-section-eyebrow"><i /> Notes from the studio</span><h2>Good preparation makes<br /><em>more room for feeling.</em></h2><p>Practical thoughts for couples and families planning their celebrations.</p></div>
            <div className="fvx-journal-list">
              {articles.map((article, index) => {
                const isOpen = expanded === article.title;
                return <Reveal key={article.title} className={'fvx-journal-card' + (isOpen ? ' is-open' : '')}>
                  <div className="fvx-journal-card-image"><img src={article.image} alt={article.title + ' visual preview'} loading="lazy" /><span>0{index + 1}</span></div>
                  <div className="fvx-journal-card-content">
                    <div className="fvx-journal-meta"><span>{article.category}</span><i /> <span><CalendarDays size={12} /> {article.read}</span></div>
                    <h3>{article.title}</h3><p>{article.summary}</p>
                    {isOpen && <div className="fvx-journal-expanded"><p>{article.body}</p></div>}
                    <button type="button" onClick={() => setExpanded(isOpen ? null : article.title)} className="fvx-journal-read">
                      {isOpen ? 'Close note' : 'Read note'} <ChevronDown size={15} />
                    </button>
                  </div>
                </Reveal>;
              })}
            </div>
          </div>
          <div className="fvx-journal-footnote"><BookOpen size={17} /> New notes will be added as the studio journal grows.</div>
        </div>
      </section>
      <BookingCTA headline="Have a date in mind?" description="Let's talk through your plans and the coverage that would suit them." />
    </>
  );
}
