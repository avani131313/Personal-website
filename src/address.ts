import { MouseEvent, useSyncExternalStore } from 'react';
import { projects, Slug } from './projects';
import { moveTo } from './room/roomView';

/* Each world has its own address, such as /clinicquick. In the shared preview
   the page can't change its path, so there we use #clinicquick instead. */
const usesHash = import.meta.env.BASE_URL === './';

export const linkTo = (slug: Slug | '') => (usesHash ? '#' : '/') + slug;

function readAddress(): Slug | '' {
  const text = usesHash ? window.location.hash.slice(1) : window.location.pathname.replaceAll('/', '');
  return projects.find((project) => project.slug === text)?.slug ?? '';
}

export function goTo(slug: Slug | '') {
  if (slug === readAddress()) return;
  if (usesHash) {
    window.location.hash = slug;
  } else {
    window.history.pushState(null, '', linkTo(slug));
    window.dispatchEvent(new Event('addresschange'));
  }
}

/* For links inside the site. Cmd or Ctrl click still opens a new tab. */
export function openWithClick(event: MouseEvent, slug: Slug | '') {
  if (event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  goTo(slug);
}

/* Home is always the whole room, never one screen of it. */
export function goHome(event?: MouseEvent) {
  if (event && (event.metaKey || event.ctrlKey || event.shiftKey)) return;
  event?.preventDefault();
  moveTo(0);
  goTo('');
}

const eventNames = ['popstate', 'hashchange', 'addresschange'];

function listen(whenChanged: () => void) {
  eventNames.forEach((name) => window.addEventListener(name, whenChanged));
  return () => eventNames.forEach((name) => window.removeEventListener(name, whenChanged));
}

export const useAddress = () => useSyncExternalStore(listen, readAddress);
