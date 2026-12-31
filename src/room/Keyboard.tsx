import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, useCursor } from '@react-three/drei';
import { BufferGeometry, CanvasTexture, Group, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial, SRGBColorSpace } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { goTo, openOutside } from '../address';
import { startDetecting, stopDetecting } from './Detection';
import { KeyInfo, KeyRow } from './keyboardKeys';
import { roomPower } from './roomPower';
import { degrees } from './roomSettings';
import { usePalette } from './palette';
import { playKey } from './sounds';
import { projectCover } from './projectCover';
import { legendId } from './KeyboardLegends';

const unit = 0.094;
const gap = 0.009;
const keyHeight = 0.034;
const keyRestHeight = 0.037;
const boardWidth = unit * 16;

/* Slightly narrower at the top, like a real low keycap. */
function makeKeycap(width: number, depth: number): BufferGeometry {
  const shape = new RoundedBoxGeometry(width, keyHeight, depth, 4, 0.009);
  const points = shape.attributes.position;
  for (let index = 0; index < points.count; index++) {
    const up = points.getY(index) / keyHeight + 0.5;
    const x = points.getX(index), z = points.getZ(index);
    points.setX(index, x - Math.sign(x) * Math.min(1, Math.abs(x) / (width / 2)) * up * 0.004);
    points.setZ(index, z - Math.sign(z) * Math.min(1, Math.abs(z) / (depth / 2)) * up * 0.004);
  }
  shape.computeVertexNormals();
  return shape;
}

const looks = {
  plain: { cap: '#1c1f24', text: '#eef0ff', size: 48, weight: 400 },
  stack: { cap: '#23282f', text: '#eef3f7', size: 72, weight: 700 },
  light: { cap: '#dedcd6', text: '#14171b', size: 94, weight: 700 },
};

function makeLabel(info: KeyInfo, width: number, depth: number, ink: string) {
  const look = looks[info.look];
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * 3600);
  canvas.height = Math.round(depth * 3600);
  const pen = canvas.getContext('2d')!;
  pen.fillStyle = ink;
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  const legend = info.look === 'plain' ? info.label : info.label.toUpperCase();
  let size = look.size * 1.8;
  do { pen.font = `${look.weight} ${size}px "${info.look === 'plain' ? 'DM Mono' : 'Space Grotesk'}", sans-serif`; size -= 2; } while (pen.measureText(legend).width > canvas.width - 36);
  /* You see the keys at a low angle, so slightly tall letters look normal. */
  pen.translate(canvas.width / 2, canvas.height / 2);
  pen.scale(1, 1.08);
  pen.fillText(legend, 0, 0);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 16;
  return texture;
}

type KeyProps = { info: KeyInfo; x: number; z: number; width: number; depth: number; legend?: string };

function Key({ info, x, z, width, depth, legend }: KeyProps) {
  const palette = usePalette();
  const capColor = info.look === 'light' ? palette.key : palette.cap;
  const ink = info.look === 'light' ? palette.keyInk : looks[info.look].text;
  const goesSomewhere = Boolean(info.address || info.page);
  const [isHovered, setIsHovered] = useState(false);
  const isPressed = useRef(false);
  const cap = useRef<Group>(null!);
  const capShape = useRef<Mesh>(null!);
  const capMaterial = useRef<MeshStandardMaterial>(null!);
  const labelMaterial = useRef<MeshBasicMaterial>(null!);
  const labelPlane = useRef<Mesh>(null!);
  const browserLegend = useRef<HTMLElement | null>(null);
  const shape = useMemo(() => makeKeycap(width, depth), [width, depth]);
  const label = useMemo(() => makeLabel(info, width, depth, ink), [info, width, depth, ink]);
  useEffect(() => () => { shape.dispose(); label.dispose(); }, [shape, label]);
  useCursor(isHovered && goesSomewhere);

  useFrame(({camera,size}, secondsPassed) => {
    labelMaterial.current.opacity = 0.15 + roomPower.room * 0.85;
    if (info.look === 'plain') return;
    const pushedDown = isPressed.current ? 0.016 : 0;
    cap.current.position.y = MathUtils.damp(cap.current.position.y, keyRestHeight - pushedDown, 26, secondsPassed);
    /* Light keys glow a little by themselves, so their words are always readable. */
    const glow = info.look === 'light' ? 0.17 + (isHovered ? 0.28 : 0) : isHovered ? 0.5 : 0.12;
    capMaterial.current.emissiveIntensity = MathUtils.damp(capMaterial.current.emissiveIntensity, glow * roomPower.room, 12, secondsPassed);
    if (legend) {
      const element = browserLegend.current ?? (browserLegend.current = document.getElementById(legend));
      if (element && labelPlane.current) {
        camera.updateMatrixWorld();
        labelPlane.current.updateWorldMatrix(true,false);
        projectCover(element,labelPlane.current.matrixWorld,camera,size,width,depth);
        element.style.opacity=String(roomPower.room);
        labelMaterial.current.opacity=0;
      }
    }
  });

  const follow = () => {
    if (info.page) goTo(info.page);
    if (info.address) openOutside(info.address);
  };
  const actions = info.look === 'plain' ? {} : {
    onPointerOver: (event: { stopPropagation: () => void }) => {
      event.stopPropagation();
      setIsHovered(true);
      if (goesSomewhere) startDetecting(capShape.current, info.label + ' 0.98');
    },
    onPointerOut: () => { setIsHovered(false); isPressed.current = false; stopDetecting(capShape.current); },
    onPointerDown: () => { isPressed.current = true; if (goesSomewhere) playKey(); },
    onPointerUp: () => { isPressed.current = false; },
    onClick: (event: { delta: number }) => { if (event.delta < 6) follow(); },
  };

  return (
    <group ref={cap} position={[x, keyRestHeight, z]} {...actions}>
      <mesh ref={capShape} geometry={shape} castShadow receiveShadow>
        <meshStandardMaterial ref={capMaterial} color={capColor} roughness={0.62} emissive={capColor} emissiveIntensity={0} />
      </mesh>
      <mesh ref={labelPlane} position-z={info.look === 'light' ? 0.011 : 0} position-y={keyHeight / 2 + 0.0008} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[width, depth]} />
        <meshBasicMaterial ref={labelMaterial} map={label} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

type KeyboardProps = { rows: KeyRow[]; position: [number, number, number]; size?: number; tilt?: number; legendScope?: string };

export default function Keyboard({ rows, position, size = 1, tilt = 13, legendScope }: KeyboardProps) {
  const boardDepth = unit * rows.reduce((total, row) => total + row.depth, 0);

  /* Work out where each key sits: rows from back to front, keys from left to right. */
  const placedKeys = useMemo(() => {
    let rowStart = -boardDepth / 2;
    return rows.flatMap((row, r) => {
      const rowDepth = row.depth * unit;
      const z = rowStart + rowDepth / 2;
      rowStart += rowDepth;
      let keyStart = -boardWidth / 2;
      return row.keys.map((info, c) => {
        const keyWidth = info.size * unit;
        const x = keyStart + keyWidth / 2;
        keyStart += keyWidth;
        return { info, x, z, width: keyWidth - gap, depth: rowDepth - gap, legend: legendScope && info.look==='light' ? legendId(legendScope,r,c) : undefined };
      });
    });
  }, [rows, boardDepth, legendScope]);

  return (
    <group position={position} rotation-x={degrees(tilt)} scale={size}>
      {/* A thin dark metal body with a lighter edge. */}
      <RoundedBox args={[boardWidth + 0.05, 0.034, boardDepth + 0.05]} radius={0.015} smoothness={6} castShadow receiveShadow>
        <meshPhysicalMaterial color="#5a6068" metalness={0.9} roughness={0.36} />
      </RoundedBox>
      <mesh position-y={0.0175} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[boardWidth + 0.004, boardDepth + 0.004]} />
        <meshStandardMaterial color="#08090b" roughness={0.9} />
      </mesh>
      {[-0.5, 0.5].map((x) => (
        <mesh key={x} position={[x, -0.055, -boardDepth / 2 + 0.03]} castShadow>
          <boxGeometry args={[0.12, 0.1, 0.03]} />
          <meshStandardMaterial color="#15171a" roughness={0.6} />
        </mesh>
      ))}
      {placedKeys.map((key) => <Key key={`${key.x} ${key.z}`} {...key} />)}
    </group>
  );
}
