import { lazy, Suspense, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import '../styles/world.css';
import { goHome, isPreview, linkTo, openWithClick, publicFile } from '../address';
import { projects } from '../content/projects';
import DetectionBox from '../room/DetectionBox';
import HideIfBroken from '../HideIfBroken';
import SiteLinks from '../SiteLinks';
import SoundAndTheme from '../room/SoundAndTheme';
import { canDraw3D } from '../room/ready';
import KeyboardLegends from '../room/KeyboardLegends';
import { projectKeyboard } from '../room/keyboardKeys';
import EngineeringLog from './EngineeringLog';

const WorldScene = lazy(() => import('./WorldScene'));
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const phoneQuery = window.matchMedia('(max-width: 520px)');
const listenPhone = (callback: () => void) => { phoneQuery.addEventListener('change', callback); return () => phoneQuery.removeEventListener('change', callback); };

/* A project's world: a real place with the demo on a big screen. */
export default function World({ slug }: { slug: string }) {
  const isPhone = useSyncExternalStore(listenPhone, () => phoneQuery.matches);
  const project = projects.find((one) => one.slug === slug)!;
  const position = projects.indexOf(project);
  const recording = project.hasClip ? <video className="world-fallback-clip" playsInline controls muted autoPlay={!calm} loop preload="metadata" poster={publicFile('live/'+slug+'.webp')} src={publicFile('live/'+slug+'.mp4')} aria-label={project.name+' recorded demo'} /> : null;
  const next = projects[(position + 1) % projects.length];
  const title = useRef<HTMLHeadingElement>(null!);
  const theatre = useRef<HTMLDialogElement>(null!);
  const [isPlaying, setIsPlaying] = useState(false);
  const videoPage = 'https://www.youtube.com/watch?v=' + project.videoId;

  useEffect(() => {
    title.current.focus({ preventScroll: true });
    document.title = `${project.name} | Avani Tiwari`;
  }, [project]);

  /* The shared preview can't show YouTube inside it, so there it opens a new tab. */
  const openDemo = !project.videoId ? undefined : () => {
    if (isPreview) window.open(videoPage, '_blank', 'noopener');
    else { setIsPlaying(true); theatre.current.showModal(); }
  };

  return (
    <main className="world" key={slug}>
      {!isPhone && <div className="world-scene" aria-hidden="true">
        {canDraw3D ? <HideIfBroken fallback={recording}>
          <Suspense fallback={null}><WorldScene key={slug} project={project} onOpenDemo={openDemo} /><KeyboardLegends rows={projectKeyboard(project)} scope={slug}/></Suspense>
        </HideIfBroken> : recording}
      </div>}
      <DetectionBox />

      <div className="page-bar">
        <a className="site-name" href={linkTo('')} onClick={goHome}>Avani Tiwari</a>
        <SiteLinks current="projects" />
      </div>

      {!isPhone && <SoundAndTheme />}
      <section className="world-words">
        <h1 ref={title} tabIndex={-1}>{project.name}</h1>
        <p className="world-line">{project.line}</p>
        {project.result && <p className="world-result">{project.result}</p>}
        {project.numbers && <dl className="world-numbers">{project.numbers.map(({ value, label }) => <div key={label}><dd>{value}</dd><dt>{label}</dt></div>)}</dl>}
        <div className="world-actions">
          {project.videoId && (
            <a className="main-action" href={videoPage} target="_blank" rel="noopener" onClick={(event) => { if (!isPreview) { event.preventDefault(); openDemo?.(); } }}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" /></svg>
              Full demo
            </a>
          )}
          {project.links.map(({ label, address }) => <a key={address} href={address} target="_blank" rel="noopener">{label}</a>)}
        </div>
        {project.note && <p className="world-note">{project.note}</p>}
        <ul className="world-stack"  aria-label="Technology stack">{project.stack.slice(0,6).map(tool => <li key={tool}>{tool}</li>)}{project.stack.length > 6 && <li title={project.stack.slice(6).join(', ')}>+{project.stack.length-6} more</li>}</ul><p className="for-screen-readers">Built with {project.stack.join(', ')}.</p>
      </section>

      {isPhone && project.hasClip && <video className="world-mobile-clip" controls playsInline muted autoPlay={!calm} loop preload="metadata" poster={publicFile('live/'+slug+'.webp')} src={publicFile('live/'+slug+'.mp4')} aria-label={project.name+' recorded demo'} />}
      <EngineeringLog project={project} />

      <nav className="world-next" aria-label="More projects">
        <a href={linkTo('projects')} onClick={(event) => openWithClick(event, 'projects')}>All projects</a>
        <a href={linkTo(next.slug)} onClick={(event) => openWithClick(event, next.slug)}>Next: {next.name}</a>
      </nav>

      <dialog ref={theatre} className="theatre" aria-label={`${project.name} demo video`} onClose={() => setIsPlaying(false)} onClick={(event) => { if (event.target === theatre.current) theatre.current.close(); }}>
        {isPlaying && <iframe src={`https://www.youtube-nocookie.com/embed/${project.videoId}?autoplay=1&rel=0`} title={`${project.name} demo video`} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen />}
      </dialog>
    </main>
  );
}
