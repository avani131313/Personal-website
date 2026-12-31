import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh, Vector3 } from 'three';
import { roomPower } from './roomPower';
import { roomView } from './roomView';
import { entranceStep } from './entrance';

/* The thin cyan box that snaps round anything you can open, like the box a
   vision model draws. Only clickable things may use it. */
type Found = { shape: Mesh; label: string };

const hovered: { thing: Found | null } = { thing: null };
const screens: (Mesh | null)[] = [];

export const rememberScreen = (index: number) => (shape: Mesh | null) => {
  screens[index] = shape;
  hovered.thing = null;
};
export function startDetecting(shape: Mesh, label: string) { hovered.thing = { shape, label }; }
export function stopDetecting(shape: Mesh) { if (hovered.thing?.shape === shape) hovered.thing = null; }

const isTouch = window.matchMedia('(hover: none)').matches;

function screenFound(index: number): Found | null {
  const shape = screens[index];
  if (!shape || !roomView.wall[index]) return null;
  return { shape, label: roomView.wall[index].name };
}

function whatToShow(seconds: number, isInWorld: boolean): Found | null {
  if (isInWorld || entranceStep() !== 'done') return hovered.thing;
  if (roomView.flight > 0.02 || roomPower.room < 0.6) return null;
  if (hovered.thing) return hovered.thing;
  const place = Math.round(roomView.place);
  if (place > 0) return Math.abs(roomView.place - place) < 0.15 ? screenFound(place - 1) : null;
  return isTouch ? screenFound(Math.floor(seconds / 2.2) % roomView.wall.length) : null;
}

/* Runs inside the 3D room: finds where the thing is in the window and moves the box there. */
export function DetectionFinder({ isInWorld = false }: { isInWorld?: boolean }) {
  const corner = useMemo(() => new Vector3(), []);

  useFrame(({ camera, size, clock }) => {
    const box = document.getElementById('detection-box');
    if (!box) return;
    const found = whatToShow(clock.elapsedTime, isInWorld);
    if (!found) {
      box.dataset.label = '';
      return;
    }

    const { shape, label } = found;
    if (!shape.geometry.boundingBox) shape.geometry.computeBoundingBox();
    const { min, max } = shape.geometry.boundingBox!;
    /* A curved screen is widest at its front edges, so only those count. */
    const depths = max.y - min.y > 0.5 ? [max.z] : [min.z, max.z];
    let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
    for (const x of [min.x, max.x]) for (const y of [min.y, max.y]) for (const z of depths) {
      corner.set(x, y, z).applyMatrix4(shape.matrixWorld).project(camera);
      const across = ((corner.x + 1) / 2) * size.width;
      const down = ((1 - corner.y) / 2) * size.height;
      left = Math.min(left, across); right = Math.max(right, across);
      top = Math.min(top, down); bottom = Math.max(bottom, down);
    }
    const space = 3;
    box.style.transform = `translate(${left - space}px, ${top - space}px)`;
    box.style.width = `${right - left + space * 2}px`;
    box.style.height = `${bottom - top + space * 2}px`;
    if (box.dataset.label !== label) box.dataset.label = label;
  });
  return null;
}
