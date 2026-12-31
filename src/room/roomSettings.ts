/* Every number you might want to tune for the look of the room lives here. */

export const colors = {
  navy: '#05080d',
  cyan: '#86e3ed',
  amber: '#e8b780',
  wood: '#ffffff',
};

/* The back wall is built at a small size, then enlarged and pushed back. */
export const backWall = { size: 1.42, lower: -0.7 };

export const deskHeight = 0.75;
/* How far the desk stands from its first position, towards you. */
export const deskForward = 1.5;

export const cameraHome = { x: 0, y: 1.9, z: 4.2 };
export const cameraTarget = { x: 0, y: 1.25, z: -1.35 };
export const cameraFieldOfView = 40;

/* The corridor you walk through first. Larger z is further from the screens. */
export const corridor = { doorZ: 7.4, endZ: 20.6, halfWidth: 1.75, height: 3, doorHalfWidth: 1.12, doorHeight: 2.42 };
export const cardPlace = { stand: [0, 1.42, 10.4], reader: [1.42, 1.32, 7.4] } as const;

export const degrees = (value: number) => (value * Math.PI) / 180;

/* The screens hang on a curve around you, all the same distance away.
   They share the space, so more screens means narrower ones. Below the
   smallest width the wall just gets longer, and visitors scroll along it. */
export const screenHeight = 1.2;
export const screenHeightInRoom = 1.56;
const curveRadius = 4.5;
const curveCentre = 3;
const wholeWall = 6.35;
const smallestWidth = 1.1;
const largestWidth = 1.62;
const gap = 0.045;

/* With five screens, the middle one is larger, because Projects matters most. */
function sizeOfScreen(index: number, count: number) {
  if (count === 5) return index === 2 ? { width: 1.86, height: 1.4 } : { width: 1.08, height: 1.12 };
  return { width: Math.min(largestWidth, Math.max(smallestWidth, wholeWall / count - gap)), height: screenHeight };
}

export function placeOnWall(index: number, count: number) {
  /* Add up the widths from left to right to find the middle of this screen. */
  const widths = Array.from({ length: count }, (_, one) => sizeOfScreen(one, count).width + gap);
  const whole = widths.reduce((sum, width) => sum + width, 0);
  const before = widths.slice(0, index).reduce((sum, width) => sum + width, 0);
  const angle = (before + widths[index] / 2 - whole / 2) / curveRadius;
  return {
    ...sizeOfScreen(index, count),
    x: Math.sin(angle) * curveRadius,
    z: curveCentre - Math.cos(angle) * curveRadius,
    turn: -angle,
  };
}
