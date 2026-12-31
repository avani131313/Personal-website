import gsap from 'gsap';
import { entrance, entranceStep, setStep } from './entrance';
import { playBeep, playDoors } from './sounds';
import { roomPower } from './roomPower';
import { backToStart, player, stopWalking } from './walking';

gsap.ticker.lagSmoothing(0);

/* The card flies to the reader, the doors open and you go in. */
export function tapCard() {
  if (entranceStep() !== 'card') return;
  setStep('opening');
  stopWalking();
  gsap.timeline()
    /* You step to the middle, so you go through the doorway and not the wall. */
    .to(player, { x: 0, duration: 1.2, ease: 'power2.inOut' })
    .to(entrance, { card: 1, duration: 1.15, ease: 'power2.inOut' }, 0)
    .call(playBeep, undefined, 1.1)
    .call(playDoors, undefined, 1.3)
    .to(entrance, { doors: 1, duration: 1.1, ease: 'power3.inOut' }, 1.3)
    .to(roomPower, { room: 1, duration: 1, ease: 'power1.in' }, 1.3)
    .to(entrance, { enter: 1, duration: 2.5, ease: 'power2.inOut' }, 1.6)
    .call(() => { if (entranceStep() === 'opening') setStep('inside'); }, undefined, 2.4)
    .call(() => { if (entranceStep() === 'inside') setStep('done'); });
}

export function skipEntrance() {
  gsap.killTweensOf([entrance, roomPower, player]);
  stopWalking();
  setStep('done');
}

export function replayEntrance() {
  Object.assign(entrance, { card: 0, doors: 0, enter: 0 });
  backToStart();
  setStep('walking');
}
