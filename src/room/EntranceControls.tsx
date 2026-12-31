import { PointerEvent, useEffect, useState } from 'react';
import { linkTo, openWithClick } from '../address';
import { EntranceStep, entranceStep, useEntrance } from './entrance';
import PaletteControl from './PaletteControl';
import { Direction, keyDirections, pressed, stopWalking } from './walking';

const loadMoves = () => import('./entranceMoves');
const tapCard = () => { void loadMoves().then((moves) => moves.tapCard()); };
const skip = () => { void loadMoves().then((moves) => moves.skipEntrance()); };
const isTouch = window.matchMedia('(hover: none)').matches;

const words: Record<EntranceStep, string> = {
  walking: isTouch ? 'Hold the arrows to walk to the key card' : 'Walk to the key card',
  card: isTouch ? 'Tap the key card' : 'Click the key card, or press Enter',
  opening: 'Access granted',
  inside: 'Welcome in',
  done: '',
};

const keys: { direction: Direction; letter: string; arrow: string; name: string }[] = [
  { direction: 'forward', letter: 'W', arrow: '↑', name: 'Walk forward' },
  { direction: 'left', letter: 'A', arrow: '←', name: 'Walk left' },
  { direction: 'back', letter: 'S', arrow: '↓', name: 'Walk back' },
  { direction: 'right', letter: 'D', arrow: '→', name: 'Walk right' },
];

/* You walk with W A S D or the arrow keys. The keys on the screen show this, and work by touch or mouse too. */
export default function EntranceControls() {
  const step = useEntrance();
  const canWalk = step === 'walking' || step === 'card';
  const [held, setHeld] = useState<Direction[]>([]);

  const hold = (direction: Direction) => {
    /* So that Enter uses the card afterwards, not the last button you clicked. */
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    pressed.add(direction);
    setHeld([...pressed]);
  };
  const letGo = (direction: Direction) => { pressed.delete(direction); setHeld([...pressed]); };

  useEffect(() => {
    void loadMoves();
    const canStillWalk = () => entranceStep() === 'walking' || entranceStep() === 'card';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') return skip();
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const direction = keyDirections[event.code];
      if (direction && canStillWalk()) {
        event.preventDefault();
        hold(direction);
      }
      /* Enter on a focused button or link should press that instead. */
      const isOnControl = event.target instanceof Element && event.target.closest('a, button:not(.walk-keys button)');
      if ((event.key === 'Enter' || event.key === ' ') && !isOnControl) tapCard();
    };
    const onKeyUp = (event: KeyboardEvent) => { const direction = keyDirections[event.code]; if (direction) letGo(direction); };
    const letGoOfAll = () => { stopWalking(); setHeld([]); };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', letGoOfAll);
    return () => {
      letGoOfAll();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', letGoOfAll);
    };
  }, []);

  const touchActions = (direction: Direction) => ({
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); hold(direction); },
    onPointerUp: () => letGo(direction),
    onPointerCancel: () => letGo(direction),
    onLostPointerCapture: () => letGo(direction),
    onContextMenu: (event: { preventDefault: () => void }) => event.preventDefault(),
  });

  return (
    <>
      <nav className="entrance-links" aria-label="Skip">
        <a href={linkTo('quick')} onClick={(event) => openWithClick(event, 'quick')}>Quick view ↗</a>
        <button type="button" onClick={skip}>Skip entrance</button>
      </nav>
      <div className="room-settings"><PaletteControl /></div>
      <div className={canWalk ? 'walk-help' : 'walk-help is-moving'}>
        <p aria-live="polite">{words[step]}</p>
        {canWalk && (
          <div className="walk-keys">
            {keys.map(({ direction, letter, arrow, name }) => (
              <button key={direction} type="button" tabIndex={-1} aria-label={name} data-direction={direction} data-held={held.includes(direction) || undefined} {...touchActions(direction)}>
                <span>{arrow}</span>{!isTouch && <small>{letter}</small>}
              </button>
            ))}
          </div>
        )}
        {step === 'card' && <button type="button" className="for-screen-readers" onClick={tapCard}>Use key card</button>}
      </div>
    </>
  );
}
