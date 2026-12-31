import { WallItem, walls } from '../content/walls';

/* Where the camera is.
   place 0 is the whole room, place 1 is the first screen, and so on.
   flight goes from 0 (in the room) to 1 (the screen fills the window). */
export const roomView = { place: 0, wantedPlace: 0, flight: 0, screen: 0, wall: walls.home as WallItem[] };

const listeners = new Set<() => void>();
export const nearestPlace = () => Math.round(roomView.wantedPlace);
export function listenToPlace(whenChanged: () => void) {
  listeners.add(whenChanged);
  return () => { listeners.delete(whenChanged); };
}

export function moveTo(place: number) {
  roomView.wantedPlace = Math.min(roomView.wall.length, Math.max(0, place));
  listeners.forEach((tellThem) => tellThem());
}

/* Hangs a different set of screens. */
export function changeWall(wall: WallItem[], place = 0) {
  roomView.wall = wall;
  roomView.place = place;
  moveTo(place);
}
