import gsap from 'gsap';

/* How "switched on" things are, from 0 (off) to 1 (on). GSAP changes these
   numbers and the 3D objects read them on every frame. */
export const roomPower = { screens: [0, 0, 0, 0], room: 0 };

export function switchOnRoom() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const timeline = gsap.timeline();

  roomPower.screens.forEach((_, index) => {
    timeline.to(roomPower.screens, { [index]: 1, duration: 0.55, ease: 'power2.inOut' }, 0.3 + index * 0.45);
  });
  timeline.to(roomPower, { room: 1, duration: 1.4, ease: 'power2.out' }, 1.5);

  const finish = () => timeline.progress(1);
  if (reducedMotion) finish();

  window.addEventListener('pointerdown', finish, { once: true });
  window.addEventListener('keydown', finish, { once: true });
  return () => {
    timeline.kill();
    window.removeEventListener('pointerdown', finish);
    window.removeEventListener('keydown', finish);
  };
}
