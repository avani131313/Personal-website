import { CSSProperties, MouseEvent, useEffect, useRef, useState } from 'react';
import '@fontsource/ibm-plex-mono/500.css';
import '../styles/world.css';
import { goHome, linkTo, openWithClick } from '../address';
import SiteLinks from '../SiteLinks';
import { projects, Slug } from '../projects';
import { clinicquick } from './clinicquick';
import { raterace } from './raterace';
import { counsel } from './counsel';
import { parkplus } from './parkplus';
import { WorldContent } from './worldTypes';

const worlds: Record<Slug, WorldContent> = { clinicquick, raterace, counsel, parkplus };
const folder = import.meta.env.BASE_URL;
const isPreview = folder === './';

/* The big screen in the room. The video only loads after you press play. */
function Display({ world }: { world: WorldContent }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const { image, description, videoId, caption } = world.demo;
  const videoPage = 'https://www.youtube.com/watch?v=' + videoId;
  const playLabel = `Play the ${world.name} demo video`;

  return (
    <figure className="display">
      <div className="display-glass">
        {isPlaying ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
            title={`${world.name} demo video`}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
          />
        ) : image ? (
          <img src={folder + image} alt={description} width="1280" height="720" />
        ) : (
          <GarageDetections description={description} />
        )}
        {videoId && !isPlaying && (isPreview ? (
          <a className="play" href={videoPage} target="_blank" rel="noopener" aria-label={playLabel}><PlayMark /></a>
        ) : (
          <button className="play" type="button" onClick={() => setIsPlaying(true)} aria-label={playLabel}><PlayMark /></button>
        ))}
      </div>
      <figcaption>
        {caption}
        {videoId && <a href={videoPage} target="_blank" rel="noopener">Watch on YouTube</a>}
      </figcaption>
    </figure>
  );
}

const PlayMark = () => (
  <>
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" /></svg>
    Play demo
  </>
);

/* Boxes placed by hand on the sample picture, as percentages of its size. */
const garageBoxes = [
  { label: 'front', left: 8.4, top: 44.3, width: 14, height: 21 },
  { label: 'front', left: 44.6, top: 44.6, width: 11, height: 15.2 },
  { label: 'front', left: 63.2, top: 44.4, width: 15.2, height: 13 },
  { label: 'rear', left: 79.4, top: 43.2, width: 20.2, height: 23.6 },
  { label: 'plate', left: 80.6, top: 54.4, width: 2.5, height: 3.2 },
  { label: 'plate', left: 48.5, top: 54.2, width: 3.2, height: 1.8 },
];

function GarageDetections({ description }: { description: string }) {
  return (
    <div className="garage" role="img" aria-label={description}>
      <img src={folder + 'worlds/parkplus.webp'} alt="" />
      {garageBoxes.map(({ label, left, top, width, height }) => (
        <span key={`${left} ${top}`} data-label={label} style={{ left: left + '%', top: top + '%', width: width + '%', height: height + '%' }} />
      ))}
    </div>
  );
}

function Links({ world }: { world: WorldContent }) {
  if (world.links.length === 0) return null;
  return (
    <p className="world-links">
      {world.links.map(({ label, address }) => (
        <a key={address} href={address} target="_blank" rel="noopener">{label}</a>
      ))}
    </p>
  );
}

const logMarker = (world: WorldContent, index: number) =>
  world.slug === 'counsel' ? `${world.logWord} ${'ABCDEFG'[index]}` : `${world.logWord} ${index + 1}`;

export default function World({ slug }: { slug: Slug }) {
  const world = worlds[slug];
  const page = useRef<HTMLElement>(null!);
  const title = useRef<HTMLHeadingElement>(null!);
  const nextProject = projects[(projects.findIndex((project) => project.slug === slug) + 1) % projects.length];

  useEffect(() => {
    page.current.scrollTop = 0;
    title.current.focus({ preventScroll: true });
    document.title = `${world.name} | Avani Tiwari`;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') goHome(); };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.title = 'Avani Tiwari | I build machine learning products';
    };
  }, [world]);

  /* The room goes darker as you scroll, so the text stays easy to read. */
  const darken = () => {
    const amount = Math.min(1, page.current.scrollTop / (window.innerHeight * 0.7));
    page.current.style.setProperty('--darkness', String(amount));
  };

  /* These jump inside the page, so they leave the address alone. */
  const jumpTo = (name: string) => (event: MouseEvent) => {
    event.preventDefault();
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    page.current.querySelector(name)?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  };
  const showDemo = jumpTo('.display');
  const showLog = jumpTo('.log');

  return (
    <main ref={page} key={slug} className="world" onScroll={darken} style={{ '--light': world.light } as CSSProperties}>
      <div className="world-photo" role="img" aria-label={world.photoDescription}>
        <img src={`${folder}worlds/${slug}.webp`} alt="" />
      </div>

      <div className="world-bar">
        <a className="world-name" href={linkTo('')} onClick={goHome}>Avani Tiwari</a>
        <SiteLinks current={slug} />
      </div>

      <header className="world-opening">
        <h1 ref={title} tabIndex={-1}>{world.name}</h1>
        <p className="world-line">{world.line}</p>
        <p className="world-result">{world.result}</p>
        <div className="world-actions">
          <a className="main-action" href="#demo" onClick={showDemo}>{world.demo.videoId ? 'See the demo' : 'See the task'}</a>
          <a href="#log-title" onClick={showLog}>Engineering log</a>
          {world.links.map(({ label, address }) => (
            <a key={address} href={address} target="_blank" rel="noopener">{label}</a>
          ))}
        </div>
      </header>

      <Display world={world} />

      <dl className="glance">
        <div><dt>The problem</dt><dd>{world.problem}</dd></div>
        <div><dt>My part</dt><dd>{world.myPart}</dd></div>
        <div><dt>The outcome</dt><dd>{world.outcome}</dd></div>
      </dl>

      <section className="log" aria-labelledby="log-title">
        <div className="log-heading">
          <h2 id="log-title">Engineering log</h2>
          <p>What went wrong, and how it got fixed.</p>
        </div>
        <ol>
          {world.log.map((entry, index) => (
            <li key={entry.problem}>
              <p className="log-marker">
                {logMarker(world, index)}
                <span>{entry.by === 'me' ? 'My work' : 'With the team'}</span>
              </p>
              <h3>{entry.problem}</h3>
              <p>{entry.fix}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="steps" aria-labelledby="steps-title">
        <h2 id="steps-title">How it works</h2>
        <ol>
          {world.steps.map((step) => (
            <li key={step.title}><h3>{step.title}</h3><p>{step.text}</p></li>
          ))}
        </ol>
      </section>

      <section className="results" aria-labelledby="results-title">
        <h2 id="results-title">Results and limits</h2>
        <dl className="numbers">
          {world.numbers.map(({ value, meaning }) => (
            <div key={meaning}><dt>{value}</dt><dd>{meaning}</dd></div>
          ))}
        </dl>
        <dl className="facts">
          <div><dt>Limits</dt><dd>{world.limits}</dd></div>
          <div><dt>Next</dt><dd>{world.next}</dd></div>
          <div><dt>Built with</dt><dd>{world.stack}</dd></div>
          <div><dt>Team</dt><dd>{world.team}</dd></div>
          {world.links.length > 0 && (
            <div>
              <dt>Links</dt>
              <dd><Links world={world} /></dd>
            </div>
          )}
        </dl>
      </section>

      <nav className="world-end" aria-label="Where to go next">
        <a href={linkTo('')} onClick={goHome}>Back to home</a>
        <a href={linkTo(nextProject.slug)} onClick={(event) => openWithClick(event, nextProject.slug)}>Next: {nextProject.name}</a>
      </nav>
    </main>
  );
}
