import { useSyncExternalStore } from 'react';

/* Short sounds made in code, so there is nothing to download. They are off until a visitor turns them on. */
let isOn = false;
let audio: AudioContext | null = null;
const listeners = new Set<() => void>();

export const useSound = () => useSyncExternalStore((whenChanged) => {
  listeners.add(whenChanged);
  return () => { listeners.delete(whenChanged); };
}, () => isOn);

export function switchSound() {
  isOn = !isOn;
  /* Browsers only allow sound after a click, and this always runs from one. */
  if (isOn) {
    audio ??= new AudioContext();
    void audio.resume();
    playBeep();
  }
  listeners.forEach((tellThem) => tellThem());
}

/* A burst of soft noise, like a footstep, a key or a sliding door. */
function playNoise(seconds: number, pitch: number, volume: number) {
  if (!isOn || !audio) return;
  const samples = audio.createBuffer(1, Math.ceil(audio.sampleRate * seconds), audio.sampleRate);
  const data = samples.getChannelData(0);
  for (let index = 0; index < data.length; index++) data[index] = Math.random() * 2 - 1;
  const noise = audio.createBufferSource();
  noise.buffer = samples;
  const filter = audio.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = pitch;
  const loudness = audio.createGain();
  loudness.gain.setValueAtTime(0.0001, audio.currentTime);
  loudness.gain.exponentialRampToValueAtTime(volume, audio.currentTime + Math.min(0.12, seconds * 0.15));
  loudness.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + seconds);
  noise.connect(filter).connect(loudness).connect(audio.destination);
  noise.start();
}

function playNote(pitch: number, wait: number) {
  if (!isOn || !audio) return;
  const start = audio.currentTime + wait;
  const note = audio.createOscillator();
  const loudness = audio.createGain();
  note.frequency.value = pitch;
  loudness.gain.setValueAtTime(0.0001, start);
  loudness.gain.exponentialRampToValueAtTime(0.06, start + 0.015);
  loudness.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);
  note.connect(loudness).connect(audio.destination);
  note.start(start);
  note.stop(start + 0.2);
}

export const playStep = () => playNoise(0.13, 340, 0.22);
export const playKey = () => playNoise(0.05, 2600, 0.12);
export const playDoors = () => playNoise(1.2, 520, 0.16);
export function playBeep() { playNote(880, 0); playNote(1320, 0.11); }
