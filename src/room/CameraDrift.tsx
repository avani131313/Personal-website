import { useFrame } from '@react-three/fiber';
import { MathUtils } from 'three';
import { cameraHome, cameraTarget } from './roomSettings';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* The camera leans a little towards the mouse. On narrow windows it steps back,
   so the middle screens still fit. */
export default function CameraDrift() {
  useFrame(({ camera, pointer, clock, size }, secondsPassed) => {
    const breathing = reducedMotion ? 0 : Math.sin(clock.elapsedTime * 0.35) * 0.012;
    const leanX = reducedMotion ? 0 : pointer.x * 0.16;
    const leanY = reducedMotion ? 0 : pointer.y * 0.07;
    const stepBack = Math.max(0, 1.77 - size.width / size.height) * 1.25;

    camera.position.x = MathUtils.damp(camera.position.x, cameraHome.x + leanX, 2.2, secondsPassed);
    camera.position.y = MathUtils.damp(camera.position.y, cameraHome.y + leanY + breathing, 2.2, secondsPassed);
    camera.position.z = cameraHome.z + stepBack;
    camera.lookAt(cameraTarget.x + leanX * 0.25, cameraTarget.y, cameraTarget.z);
  });
  return null;
}
