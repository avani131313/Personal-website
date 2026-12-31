import { projects } from '../content/projects';
import { publicFile } from '../address';

/* The recorded clips of the real apps. Each is loaded once and shared by the
   Projects screen, the project's own screen and the big screen in its world. */
const clips = new Map<string, HTMLVideoElement>();
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function getClip(slug: string) {
  let clip = clips.get(slug);
  if (!clip) {
    clip = document.createElement('video');
    clip.muted = true;
    clip.loop = true;
    clip.playsInline = true;
    clip.preload = 'auto';
    clip.crossOrigin = 'anonymous';
    clip.src = publicFile(`live/${slug}.mp4`);
    /* Some phones wait for a touch before they play anything. */
    const play = () => { clip!.play().catch(() => window.addEventListener('pointerdown', play, { once: true })); };
    if (!calm) play();
    clips.set(slug, clip);
  }
  return clip;
}

/* The still picture shows until the clip has loaded. */
const stills = new Map<string, HTMLImageElement>();
export function getPoster(slug: string): HTMLImageElement | null {
  let still = stills.get(slug);
  if (!still) {
    still = new Image();
    still.src = publicFile(`live/${slug}.webp`);
    stills.set(slug, still);
  }
  return still.complete && still.naturalWidth > 0 ? still : null;
}
export function getPicture(slug: string): HTMLVideoElement | HTMLImageElement | null {
  if (calm) return getPoster(slug);
  const clip = getClip(slug);
  return clip.readyState >= 2 ? clip : getPoster(slug);
}
export const sizeOf = (picture: HTMLVideoElement | HTMLImageElement) =>
  picture instanceof HTMLVideoElement ? { width: picture.videoWidth, height: picture.videoHeight } : { width: picture.naturalWidth, height: picture.naturalHeight };

export const projectClips = projects.filter((project) => project.hasClip);
