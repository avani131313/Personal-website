import gsap from 'gsap';
import { roomView } from './roomView';

/* Keep to real time on slow computers, instead of stretching the flight out. */
gsap.ticker.lagSmoothing(0);

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function flyInto(screen: number, whenInside: () => void) {
  roomView.screen = screen;
  gsap.killTweensOf(roomView);
  if (reducedMotion()) return whenInside();
  gsap.to(roomView, { flight: 1, duration: 1.35, ease: 'power2.inOut', onComplete: whenInside });
}

export function flyOut() {
  gsap.killTweensOf(roomView);
  if (reducedMotion()) roomView.flight = 0;
  gsap.to(roomView, { flight: 0, duration: 1.1, ease: 'power2.inOut' });
}
