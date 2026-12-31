import { useLayoutEffect, useSyncExternalStore } from 'react';
import { goHome, linkTo, openWithClick } from '../address';
import { WallItem, WallName } from '../content/walls';
import SiteLinks from '../SiteLinks';
import SoundAndTheme from './SoundAndTheme';
import { listenToPlace, moveTo, nearestPlace, roomView } from './roomView';

const isTouch = window.matchMedia('(hover: none)').matches;

/* Scroll, swipe, drag or use the arrow keys to move along the screens.
   When you stop, the camera settles in front of the nearest one. */
function useMoving() {
  /* Layout effect: ready before the first picture, so an early key press is never lost. */
  useLayoutEffect(() => {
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
      if (event.key === 'Escape') { if (nearestPlace() === 0) goHome(); else moveTo(0); }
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

export default function RoomControls({ wall, wallName }: { wall: WallItem[]; wallName: WallName }) {
  useMoving();
  const place = useSyncExternalStore(listenToPlace, nearestPlace);
  const item = wall[place - 1];
  const isProjects = wallName === 'projects';

  return (
    <>
      <SiteLinks current={isProjects ? 'projects' : item?.slug ?? ''} />
      <SoundAndTheme />

      {/* The same links as the screens, for people who use the keyboard or a screen reader. */}
      <nav className="for-screen-readers" aria-label={isProjects ? 'Projects' : 'Screens'}>
        {wall.map(({ slug, name }, index) => (
          <a key={slug} href={linkTo(slug)} onClick={(event) => openWithClick(event, slug)} onFocus={() => moveTo(index + 1)}>{name}</a>
        ))}
      </nav>

      <div className="mover">
        <button type="button" onClick={() => moveTo(place - 1)} disabled={place === 0} aria-label="Previous screen">
          <Arrow turned />
        </button>
        <p aria-live="polite">
          {item
            ? <a href={linkTo(item.slug)} onClick={(event) => openWithClick(event, item.slug)}>Open {item.name}</a>
            : <span>{isProjects ? 'Pick a project to go inside' : isTouch ? 'Pick a screen, or swipe to move along' : 'Pick a screen, or scroll to move along'}</span>}
        </p>
        <button type="button" onClick={() => moveTo(place + 1)} disabled={place === wall.length} aria-label="Next screen">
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
