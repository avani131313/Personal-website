import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { goHome, linkTo, publicFile, useAddress } from './address';
import { profile } from './content/profile';
import { isProject, projectsScreen, wallOf, walls } from './content/walls';
import DetectionBox from './room/DetectionBox';
import HideIfBroken from './HideIfBroken';
import RoomControls from './room/RoomControls';
import ScreenCovers from './room/ScreenCovers';
import KeyboardLegends from './room/KeyboardLegends';
import AmbientLegends from './room/AmbientLegends';
import { homeKeyboard } from './room/keyboardKeys';
import { beginPortal, finishPortal, cancelPortal } from './room/portal';
import { changeWall, roomView } from './room/roomView';
import { entranceStep, setStep, useEntrance } from './room/entrance';
import { canDraw3D, useReady } from './room/ready';
import EntranceControls from './room/EntranceControls';

/* The 3D room, the worlds and the pages each download only when they are needed. */
const RoomCanvas = lazy(() => import('./room/RoomCanvas'));
const loadFlight = () => import('./room/flight');
const loadWorld = () => import('./worlds/World');
const loadPage = () => import('./pages/SectionPage');
const World = lazy(loadWorld);
const SectionPage = lazy(loadPage);
const QuickView = lazy(() => import('./pages/QuickView'));
const loadFor = (page: string): Promise<unknown> => isProject(page)
  ? Promise.all([loadWorld(), ...(window.innerWidth > 520 ? [import('./worlds/WorldScene')] : [])])
  : loadPage();

/* Commit navigation immediately; CSS handles the fade. Taking a full canvas
   snapshot in a View Transition can stall on software-rendered WebGL. */
function fadeTo(change: () => void) { change(); }

/* An address is either a wall ("" and "projects") or a page on top of it. */
const pageOf = (address: string) => (address === 'projects' ? '' : address);

export default function App() {
  const address = useAddress();
  /* Computers that can't draw 3D get the Recruiter view instead of an empty room. */
  if (address === 'quick' || (!canDraw3D && (address === '' || address === 'projects'))) return <Suspense fallback={<div className="loading-page" role="status">Loading portfolio…</div>}><QuickView /></Suspense>;
  return <RoomApp address={address} />;
}

/* On a computer the keyboard has these links, so they only show on phones and to screen readers. */
function RoomFooter({ isHome }: { isHome: boolean }) {
  return (
    <div className="room-footer">
      <nav className="contact-links" aria-label="Contact links">
        <a href={publicFile(profile.resumeFile)} target="_blank" rel="noopener">Résumé ↗</a>
        <a href={profile.linkedin} target="_blank" rel="noopener">LinkedIn</a>
        <a href={profile.github} target="_blank" rel="noopener">GitHub</a>
        <a href={profile.devpost} target="_blank" rel="noopener">Devpost</a>
        <a href={'mailto:' + profile.email}>Email</a>
      </nav>
      {isHome && <button type="button" className="replay" onClick={() => { void import('./room/entranceMoves').then((moves) => moves.replayEntrance()); }}>Replay entrance</button>}
    </div>
  );
}

function RoomApp({ address }: { address: string }) {
  const step = useEntrance();
  const isReady = useReady();
  const [shown, setShown] = useState(() => {
    /* Only the front page has the entrance. Links to a project go straight there. */
    if (address !== '' && entranceStep() !== 'done') setStep('done');
    roomView.wall = walls[wallOf(address)];
    roomView.flight = 0;
    roomView.wantedPlace = 0;
    roomView.place = 0;
    return { page: pageOf(address), wall: wallOf(address) };
  });
  const [roomIsNeeded, setRoomIsNeeded] = useState(shown.page === '');
  const isFirstTime = useRef(true);

  useEffect(() => {
    if (isFirstTime.current) {
      isFirstTime.current = false;
      return;
    }
    if (address !== '' && entranceStep() !== 'done') setStep('done');
    const goal = { page: pageOf(address), wall: wallOf(address) };
    const sameWall = goal.wall === shown.wall;
    let isCancelled = false;
    let deadline = 0;
    let committed = false;
    let destinationShown = false;
    let portal: HTMLElement | null = null;
    const run = (action: () => void) => () => { if (!isCancelled) action(); };

    if (goal.page) {
      const screen = walls[goal.wall].findIndex((item) => item.slug === goal.page);
      const show = async () => {
        if (committed || isCancelled) return;
        committed = true;
        window.clearTimeout(deadline);
        try { await loadFor(goal.page); } catch { if (!isCancelled) window.location.reload(); return; }
        run(() => {
          fadeTo(() => setShown(goal));
          destinationShown = true;
          finishPortal(portal);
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
        portal = beginPortal(goesThroughProjects ? 'projects' : goal.page);
        void loadFor(goal.page).catch(() => {});
        deadline = window.setTimeout(show, 1600);
        loadFlight().then(({ flyInto }) => run(() => { if (!committed) flyInto(goesThroughProjects ? projectsScreen : screen, show); })()).catch(show);
      }
    } else {
      setRoomIsNeeded(true);
      loadFlight().then(({ flyInto, flyOut }) => run(() => {
        const showWall = () => {
          if (committed || isCancelled) return;
          committed = true;
          window.clearTimeout(deadline);
          fadeTo(() => {
            if (!sameWall) changeWall(walls[goal.wall]);
            setShown(goal);
          });
          destinationShown = true;
          finishPortal(portal);
        };
        if (!shown.page && goal.wall === 'projects') {
          /* Go into the Projects screen, and the project screens are inside it. */
          portal = beginPortal('projects');
          const finish = run(() => { if (!committed) { showWall(); roomView.flight = 0; } });
          deadline = window.setTimeout(finish, 1600);
          flyInto(projectsScreen, finish);
        } else {
          showWall();
          if (!sameWall && goal.wall === 'home') { roomView.screen = projectsScreen; roomView.flight = 1; }
          if (!sameWall && goal.wall === 'projects') roomView.flight = 0;
          flyOut();
        }
      })());
    }
    return () => { isCancelled = true; window.clearTimeout(deadline); if (!destinationShown) cancelPortal(portal); };
  }, [address]);

  /* Escape leaves a page. An open window, such as the log, closes first. */
  useEffect(() => {
    if (!shown.page) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape' && !document.querySelector('dialog[open]')) goHome(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [shown]);

  const isLeaving = shown.page === '' && (pageOf(address) !== '' || wallOf(address) !== shown.wall);
  useEffect(() => {
    if (!shown.page) document.title = shown.wall === 'projects' ? `Projects | ${profile.name}` : `${profile.name} | I build machine learning products`;
  }, [shown]);

  return (
    <>
      {roomIsNeeded && (
        <div className={['room', isReady && 'is-ready', step !== 'done' && step !== 'inside' && 'is-outside'].filter(Boolean).join(' ')} aria-hidden="true">
          <HideIfBroken>
            <Suspense fallback={null}>
              <RoomCanvas wall={walls[shown.wall]} isHidden={shown.page !== ''} />
              <ScreenCovers wall={walls[shown.wall]} hidden={shown.page !== ''} />
              <KeyboardLegends rows={homeKeyboard} scope="home" hidden={shown.page !== ''}/>
              <AmbientLegends hidden={shown.page !== ''}/>
            </Suspense>
          </HideIfBroken>
        </div>
      )}

      {shown.page ? (
        <Suspense fallback={<div className="loading-page" role="status">Loading…</div>}>{isProject(shown.page) ? <World slug={shown.page} /> : <SectionPage slug={shown.page} />}</Suspense>
      ) : (
        <div className={isLeaving ? 'room-text is-leaving' : 'room-text'}>
          <DetectionBox />
          <header className={step === 'done' ? 'intro' : 'intro for-screen-readers'}>
            <p className="intro-kicker">{shown.wall === 'projects' ? 'Selected work' : 'Software Engineering · Waterloo'}</p>
            <h1><a href={linkTo('')} onClick={goHome}>{shown.wall === 'projects' ? 'Projects' : profile.name}</a></h1>
            <p>{shown.wall === 'projects' ? 'Explore the demos and engineering decisions.' : profile.line}</p>
            {shown.wall === 'home' && <p className="intro-availability">Available May–August 2027</p>}
          </header>
          {step === 'done' ? (
            <>
              <RoomControls wall={walls[shown.wall]} wallName={shown.wall} />
              <RoomFooter isHome={shown.wall === 'home'} />
            </>
          ) : <EntranceControls />}
        </div>
      )}
    </>
  );
}
