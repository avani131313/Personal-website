import { KeyRow } from './keyboardKeys';

export const legendId = (scope: string, row: number, column: number) => `legend-${scope}-${row}-${column}`;

export default function KeyboardLegends({ rows, scope, hidden = false }: { rows: KeyRow[]; scope: string; hidden?: boolean }) {
  return <div className="keyboard-legends" hidden={hidden} aria-hidden="true">
    {rows.flatMap((row, r) => row.keys.map((key,c)=> key.look==='light'
      ? <div className="key-legend" id={legendId(scope,r,c)} key={legendId(scope,r,c)} style={{visibility:'hidden'}}><span>{key.label.toUpperCase()}</span></div>
      : null))}
  </div>;
}
