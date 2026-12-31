import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { goHome, linkTo, useAddress } from './address';
import { profile } from './content/profile';
import { isProject, projectsScreen, wallOf, walls } from './content/walls';
import DetectionBox from './room/DetectionBox';
import HideIfBroken from './HideIfBroken';
import RoomControls from './room/RoomControls';
import { changeWall, roomView } from './room/roomView';

/* The 3D room, the worlds and the pages each download only when they are needed. */
const RoomCanvas = lazy(() => import('./room/RoomCanvas'));
const loadFlight = () => import('./room/flight');
const loadWorld = () => import('./worlds/World');
const loadPage = () => import('./pages/SectionPage');
const World = lazy(loadWorld);
const SectionPage = lazy(loadPage);
const loadFor = (page: string): Promise<unknown> => (isProject(page) ? loadWorld() : loadPage());

/* Cross-fades between the room and a page, where the browser can. */
function fadeTo(change: () => void) {
  if (!document.startViewTransition) return change();
  document.startViewTransition(() => flushSync(change));
}

/* An address is either a wall ("" and "projects") or a page on top of it. */
const pageOf = (address: string) => (address === 'projects' ? '' : address);

export default function App() {
  const address = useAddress();
  const [shown, setShown] = useState(() => {
    roomView.wall = walls[wallOf(address)];
    return { page: pageOf(address), wall: wallOf(address) };
  });
  const [roomIsNeeded, setRoomIsNeeded] = useState(shown.page === '');
  const isFirstTime = useRef(true);

  useEffect(() => {
    if (isFirstTime.current) {
      isFirstTime.current = false;
      return;
    }
    const goal = { page: pageOf(address), wall: wallOf(address) };
    const sameWall = goal.wall === shown.wall;
    let isCancelled = false;
    const run = (action: () => void) => () => { if (!isCancelled) action(); };

    if (goal.page) {
      const screen = walls[goal.wall].findIndex((item) => item.slug === goal.page);
      const show = async () => {
        await loadFor(goal.page);
        run(() => {
          fadeTo(() => setShown(goal));
          /* Remember which screen this is, so going back comes out of the right one. */
          if (!sameWall) changeWall(walls[goal.wall], screen + 1);
          roomView.wantedPlace = screen + 1;
          roomView.screen = screen;
          roomView.flight = 1;
        })();
      };
      const goesThroughProjects = !sameWall && goal.wall === 'projects';
      if (shown.page || (!sameWall && !goesThroughProjects)) {
        show();
      } else {
        loadFor(goal.page);
        loadFlight().then(({ flyInto }) => run(() => flyInto(goesThroughProjects ? projectsScreen : screen, show))());
      }
    } else {
      setRoomIsNeeded(true);
      loadFlight().then(({ flyInto, flyOut }) => run(() => {
        const showWall = () => {
          fadeTo(() => {
            if (!sameWall) changeWall(walls[goal.wall]);
            setShown(goal);
          });
        };
        if (!shown.page && goal.wall === 'projects') {
          /* Go into the Projects screen, and the project screens are inside it. */
          flyInto(projectsScreen, run(() => { showWall(); roomView.flight = 0; }));
        } else {
          showWall();
          if (!sameWall && goal.wall === 'home') { roomView.screen = projectsScreen; roomView.flight = 1; }
          if (!sameWall && goal.wall === 'projects') roomView.flight = 0;
          flyOut();
        }
      })());
    }
    return () => { isCancelled = true; };
  }, [address]);

  /* Escape leaves a page. An open window, such as the log, closes first. */
  useEffect(() => {
    if (!shown.page) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape' && !document.querySelector('dialog[open]')) goHome(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [shown]);

  const isLeaving = shown.page === '' && pageOf(address) !== '';
  useEffect(() => {
    if (!shown.page) document.title = shown.wall === 'projects' ? `Projects | ${profile.name}` : `${profile.name} | I build machine learning products`;
  }, [shown]);

  return (
    <>
      {roomIsNeeded && (
        <div className="room" aria-hidden="true">
          <HideIfBroken>
            <Suspense fallback={null}>
              <RoomCanvas wall={walls[shown.wall]} isHidden={shown.page !== ''} />
            </Suspense>
          </HideIfBroken>
        </div>
      )}

      {shown.page ? (
        <Suspense fallback={null}>{isProject(shown.page) ? <World slug={shown.page} /> : <SectionPage slug={shown.page} />}</Suspense>
      ) : (
        <div className={isLeaving ? 'room-text is-leaving' : 'room-text'}>
          <DetectionBox />
          <header className="intro">
            <h1><a href={linkTo('')} onClick={goHome}>{shown.wall === 'projects' ? 'Projects' : profile.name}</a></h1>
            <p>{shown.wall === 'projects' ? 'My real apps, recorded as they run.' : profile.line}</p>
          </header>
          <RoomControls wall={walls[shown.wall]} wallName={shown.wall} />
        </div>
      )}
    </>
  );
}
