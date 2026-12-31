/* Every number you might want to tune for the look lives here. */

export const colors = {
  navy: '#05080d',
  cyan: '#6fdcff',
  amber: '#ffa64d',
  metal: '#23282f',
  wood: '#ffffff',
};

/* The back wall is built at a small size, then enlarged and pushed back. */
export const backWall = { size: 1.42, lower: -0.7 };

export const deskHeight = 0.75;

export const cameraHome = { x: 0, y: 1.66, z: 2.12 };
export const cameraTarget = { x: 0, y: 1.24, z: -1.35 };

export const cameraFieldOfView = 46;

export const screenHeightInRoom = 1.52;
export const screenSize = { width: 1.42, height: 1.0 };

const folder = import.meta.env.BASE_URL;

/* Left to right. "glow" is the colour each screen throws into the room. */
export const projectScreens = [
  { slug: 'clinicquick', name: 'ClinicQuick', image: folder + 'screens/clinicquick.webp', x: -2.084, z: -0.955, turn: 28, glow: '#a9cdf0' },
  { slug: 'raterace', name: 'RateRace', image: folder + 'screens/raterace.webp', x: -0.73, z: -1.35, turn: 5, glow: '#e0a060' },
  { slug: 'counsel', name: 'Counsel', image: folder + 'screens/counsel.webp', x: 0.73, z: -1.35, turn: -5, glow: '#c98a66' },
  { slug: 'parkplus', name: 'Park+', image: folder + 'screens/parkplus.webp', x: 2.084, z: -0.955, turn: -28, glow: '#ffb469' },
] as const;

export const degrees = (value: number) => (value * Math.PI) / 180;
