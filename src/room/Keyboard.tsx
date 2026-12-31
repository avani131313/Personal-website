import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { BufferGeometry, CanvasTexture, MeshBasicMaterial, PointLight, SRGBColorSpace } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { degrees, deskHeight } from './roomSettings';
import { roomPower } from './roomPower';

/* Stand-in layout for step 1. In step 5 the big keys become LinkedIn, Devpost,
   Email, Resume, About me, Projects and Experience.
   Each entry is [letter on the key, width of the key]. */
type Key = [string, number];
const single = (letters: string): Key[] => letters.split('').map((letter) => [letter, 1]);
const rows: Key[][] = [
  [['esc', 1], ...single('123456789'), ['0', 1], ['-', 1], ['=', 1], ['back', 2], ['del', 1]],
  [['tab', 1.5], ...single('QWERTYUIOP[]'), ['\\', 1.5], ['pg', 1]],
  [['caps', 1.75], ...single("ASDFGHJKL;'"), ['enter', 2.25], ['pg', 1]],
  [['shift', 2.25], ...single('ZXCVBNM,./'), ['shift', 1.75], ['\u2191', 1], ['end', 1]],
  [['ctrl', 1.25], ['opt', 1.25], ['cmd', 1.25], ['', 6.25], ['cmd', 1], ['fn', 1], ['ctrl', 1], ['\u2190', 1], ['\u2193', 1], ['\u2192', 1]],
];

const unit = 0.09;
const columns = 16;
const boardWidth = columns * unit;
const boardDepth = rows.length * unit;
const accentKey = 'enter';

/* A key that is narrower at the top and slightly dished, like a real one. */
function makeKeycap(width: number): BufferGeometry {
  const depth = unit - 0.012;
  const height = 0.044;
  const shape = new RoundedBoxGeometry(width - 0.012, height, depth, 4, 0.007);
  const points = shape.attributes.position;
  for (let index = 0; index < points.count; index++) {
    const up = points.getY(index) / height + 0.5;
    const across = points.getX(index) / width;
    points.setX(index, points.getX(index) - Math.sign(across) * up * 0.009 * Math.min(1, Math.abs(across) * 4));
    points.setZ(index, points.getZ(index) * (1 - up * 0.2) - up * 0.003);
    if (up > 0.8) points.setY(index, points.getY(index) - 0.0035 * (1 - Math.min(1, Math.abs(across) * 2) ** 2));
  }
  shape.computeVertexNormals();
  return shape;
}

export default function Keyboard() {
  const backlight = useRef<MeshBasicMaterial>(null!);
  const letters = useRef<MeshBasicMaterial>(null!);
  const accentLight = useRef<PointLight>(null!);

  const keys = useMemo(() => rows.flatMap((row, rowIndex) => {
    let left = -boardWidth / 2;
    return row.map(([letter, size]) => {
      const width = size * unit;
      const key = { letter, width, x: left + width / 2, z: (rowIndex - (rows.length - 1) / 2) * unit };
      left += width;
      return key;
    });
  }), []);

  const keycaps = useMemo(() => {
    const shapes = new Map<number, BufferGeometry>();
    keys.forEach(({ width }) => { if (!shapes.has(width)) shapes.set(width, makeKeycap(width)); });
    return shapes;
  }, [keys]);

  /* All the letters sit on one see-through sheet just above the keys. */
  const letterSheet = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = Math.round(2048 * boardDepth / boardWidth);
    const pen = canvas.getContext('2d')!;
    const scale = canvas.width / boardWidth;
    pen.fillStyle = '#ffffff';
    pen.textAlign = 'center';
    pen.textBaseline = 'middle';
    keys.forEach(({ letter, x, z }) => {
      pen.font = `500 ${letter.length > 1 ? 32 : 46}px "Inter Tight Variable", sans-serif`;
      pen.fillText(letter, (x + boardWidth / 2) * scale, (z + boardDepth / 2) * scale - 5);
    });
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 16;
    return texture;
  }, [keys]);

  useFrame(() => {
    backlight.current.color.setRGB(1.9, 0.9, 0.26).multiplyScalar(roomPower.room);
    letters.current.color.setRGB(1.7, 1.2, 0.72).multiplyScalar(roomPower.room);
    accentLight.current.intensity = roomPower.room * 0.05;
  });

  return (
    <group position={[0, deskHeight + 0.05, -0.27]} rotation-x={degrees(4)}>
      <RoundedBox args={[boardWidth + 0.07, 0.052, boardDepth + 0.07]} radius={0.016} smoothness={6} castShadow receiveShadow>
        <meshPhysicalMaterial color="#8d8076" metalness={0.85} roughness={0.42} />
      </RoundedBox>
      <mesh position-y={0.0265} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[boardWidth - 0.012, boardDepth - 0.016]} />
        <meshBasicMaterial ref={backlight} />
      </mesh>
      {keys.map(({ letter, width, x, z }, index) => (
        <mesh key={index} geometry={keycaps.get(width)} position={[x, 0.053, z]} castShadow>
          {letter === accentKey
            ? <meshStandardMaterial color="#2a7ea0" roughness={0.5} emissive="#1b89b8" emissiveIntensity={0.35} />
            : <meshStandardMaterial color="#17181b" roughness={0.58} />}
        </mesh>
      ))}
      <mesh position={[0, 0.0758, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[boardWidth, boardDepth]} />
        <meshBasicMaterial ref={letters} map={letterSheet} transparent depthWrite={false} />
      </mesh>
      {/* Cyan bar on the front edge. */}
      <mesh position={[-0.06, 0.004, boardDepth / 2 + 0.0355]}>
        <boxGeometry args={[0.34, 0.006, 0.003]} />
        <meshBasicMaterial color={[0.3, 1.5, 2.3]} />
      </mesh>
      <pointLight ref={accentLight} position={[-0.06, 0.02, boardDepth / 2 + 0.09]} color="#5fd4ff" distance={0.7} />
    </group>
  );
}
