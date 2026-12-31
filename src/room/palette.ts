import { useSyncExternalStore } from 'react';

export const palettes = {
  aurora: { name: 'Aurora', background: '#11142d', wall: '#626fb0', side: '#2a3363', floor: '#8589ae', desk: '#56618e', light: '#b3bbff', accent: '#a597ff', second: '#6ff3da', trim: '#c1ccff', key: '#c6bbff', keyInk: '#171534', cap: '#333a5c' },
  solar: { name: 'Solar', background: '#1d0e1b', wall: '#94706a', side: '#4b2440', floor: '#94686a', desk: '#74504c', light: '#ffd5b1', accent: '#ff9779', second: '#f9d78b', trim: '#ffd7b8', key: '#ffd1ac', keyInk: '#411b2c', cap: '#4a2c3f' },
  glacier: { name: 'Glacier', background: '#10282d', wall: '#5f97a4', side: '#28575f', floor: '#a0bfc3', desk: '#527e85', light: '#c8f4ff', accent: '#7ee5ef', second: '#d9ff96', trim: '#b9eff2', key: '#c7eff0', keyInk: '#143438', cap: '#304f58' },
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
