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
  plain: { cap: '#1c1f24', text: '#c3ccd4', size: 40, weight: 450 },
  stack: { cap: '#23282f', text: '#eef3f7', size: 66, weight: 500 },
  light: { cap: '#dedcd6', text: '#14171b', size: 78, weight: 600 },
};

function makeLabel(info: KeyInfo, width: number, depth: number) {
  const look = looks[info.look];
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * 2000);
  canvas.height = Math.round(depth * 2000);
  const pen = canvas.getContext('2d')!;
  pen.fillStyle = look.text;
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  let size = look.size;
  do { pen.font = `${look.weight} ${size}px "Geist Variable", sans-serif`; size -= 2; } while (pen.measureText(info.label).width > canvas.width - 24);
  /* You see the keys at a low angle, so slightly tall letters look normal. */
  pen.translate(canvas.width / 2, canvas.height / 2);
  pen.scale(1, 1.3);
  pen.fillText(info.label, 0, 0);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 16;
  return texture;
}

type KeyProps = { info: KeyInfo; x: number; z: number; width: number; depth: number };

function Key({ info, x, z, width, depth }: KeyProps) {
  const goesSomewhere = Boolean(info.address || info.page);
  const [isHovered, setIsHovered] = useState(false);
  const isPressed = useRef(false);
  const cap = useRef<Group>(null!);
  const capShape = useRef<Mesh>(null!);
  const capMaterial = useRef<MeshStandardMaterial>(null!);
  const labelMaterial = useRef<MeshBasicMaterial>(null!);
  const shape = useMemo(() => makeKeycap(width, depth), [width, depth]);
  const label = useMemo(() => makeLabel(info, width, depth), [info, width, depth]);
  useEffect(() => () => { shape.dispose(); label.dispose(); }, [shape, label]);
  useCursor(isHovered && goesSomewhere);

  useFrame((_, secondsPassed) => {
    labelMaterial.current.opacity = 0.15 + roomPower.room * 0.85;
    if (info.look === 'plain') return;
    const pushedDown = isPressed.current ? 0.016 : 0;
    cap.current.position.y = MathUtils.damp(cap.current.position.y, keyRestHeight - pushedDown, 26, secondsPassed);
    /* Light keys glow a little by themselves, so their words are always readable. */
    const glow = info.look === 'light' ? 0.34 + (isHovered ? 0.3 : 0) : isHovered ? 0.5 : 0.12;
    capMaterial.current.emissiveIntensity = MathUtils.damp(capMaterial.current.emissiveIntensity, glow * roomPower.room, 12, secondsPassed);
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
    onPointerDown: () => { isPressed.current = true; },
    onPointerUp: () => { isPressed.current = false; },
    onClick: (event: { delta: number }) => { if (event.delta < 6) follow(); },
  };

  return (
    <group ref={cap} position={[x, keyRestHeight, z]} {...actions}>
      <mesh ref={capShape} geometry={shape} castShadow receiveShadow>
        <meshStandardMaterial ref={capMaterial} color={looks[info.look].cap} roughness={0.62} emissive={looks[info.look].cap} emissiveIntensity={0} />
      </mesh>
      <mesh position-y={keyHeight / 2 + 0.0008} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[width, depth]} />
        <meshBasicMaterial ref={labelMaterial} map={label} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

type KeyboardProps = { rows: KeyRow[]; position: [number, number, number]; size?: number; tilt?: number };

export default function Keyboard({ rows, position, size = 1, tilt = 13 }: KeyboardProps) {
  const boardDepth = unit * rows.reduce((total, row) => total + row.depth, 0);

  /* Work out where each key sits: rows from back to front, keys from left to right. */
  const placedKeys = useMemo(() => {
    let rowStart = -boardDepth / 2;
    return rows.flatMap((row) => {
      const rowDepth = row.depth * unit;
      const z = rowStart + rowDepth / 2;
      rowStart += rowDepth;
      let keyStart = -boardWidth / 2;
      return row.keys.map((info) => {
        const keyWidth = info.size * unit;
        const x = keyStart + keyWidth / 2;
        keyStart += keyWidth;
        return { info, x, z, width: keyWidth - gap, depth: rowDepth - gap };
      });
    });
  }, [rows, boardDepth]);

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
