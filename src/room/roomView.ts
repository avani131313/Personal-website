import { projects } from '../projects';

/* Where the camera is.
   place 0 is the whole room, places 1 to 4 are the four screens.
   flight goes from 0 (in the room) to 1 (the screen fills the window). */
const startsNarrow = window.innerWidth < window.innerHeight;
const firstPlace = startsNarrow ? 1 : 0;

export const roomView = { place: firstPlace, wantedPlace: firstPlace, flight: 0, screen: 0 };
export const lastPlace = projects.length;

const listeners = new Set<() => void>();
export const nearestPlace = () => Math.round(roomView.wantedPlace);
export function listenToPlace(whenChanged: () => void) {
  listeners.add(whenChanged);
  return () => { listeners.delete(whenChanged); };
}

export function moveTo(place: number) {
  roomView.wantedPlace = Math.min(lastPlace, Math.max(0, place));
  listeners.forEach((tellThem) => tellThem());
}
