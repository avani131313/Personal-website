import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { LinearFilter, MeshBasicMaterial, SRGBColorSpace, Texture, VideoTexture } from 'three';
import { getClip, getPoster } from './liveClips';

/* Upload decoded video frames directly to the GPU; don't copy them through
   a 2D canvas or regenerate mipmaps for each video frame. */
export function useScreenMedia(slug: string) {
  const media = useMemo(() => {
    const clip = getClip(slug);
    const video = new VideoTexture(clip);
    video.colorSpace = SRGBColorSpace;
    video.minFilter = video.magFilter = LinearFilter;
    const poster = new Texture();
    poster.colorSpace = SRGBColorSpace;
    poster.anisotropy = 16;
    return { clip, video, poster };
  }, [slug]);
  useEffect(() => () => { media.video.dispose(); media.poster.dispose(); }, [media]);

  return (material: MeshBasicMaterial) => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && media.clip.readyState >= 2) {
      if (material.map !== media.video) {
        material.map = media.video;
        material.needsUpdate = true;
      }
    } else {
      const image = getPoster(slug);
      if (image instanceof HTMLImageElement) {
        if (media.poster.image !== image) {
          media.poster.image = image;
          media.poster.needsUpdate = true;
        }
        if (material.map !== media.poster) {
          material.map = media.poster;
          material.needsUpdate = true;
        }
      }
    }
  };
}

/* This hook also works for the large screens in project worlds. */
export function useMediaMaterial(slug: string, material: React.RefObject<MeshBasicMaterial>, power: () => number) {
  const update = useScreenMedia(slug);
  useFrame(() => {
    update(material.current);
    material.current.color.setScalar(material.current.map ? power() : 0);
  });
}
