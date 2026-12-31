import { useEffect } from 'react';
import { linkTo, openWithClick } from '../address';
import { EntranceStep, useEntrance } from './entrance';
import PaletteControl from './PaletteControl';

const loadMoves = () => import('./entranceMoves');

const words: Record<EntranceStep, { message: string; button?: string }> = {
  start: { message: 'Step into my control room', button: 'Enter' },
  walking: { message: 'Step into my control room' },
  key: { message: 'Your key card is ready', button: 'Use key card' },
  opening: { message: 'Access granted' },
  inside: { message: 'Welcome in' },
  done: { message: '' },
};

/* The button at the bottom, and a way to skip. The 3D card can be clicked too. */
export default function EntranceControls() {
  const step = useEntrance();
  const { message, button } = words[step];
  const goOn = () => { void loadMoves().then((moves) => { if (step === 'start') moves.walkToCard(); else moves.tapCard(); }); };
  const skip = () => { void loadMoves().then((moves) => moves.skipEntrance()); };

  useEffect(() => {
    void loadMoves();
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') skip(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <nav className="entrance-links" aria-label="Skip">
        <a href={linkTo('quick')} onClick={(event) => openWithClick(event, 'quick')}>Quick view ↗</a>
        <button type="button" onClick={skip}>Skip entrance</button>
      </nav>
      <div className="room-settings"><PaletteControl /></div>
      <div className="entrance-action">
        <p aria-live="polite">{message}</p>
        <button type="button" onClick={goOn} disabled={!button}>{button}</button>
      </div>
    </>
  );
}
