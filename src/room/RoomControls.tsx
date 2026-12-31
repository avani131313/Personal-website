import { useEffect, useSyncExternalStore } from 'react';
import { linkTo, openWithClick } from '../address';
import { projects } from '../projects';
import { lastPlace, listenToPlace, moveTo, nearestPlace, roomView } from './roomView';

/* Scroll, swipe, drag or use the arrow keys to move along the screens.
   When you stop, the camera settles in front of the nearest one. */
function useMoving() {
  useEffect(() => {
    let startPlace = roomView.wantedPlace;
    let isMoving = false;
    let settleTimer = 0;
    let dragStart: number | null = null;

    const begin = () => {
      if (!isMoving) startPlace = roomView.wantedPlace;
      isMoving = true;
    };
    const settle = () => {
      const moved = roomView.wantedPlace - startPlace;
      isMoving = false;
      if (moved > 0.08) moveTo(Math.ceil(roomView.wantedPlace - 0.08));
      else if (moved < -0.08) moveTo(Math.floor(roomView.wantedPlace + 0.08));
      else moveTo(startPlace);
    };

    const onWheel = (event: WheelEvent) => {
      begin();
      const distance = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      const pixels = event.deltaMode === 1 ? distance * 16 : distance;
      moveTo(roomView.wantedPlace + pixels * 0.0018);
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(settle, 140);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!(event.target instanceof HTMLCanvasElement)) return;
      begin();
      dragStart = event.clientX;
    };
    const onPointerMove = (event: PointerEvent) => {
      if (dragStart === null) return;
      moveTo(startPlace + ((dragStart - event.clientX) / window.innerWidth) * 1.6);
    };
    const onPointerUp = () => {
      if (dragStart === null) return;
      dragStart = null;
      settle();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') moveTo(nearestPlace() + 1);
      if (event.key === 'ArrowLeft') moveTo(nearestPlace() - 1);
      if (event.key === 'Escape') moveTo(0);
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(settleTimer);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);
}

export default function RoomControls() {
  useMoving();
  const place = useSyncExternalStore(listenToPlace, nearestPlace);
  const project = projects[place - 1];

  return (
    <>
      <nav className="project-links" aria-label="Projects">
        {projects.map(({ slug, name }, index) => (
          <a
            key={slug}
            href={linkTo(slug)}
            aria-current={place === index + 1 ? 'true' : undefined}
            onClick={(event) => openWithClick(event, slug)}
            onFocus={(event) => { if (event.target.matches(':focus-visible')) moveTo(index + 1); }}
          >
            {name}
          </a>
        ))}
      </nav>

      <div className="mover">
        <button type="button" onClick={() => moveTo(place - 1)} disabled={place === 0} aria-label="Previous screen">
          <Arrow turned />
        </button>
        <p aria-live="polite">
          {project ? (
            <>
              <span>{project.line}</span>
              <a href={linkTo(project.slug)} onClick={(event) => openWithClick(event, project.slug)}>Go inside {project.name}</a>
            </>
          ) : (
            <span>Scroll to move along the screens. Click one to go inside.</span>
          )}
        </p>
        <button type="button" onClick={() => moveTo(place + 1)} disabled={place === lastPlace} aria-label="Next screen">
          <Arrow />
        </button>
      </div>
    </>
  );
}

function Arrow({ turned = false }: { turned?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" style={turned ? { transform: 'scaleX(-1)' } : undefined}>
      <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
