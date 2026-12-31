import { choosePalette, palettes, usePaletteId, type PaletteId } from './palette';

export default function PaletteControl() {
  const selected = usePaletteId();
  return <div className="palette-control" role="group" aria-label="Room color palette">
    {(Object.keys(palettes) as PaletteId[]).map(id => <button key={id} type="button" aria-pressed={selected === id} title={palettes[id].name} onClick={() => choosePalette(id)}>
      <span className="palette-dot" style={{background: palettes[id].accent}} />{palettes[id].name}
    </button>)}
  </div>;
}
