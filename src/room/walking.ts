import { playStep } from './sounds';
import { cardPlace, corridor } from './roomSettings';

/* Where you stand in the corridor, and which way you are walking. */
export type Direction = 'forward' | 'back' | 'left' | 'right';
const startZ = corridor.endZ - 1.4;
export const player = { x: 0, z: startZ, speedX: 0, speedZ: 0, stride: 0 };
export const pressed = new Set<Direction>();

export const keyDirections: Record<string, Direction> = {
  KeyW: 'forward', ArrowUp: 'forward',
  KeyS: 'back', ArrowDown: 'back',
  KeyA: 'left', ArrowLeft: 'left',
  KeyD: 'right', ArrowRight: 'right',
};

const walkingSpeed = 3.1;

/* Moves you a little, once for every picture drawn. You can't walk through the walls or the stand. */
export function walk(seconds: number) {
  const across = Number(pressed.has('right')) - Number(pressed.has('left'));
  const along = Number(pressed.has('back')) - Number(pressed.has('forward'));
  const both = across !== 0 && along !== 0 ? Math.SQRT1_2 : 1;
  /* You speed up and slow down smoothly. */
  const ease = 1 - Math.exp(-9 * seconds);
  player.speedX += (across * both * walkingSpeed * 0.75 - player.speedX) * ease;
  player.speedZ += (along * both * walkingSpeed - player.speedZ) * ease;

  const oldX = player.x;
  const wall = corridor.halfWidth - 0.45;
  player.x = Math.min(wall, Math.max(-wall, player.x + player.speedX * seconds));
  player.z = Math.min(corridor.endZ - 0.8, Math.max(corridor.doorZ + 1, player.z + player.speedZ * seconds));

  const [standX, , standZ] = cardPlace.stand;
  const standDepth = 1.6, standWidth = 0.95;
  if (Math.abs(player.x - standX) < standWidth && Math.abs(player.z - standZ) < standDepth) {
    /* If you came from the side you slide along it. Otherwise you stop in front of it. */
    const cameFromTheSide = Math.abs(oldX - standX) >= standWidth - 0.001;
    if (cameFromTheSide) player.x = standX + (player.x < standX ? -standWidth : standWidth);
    else player.z = standZ + (player.z < standZ ? -standDepth : standDepth);
  }
  const stepsBefore = Math.floor(player.stride / 0.72);
  player.stride += Math.hypot(player.speedX, player.speedZ) * seconds;
  if (Math.floor(player.stride / 0.72) > stepsBefore) playStep();
}

export const distanceToCard = () => Math.hypot(player.x - cardPlace.stand[0], player.z - cardPlace.stand[2]);

export function stopWalking() { pressed.clear(); }

export function backToStart() {
  pressed.clear();
  Object.assign(player, { x: 0, z: startZ, speedX: 0, speedZ: 0, stride: 0 });
}
