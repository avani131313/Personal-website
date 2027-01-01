import { MouseEvent, useSyncExternalStore } from 'react';
import { isKnown } from './content/walls';
import { moveTo } from './room/roomView';

/* Every section and project has its own address, such as /clinicquick. In the
   shared preview the page can't change its path, so there we use #clinicquick. */
export const isPreview = import.meta.env.BASE_URL === './';
export const publicFile = (path: string) => import.meta.env.BASE_URL + path;

export const linkTo = (slug: string) => (isPreview ? '#' : import.meta.env.BASE_URL) + slug;

function readAddress(): string {
  const text = isPreview ? window.location.hash.slice(1) : window.location.pathname.slice(import.meta.env.BASE_URL.length).replaceAll('/', '');
  return isKnown(text) ? text : '';
}

export function goTo(slug: string) {
  if (slug === readAddress()) return;
  if (isPreview) {
    window.location.hash = slug;
  } else {
    window.history.pushState(null, '', linkTo(slug));
    window.dispatchEvent(new Event('addresschange'));
  }
}

/* For links inside the site. Cmd or Ctrl click still opens a new tab. */
export function openWithClick(event: MouseEvent, slug: string) {
  if (event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  goTo(slug);
}

/* Home is always the whole main room, never one screen of it. */
export function goHome(event?: MouseEvent) {
  if (event && (event.metaKey || event.ctrlKey || event.shiftKey)) return;
  event?.preventDefault();
  moveTo(0);
  goTo('');
}

/* Opens another website in a new tab, or the mail app. */
export function openOutside(address: string) {
  const link = document.createElement('a');
  link.href = address;
  if (!address.startsWith('mailto:')) {
    link.target = '_blank';
    link.rel = 'noopener';
  }
  link.click();
}

const eventNames = ['popstate', 'hashchange', 'addresschange'];

function listen(whenChanged: () => void) {
  eventNames.forEach((name) => window.addEventListener(name, whenChanged));
  return () => eventNames.forEach((name) => window.removeEventListener(name, whenChanged));
}

export const useAddress = () => useSyncExternalStore(listen, readAddress);
