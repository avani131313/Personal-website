import { useSyncExternalStore } from 'react';

export const palettes = {
  aurora: { name: 'Aurora', background: '#11142d', wall: '#4c5791', side: '#1d2448', floor: '#8589ae', desk: '#56618e', light: '#b3bbff', accent: '#a597ff', second: '#6ff3da', trim: '#c1ccff', key: '#c6bbff', keyInk: '#171534', cap: '#333a5c' },
  solar: { name: 'Solar', background: '#150b14', wall: '#6b5560', side: '#2f1b2d', floor: '#6d5660', desk: '#6a4844', light: '#ffd5b1', accent: '#ff9779', second: '#f9d78b', trim: '#ffd7b8', key: '#ffd1ac', keyInk: '#411b2c', cap: '#38222f' },
  glacier: { name: 'Glacier', background: '#10282d', wall: '#47747f', side: '#1a3d44', floor: '#a0bfc3', desk: '#527e85', light: '#c8f4ff', accent: '#7ee5ef', second: '#d9ff96', trim: '#b9eff2', key: '#c7eff0', keyInk: '#143438', cap: '#304f58' },
} as const;
export type PaletteId = keyof typeof palettes;
const key = 'portfolio-palette';
function initial(): PaletteId {
  try { const value = localStorage.getItem(key); if (value && value in palettes) return value as PaletteId; } catch {}
  return 'solar';
}
let selected = initial();
const listeners = new Set<() => void>();
export function choosePalette(value: PaletteId) {
  selected = value;
  try { localStorage.setItem(key, value); } catch {}
  document.documentElement.dataset.palette = value;
  listeners.forEach(listener => listener());
}
document.documentElement.dataset.palette = selected;
export function usePaletteId() {
  return useSyncExternalStore(callback => { listeners.add(callback); return () => { listeners.delete(callback); }; }, () => selected);
}
export function usePalette() { return palettes[usePaletteId()]; }
