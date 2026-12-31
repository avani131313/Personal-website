import { useEffect, useState } from 'react';

/* The site picks the picture quality by itself.
   level 0: sharp, with a reflecting floor
   level 1: sharp, without the reflection, which draws the room twice
   level 2: fewer pixels, for slow computers */
const pixelBudget = 6_000_000;

export function pixelRatio(level: number, width: number, height: number, native: number) {
  if (level === 2) return 1;
  return Math.max(1, Math.min(native, 2, Math.sqrt(pixelBudget / Math.max(1, width * height))));
}

/* Remembered while the site is open, so a slow computer is measured only once. */
let foundLevel = 0;

/* The first seconds are always slow because everything is loading, so they don't count. */
const loadingTime = 6000;

export function useRenderQuality() {
  const [level, setLevel] = useState(foundLevel);
  const measure = () => pixelRatio(level, window.innerWidth, window.innerHeight, window.devicePixelRatio || 1);
  const [dpr, setDpr] = useState(measure);

  useEffect(() => {
    const update = () => setDpr(measure());
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [level]);

  const onDecline = () => {
    if (performance.now() < loadingTime) return;
    foundLevel = Math.min(2, foundLevel + 1);
    setLevel(foundLevel);
  };
  return { dpr, isLight: level > 0, onDecline };
}
