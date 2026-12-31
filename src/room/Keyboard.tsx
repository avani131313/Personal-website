import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, useCursor } from '@react-three/drei';
import { BufferGeometry, CanvasTexture, Group, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial, PointLight, SRGBColorSpace } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { degrees, deskHeight } from './roomSettings';
import { roomPower } from './roomPower';
import { startDetecting, stopDetecting } from './Detection';
import { isHighlighted, keyboardRows, KeyInfo } from './keyboardKeys';

const unit = 0.094;
const gap = 0.012;
const keyHeight = 0.046;
const keyRestHeight = 0.054;
const boardWidth = unit * 16;
const boardDepth = unit * keyboardRows.reduce((total, row) => total + row.depth, 0);

/* Narrower at the top, with a shallow dish for the finger, like a real keycap. */
function makeKeycap(width: number, depth: number): BufferGeometry {
  const shape = new RoundedBoxGeometry(width, keyHeight, depth, 4, 0.01);
  const points = shape.attributes.position;
  for (let index = 0; index < points.count; index++) {
    const up = points.getY(index) / keyHeight + 0.5;
    const across = Math.min(1, Math.abs(points.getX(index)) / (width / 2));
    const along = Math.min(1, Math.abs(points.getZ(index)) / (depth / 2));
    points.setX(index, points.getX(index) - Math.sign(points.getX(index)) * across * up * 0.008);
    points.setZ(index, points.getZ(index) - Math.sign(points.getZ(index)) * along * up * 0.008);
    if (up > 0.85) points.setY(index, points.getY(index) - 0.003 * (1 - across ** 2) * (1 - along ** 2));
  }
  shape.computeVertexNormals();
  return shape;
}

function makeLabel(text: string, width: number, depth: number, highlighted: boolean) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * 2000);
  canvas.height = Math.round(depth * 2000);
  const pen = canvas.getContext('2d')!;
  pen.fillStyle = '#ffffff';
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  const textSize = highlighted ? 112 : text.length > 1 ? 34 : 62;
  pen.font = `${highlighted ? 650 : 500} ${textSize}px "Inter Tight Variable", sans-serif`;
  /* You see the keys at a low angle, so tall letters look normal from the chair. */
  pen.translate(canvas.width / 2, canvas.height / 2);
  pen.scale(1, 1.5);
  pen.fillText(text, 0, 0);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 16;
  return texture;
}

function openLink(address: string) {
  const link = document.createElement('a');
  link.href = address;
  if (!address.startsWith('mailto:')) {
    link.target = '_blank';
    link.rel = 'noopener';
  }
  link.click();
}

type KeyProps = { info: KeyInfo; x: number; z: number; width: number; depth: number };

/* The seven highlighted keys: they glow cyan, press down and open something. */
function HighlightedKey({ info, x, z, width, depth }: KeyProps) {
  const [isHovered, setIsHovered] = useState(false);
  const isPressed = useRef(false);
  const cap = useRef<Group>(null!);
  const capShape = useRef<Mesh>(null!);
  const capMaterial = useRef<MeshStandardMaterial>(null!);
  const labelMaterial = useRef<MeshBasicMaterial>(null!);
  const shape = useMemo(() => makeKeycap(width, depth), [width, depth]);
  const label = useMemo(() => makeLabel(info.label, width, depth, true), [info.label, width, depth]);
  useCursor(isHovered && Boolean(info.link));

  useFrame((_, secondsPassed) => {
    const pushedDown = isPressed.current ? 0.02 : isHovered ? 0.005 : 0;
    cap.current.position.y = MathUtils.damp(cap.current.position.y, keyRestHeight - pushedDown, 26, secondsPassed);
    const glow = (info.panel === 'resume' ? 0.55 : 0.32) + (isHovered ? 0.55 : 0);
    capMaterial.current.emissiveIntensity = MathUtils.damp(capMaterial.current.emissiveIntensity, glow * roomPower.room, 12, secondsPassed);
    labelMaterial.current.color.setRGB(1.5, 1.55, 1.6).multiplyScalar(0.12 + roomPower.room * 0.88);
  });

  return (
    <group
      ref={cap}
      position={[x, keyRestHeight, z]}
      onPointerOver={(event) => { event.stopPropagation(); setIsHovered(true); if (info.link) startDetecting(capShape.current, info.label + ' 0.98'); }}
      onPointerOut={() => { setIsHovered(false); isPressed.current = false; stopDetecting(capShape.current); }}
      onPointerDown={() => { isPressed.current = true; }}
      onPointerUp={() => { isPressed.current = false; }}
      onClick={(event) => { if (info.link && event.delta < 6) openLink(info.link); }}
    >
      <mesh ref={capShape} geometry={shape} castShadow receiveShadow>
        <meshStandardMaterial ref={capMaterial} color="#256581" roughness={0.5} emissive="#1c86b3" emissiveIntensity={0} />
      </mesh>
      <mesh position-y={keyHeight / 2 + 0.0012} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[width, depth]} />
        <meshBasicMaterial ref={labelMaterial} map={label} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}

/* An ordinary key. It is only there to make the keyboard look real. */
function PlainKey({ info, x, z, width, depth }: KeyProps) {
  const labelMaterial = useRef<MeshBasicMaterial>(null!);
  const shape = useMemo(() => makeKeycap(width, depth), [width, depth]);
  const label = useMemo(() => makeLabel(info.label, width, depth, false), [info.label, width, depth]);
  useFrame(() => { labelMaterial.current.color.setRGB(0.85, 0.6, 0.36).multiplyScalar(roomPower.room); });

  return (
    <group position={[x, keyRestHeight, z]}>
      <mesh geometry={shape} castShadow>
        <meshStandardMaterial color="#17181b" roughness={0.58} />
      </mesh>
      <mesh position-y={keyHeight / 2 + 0.0012} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[width, depth]} />
        <meshBasicMaterial ref={labelMaterial} map={label} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}

export default function Keyboard() {
  const backlight = useRef<MeshBasicMaterial>(null!);
  const frontLight = useRef<PointLight>(null!);

  /* Work out where each key sits: rows from back to front, keys from left to right. */
  const placedKeys = useMemo(() => {
    let rowStart = -boardDepth / 2;
    return keyboardRows.flatMap((row) => {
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
  }, []);

  useFrame(() => {
    backlight.current.color.setRGB(1.9, 0.9, 0.26).multiplyScalar(roomPower.room);
    frontLight.current.intensity = roomPower.room * 0.05;
  });

  return (
    <group position={[0, deskHeight + 0.108, -0.27]} rotation-x={degrees(14)}>
      <RoundedBox args={[boardWidth + 0.11, 0.06, boardDepth + 0.1]} radius={0.026} smoothness={6} castShadow receiveShadow>
        <meshPhysicalMaterial color="#8d8076" metalness={0.85} roughness={0.42} />
      </RoundedBox>
      {/* Two feet hold up the back edge. */}
      {[-0.5, 0.5].map((x) => (
        <mesh key={x} position={[x, -0.085, -boardDepth / 2 + 0.03]} castShadow>
          <boxGeometry args={[0.12, 0.17, 0.03]} />
          <meshStandardMaterial color="#15171a" roughness={0.6} />
        </mesh>
      ))}
      <mesh position-y={0.0305} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[boardWidth - 0.012, boardDepth - 0.012]} />
        <meshBasicMaterial ref={backlight} />
      </mesh>
      {placedKeys.map((key) => {
        const Key = isHighlighted(key.info) ? HighlightedKey : PlainKey;
        return <Key key={`${key.x} ${key.z}`} {...key} />;
      })}
      <mesh position={[0, 0.002, boardDepth / 2 + 0.0505]}>
        <boxGeometry args={[0.34, 0.006, 0.003]} />
        <meshBasicMaterial color={[0.3, 1.5, 2.3]} />
      </mesh>
      <pointLight ref={frontLight} position={[0, 0.02, boardDepth / 2 + 0.1]} color="#5fd4ff" distance={0.7} />
    </group>
  );
}
