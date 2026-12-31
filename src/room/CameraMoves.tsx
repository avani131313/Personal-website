import { useFrame } from '@react-three/fiber';
import { MathUtils, Vector3 } from 'three';
import { cameraFieldOfView, cameraHome, cameraTarget, degrees, placeOnWall, screenHeight, screenHeightInRoom } from './roomSettings';
import { roomView } from './roomView';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const viewHeightAtOneMetre = 2 * Math.tan(degrees(cameraFieldOfView / 2));

type Pose = { position: Vector3; target: Vector3 };

/* Standing straight in front of one screen, at the given distance. */
function inFrontOf(index: number, distance: number): Pose {
  const { x, z, turn } = placeOnWall(index, roomView.wall.length);
  const target = new Vector3(x, screenHeightInRoom, z);
  const direction = new Vector3(Math.sin(turn), 0, Math.cos(turn));
  return { target, position: target.clone().addScaledVector(direction, distance) };
}

function poseAt(place: number, windowShape: number): Pose {
  if (place === 0) {
    /* On narrow windows the camera steps back so more of the wall fits. */
    const stepBack = Math.min(2.2, Math.max(0, 1.77 - windowShape) * 2.6);
    return {
      position: new Vector3(cameraHome.x, cameraHome.y, cameraHome.z + stepBack),
      target: new Vector3(cameraTarget.x, cameraTarget.y, cameraTarget.z),
    };
  }
  const { width } = placeOnWall(place - 1, roomView.wall.length);
  const fitsHeight = (screenHeight * 1.6) / viewHeightAtOneMetre;
  const fitsWidth = (width * 1.12) / (viewHeightAtOneMetre * windowShape);
  return inFrontOf(place - 1, Math.max(fitsHeight, fitsWidth));
}

function blend(from: Pose, to: Pose, amount: number): Pose {
  return {
    position: from.position.lerp(to.position, amount),
    target: from.target.lerp(to.target, amount),
  };
}

export default function CameraMoves() {
  useFrame(({ camera, pointer, clock, size }, secondsPassed) => {
    const windowShape = size.width / size.height;
    roomView.place = reducedMotion
      ? Math.round(roomView.wantedPlace)
      : MathUtils.damp(roomView.place, roomView.wantedPlace, 5, Math.min(secondsPassed, 0.1));

    const before = Math.floor(roomView.place);
    const after = Math.min(before + 1, roomView.wall.length);
    const between = MathUtils.smoothstep(roomView.place - before, 0, 1);
    let pose = blend(poseAt(before, windowShape), poseAt(after, windowShape), between);

    /* The camera leans a little towards the mouse, and less so up close. */
    if (!reducedMotion) {
      const lean = (1 - roomView.flight) / (1 + roomView.place);
      pose.position.x += pointer.x * 0.16 * lean;
      pose.position.y += (pointer.y * 0.07 + Math.sin(clock.elapsedTime * 0.35) * 0.012) * lean;
      pose.target.x += pointer.x * 0.04 * lean;
    }

    if (roomView.flight > 0) {
      /* Close enough that the picture covers the whole window. */
      const { width } = placeOnWall(roomView.screen, roomView.wall.length);
      const coversHeight = screenHeight / viewHeightAtOneMetre;
      const coversWidth = width / (viewHeightAtOneMetre * windowShape);
      const inside = inFrontOf(roomView.screen, Math.min(coversHeight, coversWidth) * 0.94);
      pose = blend(pose, inside, roomView.flight);
    }

    camera.position.copy(pose.position);
    camera.lookAt(pose.target);
  });
  return null;
}
