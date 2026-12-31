import { useState } from 'react';
import { goHome, linkTo, openWithClick, publicFile } from './address';
import { profile } from './content/profile';
import { sections } from './content/walls';

/* The menu. It is the same everywhere. "current" is the page or screen in view. */
export default function SiteLinks({ current }: { current: string }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <nav className="site-links" aria-label="Main">
      <a className="home-link" href={linkTo('')} aria-current={current === '' ? 'page' : undefined} onClick={goHome}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 11l8-7 8 7M6 9.5V20h12V9.5" />
        </svg>
        Home
      </a>
      <a className="quick-link" href={linkTo('quick')} onClick={e => openWithClick(e, 'quick')}>Recruiter view</a>
      <button type="button" className="menu-button" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>Menu</button>
      <div className={isOpen ? 'page-links is-open' : 'page-links'}>
        {sections.map(({ slug, name }) => (
          <a key={slug} href={linkTo(slug)} aria-current={current === slug ? 'page' : undefined} onClick={(event) => { setIsOpen(false); openWithClick(event, slug); }}>
            {name}
          </a>
        ))}
        <a href={publicFile(profile.resumeFile)} target="_blank" rel="noopener">Résumé ↗</a>
      </div>
    </nav>
  );
}
