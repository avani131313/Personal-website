import { useSyncExternalStore } from 'react';

/* The walk in, before the main room. It has five steps:
   walking you walk around the corridor
   card    you are close enough to use the key card
   opening the card is scanned and the doors slide open
   inside  the doors are open and you go into the room
   done    you are in the room */
export type EntranceStep = 'walking' | 'card' | 'opening' | 'inside' | 'done';

/* GSAP changes these from 0 to 1, and the 3D objects read them on every frame. */
export const entrance = { card: 0, doors: 0, enter: 0 };

const memoryKey = 'portfolio-entered';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function alreadyEntered() {
  try { return sessionStorage.getItem(memoryKey) === 'yes'; } catch { return false; }
}

/* It plays once per visit, only on the front page, and never for people who prefer less motion. */
let step: EntranceStep = reducedMotion || alreadyEntered() ? 'done' : 'walking';
const listeners = new Set<() => void>();
export const entranceStep = () => step;

export function setStep(next: EntranceStep) {
  if (next === step) return;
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
