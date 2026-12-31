import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { setReady } from './ready';
import { MathUtils, Vector2, Vector3 } from 'three';
import { entrance, entranceStep, setStep } from './entrance';
import { distanceToCard, player, walk } from './walking';
import { cardPlace, cameraFieldOfView, cameraHome, cameraTarget, degrees, placeOnWall, screenHeightInRoom } from './roomSettings';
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
  const { width, height } = placeOnWall(place - 1, roomView.wall.length);
  const fitsHeight = (height * 1.6) / viewHeightAtOneMetre;
  const fitsWidth = (width * 1.12) / (viewHeightAtOneMetre * windowShape);
  return inFrontOf(place - 1, Math.max(fitsHeight, fitsWidth));
}

function blend(from: Pose, to: Pose, amount: number): Pose {
  return {
    position: from.position.lerp(to.position, amount),
    target: from.target.lerp(to.target, amount),
  };
}

/* In the corridor the camera is your eyes: you walk with the keys and look around with the mouse. */
const look = { turn: 0, tilt: 0 };
const isTouch = window.matchMedia('(hover: none)').matches;

function poseInCorridor(windowShape: number, pointer: Vector2, seconds: number): Pose {
  const step = entranceStep();
  const canWalk = step === 'walking' || step === 'card';
  if (canWalk) {
    walk(seconds);
    /* On narrow windows you stop further away, so the whole card fits. */
    const cardFits = Math.max(2.05, 1.1 / (viewHeightAtOneMetre * windowShape)) + 0.35;
    const isInFront = player.z > cardPlace.stand[2] - 0.2;
    const isNear = isInFront && distanceToCard() < cardFits + (step === 'card' ? 0.25 : 0);
    setStep(isNear ? 'card' : 'walking');
  }
  const turn = canWalk && !isTouch ? pointer.x * 0.62 : 0;
  const tilt = canWalk && !isTouch ? pointer.y * 0.2 : 0;
  look.turn = MathUtils.damp(look.turn, turn, 5, seconds);
  look.tilt = MathUtils.damp(look.tilt, tilt, 5, seconds);

  /* Your head moves up and down very slightly with each step. */
  const bounce = canWalk ? Math.min(1, Math.hypot(player.speedX, player.speedZ) / 2) : 0;
  const position = new Vector3(player.x, 1.5 + Math.sin(player.stride * 4.4) * 0.014 * bounce, player.z);
  const target = position.clone().add(new Vector3(Math.sin(look.turn) * 5, (look.tilt - 0.035) * 5, -Math.cos(look.turn) * 5));
  return { position, target };
}

export default function CameraMoves() {
  const pictures = useRef(0);
  useFrame(({ camera, pointer, clock, size }, secondsPassed) => {
    if (++pictures.current === 3) setReady();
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
      const { width, height } = placeOnWall(roomView.screen, roomView.wall.length);
      const coversHeight = height / viewHeightAtOneMetre;
      const coversWidth = width / (viewHeightAtOneMetre * windowShape);
      const inside = inFrontOf(roomView.screen, Math.min(coversHeight, coversWidth) * 0.94);
      pose = blend(pose, inside, roomView.flight);
    }

    if (entranceStep() !== 'done') {
      const corridorPose = poseInCorridor(windowShape, pointer, Math.min(secondsPassed, 0.25));
      pose = blend(corridorPose, pose, entrance.enter);
    }

    camera.position.copy(pose.position);
    camera.lookAt(pose.target);
  });
  return null;
}
