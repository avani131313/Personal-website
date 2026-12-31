import gsap from 'gsap';

/* How "switched on" things are, from 0 (off) to 1 (on). GSAP changes these
   numbers and the 3D objects read them on every frame. */
export const roomPower = { screens: [] as number[], room: 0 };

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* The screens come on one by one, then the rest of the room if it is still dark. */
export function switchOnScreens(count: number) {
  gsap.ticker.lagSmoothing(0);
  const timeline = gsap.timeline();
  const isFirstTime = roomPower.room === 0;
  roomPower.screens = new Array(count).fill(0);

  roomPower.screens.forEach((_, index) => {
    timeline.to(roomPower.screens, { [index]: 1, duration: 0.35, ease: 'power2.inOut' }, 0.1 + index * (isFirstTime ? 0.18 : 0.08));
  });
  timeline.to(roomPower, { room: 1, duration: isFirstTime ? 0.8 : 0.1, ease: 'power2.out' }, isFirstTime ? 0.5 : 0);

  const finish = () => timeline.progress(1);
  if (reducedMotion) finish();
  window.addEventListener('pointerdown', finish, { once: true });
  window.addEventListener('keydown', finish, { once: true });
  return () => {
    timeline.progress(1).kill();
    window.removeEventListener('pointerdown', finish);
    window.removeEventListener('keydown', finish);
  };
}
