import { goHome, linkTo, openWithClick } from './address';
import { projects } from './projects';
import { moveTo } from './room/roomView';

type SiteLinksProps = {
  /* What is showing now: "" for the whole room, or a project's address. */
  current: string;
  /* In the room, reaching a link with Tab also turns the camera to its screen. */
  movesCamera?: boolean;
};

/* The menu. It is the same in the room and in every world. */
export default function SiteLinks({ current, movesCamera = false }: SiteLinksProps) {
  return (
    <nav className="site-links" aria-label="Main">
      <a className="home-link" href={linkTo('')} aria-current={current === '' ? 'page' : undefined} onClick={goHome}>
        <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 11l8-7 8 7M6 9.5V20h12V9.5" />
        </svg>
        Home
      </a>
      {projects.map(({ slug, name }, index) => (
        <a
          key={slug}
          className="project-link"
          href={linkTo(slug)}
          aria-current={current === slug ? 'page' : undefined}
          onClick={(event) => openWithClick(event, slug)}
          onFocus={(event) => { if (movesCamera && event.target.matches(':focus-visible')) moveTo(index + 1); }}
        >
          {name}
        </a>
      ))}
    </nav>
  );
}
