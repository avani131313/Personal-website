import { lazy, Suspense } from 'react';

/* The 3D room is big, so it downloads separately, after the name is on screen. */
const RoomCanvas = lazy(() => import('./room/RoomCanvas'));

export default function App() {
  return (
    <>
      <div className="room" aria-hidden="true">
        <Suspense fallback={null}>
          <RoomCanvas />
        </Suspense>
      </div>

      <header className="intro">
        <h1>Avani Tiwari</h1>
        <p>I build machine learning products.</p>
      </header>
    </>
  );
}
