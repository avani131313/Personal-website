import PaletteControl from './PaletteControl';
import { switchSound, useSound } from './sounds';

/* The colour themes and the sound switch. */
export default function SoundAndTheme() {
  const isOn = useSound();
  return (
    <div className="room-settings">
      <button type="button" className="sound-button" aria-pressed={isOn} aria-label="Sound" title={isOn ? 'Turn sound off' : 'Turn sound on'} onClick={switchSound}>
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" />
          {isOn ? <path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11" /> : <path d="M16 9.5l5 5M21 9.5l-5 5" />}
        </svg>
      </button>
      <PaletteControl />
    </div>
  );
}
