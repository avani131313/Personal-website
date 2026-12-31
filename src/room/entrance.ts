import { useSyncExternalStore } from 'react';

/* The walk in, before the main room. It has five steps:
   start   you stand in the corridor
   walking you walk up to the key card
   key     you stand in front of the key card
   opening the card is scanned and the doors slide open
   inside  the doors are open and you walk into the room
   done    you are in the room */
export type EntranceStep = 'start' | 'walking' | 'key' | 'opening' | 'inside' | 'done';

/* GSAP changes these from 0 to 1, and the 3D objects read them on every frame. */
export const entrance = { walk: 0, card: 0, doors: 0, enter: 0 };

const memoryKey = 'portfolio-entered';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function alreadyEntered() {
  try { return sessionStorage.getItem(memoryKey) === 'yes'; } catch { return false; }
}

/* It plays once per visit, only on the front page, and never for people who prefer less motion. */
let step: EntranceStep = reducedMotion || alreadyEntered() ? 'done' : 'start';
const listeners = new Set<() => void>();
export const entranceStep = () => step;

export function setStep(next: EntranceStep) {
  step = next;
  if (next === 'done') {
    try { sessionStorage.setItem(memoryKey, 'yes'); } catch { /* It still works for this visit. */ }
  }
  listeners.forEach((tellThem) => tellThem());
}

export const useEntrance = () => useSyncExternalStore((whenChanged) => {
  listeners.add(whenChanged);
  return () => { listeners.delete(whenChanged); };
}, entranceStep);
