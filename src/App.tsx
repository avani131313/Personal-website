import { Component, lazy, ReactNode, Suspense, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { goHome, linkTo, useAddress } from './address';
import { projects, Slug } from './projects';
import DetectionBox from './room/DetectionBox';
import RoomControls from './room/RoomControls';
import { moveTo, roomView } from './room/roomView';

/* The 3D room and the worlds are big, so each downloads only when it is needed. */
const RoomCanvas = lazy(() => import('./room/RoomCanvas'));
const loadFlight = () => import('./room/flight');
const loadWorld = () => import('./worlds/World');
const World = lazy(loadWorld);

/* Cross-fades the page between the room and a world, where the browser can. */
function fadeTo(change: () => void) {
  if (!document.startViewTransition) return change();
  document.startViewTransition(() => flushSync(change));
}

/* If 3D can't run on this computer, the page still works with its ordinary links. */
class HideIfBroken extends Component<{ children: ReactNode }, { isBroken: boolean }> {
  state = { isBroken: false };
  static getDerivedStateFromError() { return { isBroken: true }; }
  render() { return this.state.isBroken ? null : this.props.children; }
}

export default function App() {
  const address = useAddress();
  const [openWorld, setOpenWorld] = useState<Slug | ''>(address);
  const [roomIsNeeded, setRoomIsNeeded] = useState(address === '');
  const isFirstTime = useRef(true);

  useEffect(() => {
    if (isFirstTime.current) {
      isFirstTime.current = false;
      return;
    }
    if (address === '') {
      setRoomIsNeeded(true);
      fadeTo(() => setOpenWorld(''));
      loadFlight().then(({ flyOut }) => flyOut());
      return;
    }

    const index = projects.findIndex((project) => project.slug === address);
    let isCancelled = false;
    const show = async () => {
      await loadWorld();
      if (isCancelled) return;
      fadeTo(() => setOpenWorld(address));
      /* Remember which screen this is, so Back comes out of the right one. */
      roomView.screen = index;
      roomView.flight = 1;
      moveTo(index + 1);
    };
    if (openWorld) {
      show();
    } else {
      loadWorld();
      new Image().src = `${import.meta.env.BASE_URL}worlds/${address}.webp`;
      loadFlight().then(({ flyInto }) => { if (!isCancelled) flyInto(index, show); });
    }
    return () => { isCancelled = true; };
  }, [address]);

  return (
    <>
      {roomIsNeeded && (
        <div className="room" aria-hidden="true">
          <HideIfBroken>
            <Suspense fallback={null}>
              <RoomCanvas isHidden={openWorld !== ''} />
            </Suspense>
          </HideIfBroken>
        </div>
      )}

      {openWorld ? (
        <Suspense fallback={null}><World slug={openWorld} /></Suspense>
      ) : (
        <div className={address ? 'room-text is-leaving' : 'room-text'}>
          <DetectionBox />
          <header className="intro">
            <h1><a href={linkTo('')} onClick={goHome}>Avani Tiwari</a></h1>
            <p>I build machine learning products.</p>
          </header>
          <RoomControls />
        </div>
      )}
    </>
  );
}
