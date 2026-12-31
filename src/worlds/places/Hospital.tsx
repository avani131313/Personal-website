import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CanvasTexture, SRGBColorSpace } from 'three';
import { usePalette } from '../../room/palette';
import { woodTexture } from '../../room/textures';
import { Box, Curtain, LightPanel, Pole, SpotAt, Strip } from '../parts';

/* A bedside monitor with a moving heartbeat. */
function HeartMonitor({ at, turn }: { at: [number, number, number]; turn: number }) {
  const { pen, picture } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 160;
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    return { pen: canvas.getContext('2d')!, picture: texture };
  }, []);
  const lastDrawing = useRef(-1);
  useFrame(({ clock }) => {
    if (clock.elapsedTime - lastDrawing.current < 0.06) return;
    lastDrawing.current = clock.elapsedTime;
    pen.fillStyle = '#04110e';
    pen.fillRect(0, 0, 256, 160);
    pen.strokeStyle = '#5ff0b8';
    pen.lineWidth = 4;
    pen.beginPath();
    for (let x = 0; x < 256; x += 3) {
      const beat = (x + clock.elapsedTime * 70) % 92;
      const spike = beat < 6 ? -beat * 9 : beat < 14 ? -54 + (beat - 6) * 11 : beat < 20 ? 34 - (beat - 14) * 5.6 : 0;
      pen.lineTo(x, 92 + spike);
    }
    pen.stroke();
    picture.needsUpdate = true;
  });
  return (
    <group position={at} rotation-y={turn}>
      <Box size={[0.42, 0.3, 0.06]} at={[0, 0, 0]} color="#dfe5e8" round={0.02} />
      <mesh position={[0, 0.15, 0.032]}><planeGeometry args={[0.36, 0.23]} /><meshBasicMaterial map={picture} toneMapped={false} /></mesh>
    </group>
  );
}

function Bed({ side, z }: { side: -1 | 1; z: number }) {
  const palette = usePalette();
  return (
    <group position={[side * 3.55, 0, z]} rotation-y={side * -Math.PI / 2}>
      <Box size={[1, 0.12, 2.1]} at={[0, 0.42, 0]} color="#8d8890" metalness={0.6} roughness={0.35} round={0.03} />
      <Box size={[0.96, 0.17, 2.02]} at={[0, 0.54, 0]} color="#f2ece8" roughness={0.95} round={0.07} />
      <Box size={[1.02, 0.12, 1.25]} at={[0, 0.65, 0.35]} color={palette.accent} roughness={1} round={0.06} />
      <Box size={[0.94, 0.05, 0.26]} at={[0, 0.755, -0.24]} color="#fbf6f2" roughness={1} round={0.024} />
      <Box size={[0.68, 0.14, 0.42]} at={[0, 0.7, -0.72]} color="#ffffff" roughness={1} round={0.07} />
      <Box size={[1.02, 0.72, 0.05]} at={[0, 0.42, -1.07]} color={palette.key} roughness={0.5} round={0.025} />
      <Box size={[1.02, 0.42, 0.05]} at={[0, 0.42, 1.07]} color={palette.key} roughness={0.5} round={0.025} />
      {[-0.44, 0.44].map((x) => [-0.9, 0.9].map((depth) => <Pole key={`${x} ${depth}`} radius={0.022} height={0.42} at={[x, 0, depth]} />))}
      {[-0.54, 0.54].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.96, -0.2]} rotation-x={Math.PI / 2} castShadow><cylinderGeometry args={[0.014, 0.014, 0.9, 12]} /><meshStandardMaterial color="#cbd3d8" metalness={0.9} roughness={0.25} /></mesh>
          {[-0.6, -0.2, 0.2].map((depth) => <Pole key={depth} radius={0.009} height={0.4} at={[x, 0.56, depth]} />)}
        </group>
      ))}
      {/* Drip stand */}
      <Pole radius={0.012} height={1.95} at={[0.78, 0, -0.85]} />
      <Box size={[0.13, 0.22, 0.05]} at={[0.78, 1.66, -0.82]} round={0.024}><meshPhysicalMaterial color="#dff1f5" transparent opacity={0.72} roughness={0.15} /></Box>
      <HeartMonitor at={[-0.62, 1.3, -1.12]} turn={0.35} />
      {/* A panel above the bed, lit from below, and a small cabinet */}
      <Box size={[2, 0.2, 0.1]} at={[0, 1.95, -1.2]} color={palette.cap} metalness={0.4} roughness={0.4} round={0.03} />
      <Strip size={[1.8, 0.02, 0.03]} at={[0, 1.94, -1.15]} color={palette.trim} />
      <Box size={[0.46, 0.66, 0.4]} at={[-0.86, 0, -0.92]} color={palette.cap} roughness={0.45} round={0.02} />
      <Box size={[0.48, 0.03, 0.42]} at={[-0.86, 0.66, -0.92]} color={palette.key} roughness={0.4} round={0.012} />
    </group>
  );
}

/* A quiet ward in the evening. */
export default function Hospital() {
  const palette = usePalette();
  const beds = [-3.9, -1.5, 0.9];
  const wood = useMemo(() => { const texture = woodTexture(true); texture.repeat.set(0.4, 0.6); texture.rotation = Math.PI / 2; return texture; }, []);
  const slats = useMemo(() => Array.from({ length: 44 }, (_, index) => -4.73 + index * 0.22), []);
  return (
    <group>
      {/* The far wall: vertical wooden slats behind the screen */}
      <Box size={[10.4, 4, 0.1]} at={[0, 0, -5.7]} color={palette.background} roughness={0.9} />
      {slats.map((x) => <Box key={x} size={[0.13, 3.62, 0.09]} at={[x, 0, -5.6]}><meshStandardMaterial map={wood} color={palette.wall} roughness={0.55} /></Box>)}
      {([-1, 1] as const).map((side) => (
        <group key={side}>
          <Box size={[0.1, 4, 12]} at={[side * 4.9, 0, 0]} color={palette.wall} roughness={0.85} />
          <Box size={[0.04, 1.02, 12]} at={[side * 4.84, 0, 0]} color={palette.side} roughness={0.5} />
          <Strip size={[0.03, 0.035, 12]} at={[side * 4.81, 1.05, 0]} color={side < 0 ? palette.accent : palette.second} />
          <Strip size={[0.03, 0.04, 12]} at={[side * 4.8, 3.5, 0]} color={palette.trim} />
          {beds.map((z) => <Bed key={z} side={side} z={z} />)}
          {beds.map((z) => (
            <group key={z}>
              <mesh position={[side * 3.45, 2.62, z - 1.22]} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.015, 0.015, 2.7, 12]} /><meshStandardMaterial color="#c4ccd1" metalness={0.9} roughness={0.3} /></mesh>
              <Curtain width={1.15} height={2.3} at={[side * 4.2, 0.3, z - 1.22]} color={palette.key} folds={8} depth={0.05} />
            </group>
          ))}
          <pointLight position={[side * 3.9, 2.5, -1.4]} color={side < 0 ? palette.accent : palette.second} intensity={9} distance={7} />
        </group>
      ))}
      <Box size={[10.4, 0.1, 12]} at={[0, 3.62, 0]} color={palette.side} roughness={1} />
      {[-4, -1.4, 1.2].map((z) => [-1.6, 1.6].map((x) => <LightPanel key={`${x} ${z}`} size={[1.6, 0.16]} at={[x, 3.61, z]} power={1.5} color={palette.light} />))}
      <hemisphereLight args={[palette.light, palette.side, 0.85]} />
      <SpotAt from={[-2.2, 3.5, 0.6]} aim={[-1.6, 0, -1.6]} angle={1.05} power={30} color={palette.light} />
      <pointLight position={[0, 3.2, -3]} intensity={14} color={palette.light} distance={9} />
    </group>
  );
}
