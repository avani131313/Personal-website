import gsap from 'gsap';
import { entrance, entranceStep, setStep } from './entrance';
import { roomPower } from './roomPower';

gsap.ticker.lagSmoothing(0);

/* You walk down the corridor and stop at the key card. */
export function walkToCard() {
  if (entranceStep() !== 'start') return;
  setStep('walking');
  gsap.to(entrance, { walk: 1, duration: 2.1, ease: 'power2.inOut', onComplete: () => { if (entranceStep() === 'walking') setStep('key'); } });
}

/* The card flies to the reader, the doors open and you walk in. */
export function tapCard() {
  if (entranceStep() !== 'key') return;
  setStep('opening');
  gsap.timeline()
    .to(entrance, { card: 1, duration: 1.15, ease: 'power2.inOut' })
    .to(entrance, { doors: 1, duration: 1.1, ease: 'power3.inOut' }, 1.3)
    .to(roomPower, { room: 1, duration: 1, ease: 'power1.in' }, 1.3)
    .to(entrance, { enter: 1, duration: 2.5, ease: 'power2.inOut' }, 1.6)
    .call(() => { if (entranceStep() === 'opening') setStep('inside'); }, undefined, 2.4)
    .call(() => { if (entranceStep() === 'inside') setStep('done'); });
}

export function skipEntrance() {
  gsap.killTweensOf([entrance, roomPower]);
  setStep('done');
}

export function replayEntrance() {
  Object.assign(entrance, { walk: 0, card: 0, doors: 0, enter: 0 });
  setStep('start');
}
