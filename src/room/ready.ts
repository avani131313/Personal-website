import { useSyncExternalStore } from 'react';

/* Can this computer draw 3D at all? If not, visitors get the Recruiter view instead of an empty room. */
export const canDraw3D = (() => {
  try {
    const context = document.createElement('canvas').getContext('webgl2');
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(context);
  } catch { return false; }
})();

/* Has the room drawn its first pictures? Until then a short message shows. */
let isReady = false;
const listeners = new Set<() => void>();
export function setReady() {
  if (isReady) return;
  isReady = true;
  listeners.forEach((tellThem) => tellThem());
}
export const useReady = () => useSyncExternalStore((whenChanged) => {
  listeners.add(whenChanged);
  return () => { listeners.delete(whenChanged); };
}, () => isReady);
