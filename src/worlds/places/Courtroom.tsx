import { useMemo } from 'react';
import { woodTexture } from '../../room/textures';
import { usePalette } from '../../room/palette';
import { Box, LightPanel, Pole, SpotAt, Strip } from '../parts';

/* A brass desk lamp with a green glass shade. */
function DeskLamp({ at }: { at: [number, number, number] }) {
  return (
    <group position={at}>
      <mesh position-y={0.012}><cylinderGeometry args={[0.085, 0.095, 0.024, 32]} /><meshStandardMaterial color="#b68d43" metalness={0.95} roughness={0.25} /></mesh>
      <Pole radius={0.011} height={0.32} at={[0, 0.02, 0]} color="#b68d43" />
      <mesh position-y={0.37} rotation-z={Math.PI / 2} castShadow><capsuleGeometry args={[0.062, 0.2, 10, 28]} /><meshPhysicalMaterial color="#0f7a45" emissive="#13a35b" emissiveIntensity={0.85} roughness={0.12} clearcoat={1} /></mesh>
      <pointLight position={[0, 0.24, 0.08]} color="#ffdf9e" intensity={2.4} distance={2.6} />
    </group>
  );
}

function CounselTable({ x, wood }: { x: number; wood: React.ReactNode }) {
  const palette = usePalette();
  return (
    <group position={[x, 0, -1.75]}>
      <Box size={[2, 0.06, 0.95]} at={[0, 0.72, 0]}>{wood}</Box>
      <Box size={[1.8, 0.6, 0.05]} at={[0, 0.12, -0.36]}>{wood}</Box>
      {[-0.92, 0.92].map((side) => <Box key={side} size={[0.07, 0.72, 0.85]} at={[side, 0, 0]}>{wood}</Box>)}
      <DeskLamp at={[x > 0 ? -0.62 : 0.62, 0.78, -0.18]} />
      <Box size={[0.3, 0.035, 0.4]} at={[0.05, 0.78, 0.08]} color="#ece6d8" roughness={0.95} />
      <Box size={[0.24, 0.06, 0.32]} at={[-0.4, 0.78, 0.02]} color={palette.accent} roughness={0.6} round={0.01} />
      {/* A leather chair, seen from behind */}
      <Box size={[0.62, 0.66, 0.12]} at={[0, 0.5, 0.98]} color={palette.cap} roughness={0.38} round={0.055} />
      <Box size={[0.6, 0.12, 0.55]} at={[0, 0.42, 0.72]} color={palette.cap} roughness={0.38} round={0.055} />
      <Pole radius={0.035} height={0.4} at={[0, 0.02, 0.76]} color="#777c82" />
    </group>
  );
}

export default function Courtroom() {
  const palette = usePalette();
  const texture = useMemo(() => { const picture = woodTexture(true); picture.repeat.set(0.5, 0.5); return picture; }, []);
  const wood = <meshStandardMaterial map={texture} color={palette.wall} roughness={0.42} />;
  const darkWood = <meshStandardMaterial map={texture} color={palette.desk} roughness={0.42} />;

  return (
    <group>
      <Box size={[10.4, 4.6, 0.12]} at={[0, 0, -5.6]}>{wood}</Box>
      {[-4.3, -3.3, 3.3, 4.3].map((x) => <Box key={x} size={[0.8, 3.3, 0.06]} at={[x, 0.5, -5.5]}>{darkWood}</Box>)}
      {/* The judge's bench, raised, below the screen */}
      <Box size={[7.4, 0.22, 2]} at={[0, 0, -4.6]}>{darkWood}</Box>
      <Box size={[5.4, 0.86, 0.7]} at={[0, 0.22, -4.15]}>{wood}</Box>
      {[-1.8, -0.6, 0.6, 1.8].map((x) => <Box key={x} size={[1, 0.6, 0.03]} at={[x, 0.34, -3.79]}>{darkWood}</Box>)}
      <Box size={[5.7, 0.07, 0.95]} at={[0, 1.08, -4.12]} color={palette.cap} roughness={0.28} round={0.02} />
      <Strip size={[7.4, 0.02, 0.02]} at={[0, 0.2, -3.59]} color={palette.second} />
      {/* Tall lights between the wall panels */}
      {[-3.8, 3.8].map((x) => <Strip key={x} size={[0.04, 3.2, 0.03]} at={[x, 2.15, -5.46]} color={palette.trim} />)}
      <LightPanel size={[5.2, 0.05]} at={[0, 1.07, -3.7]} color={palette.accent} power={1.4} />
      <CounselTable x={-2.25} wood={wood} />
      <CounselTable x={2.25} wood={wood} />
      {/* A low rail behind the tables, open in the middle */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <Box size={[3.3, 0.07, 0.1]} at={[side * 2.95, 0.86, -0.35]}>{darkWood}</Box>
          {Array.from({ length: 12 }, (_, index) => <Pole key={index} radius={0.022} height={0.86} at={[side * (1.4 + index * 0.28), 0, -0.35]} color={palette.side} metalness={0} roughness={0.5} />)}
        </group>
      ))}
      <Box size={[0.12, 4.6, 12]} at={[-4.9, 0, 0]}>{wood}</Box>
      {[-3.6, -1.6, 0.4].map((z) => (
        <group key={z}>
          <mesh position={[-4.75, 2.4, z]}><boxGeometry args={[0.08, 0.42, 0.12]} /><meshBasicMaterial color={palette.trim} toneMapped={false} /></mesh>
          <Box size={[0.05, 2.7, 1.3]} at={[-4.82, 0.6, z + 1]}>{darkWood}</Box>
        </group>
      ))}
      <pointLight position={[-4.2, 2.4, -1.2]} color={palette.accent} intensity={26} distance={9} />
      {/* Tall windows with evening sky */}
      <Box size={[0.12, 1, 12]} at={[4.9, 0, 0]}>{wood}</Box>
      <Box size={[0.12, 0.6, 12]} at={[4.9, 4, 0]}>{wood}</Box>
      <mesh position={[5.4, 2.5, -0.5]} rotation-y={-Math.PI / 2}><planeGeometry args={[12, 3.4]} /><meshBasicMaterial color={palette.second} transparent opacity={0.42} /></mesh>
      <mesh position={[5.38, 1.35, -0.5]} rotation-y={-Math.PI / 2}><planeGeometry args={[12, 1.1]} /><meshBasicMaterial color={palette.accent} transparent opacity={0.5} /></mesh>
      {[-5, -3.6, -2.2, -0.8, 0.6, 2, 3.4].map((z) => <Box key={z} size={[0.2, 3.1, 0.3]} at={[4.9, 1, z]}>{darkWood}</Box>)}
      <Box size={[0.1, 0.06, 12]} at={[4.95, 2.6, 0]}>{darkWood}</Box>
      <Box size={[10.4, 0.1, 12]} at={[0, 4.6, 0]} color={palette.side} roughness={1} />
      {[-1.6, 0, 1.6].map((x) => <LightPanel key={x} size={[0.22, 0.22]} at={[x, 4.58, -3]} color={palette.light} power={1.6} />)}
      <hemisphereLight args={[palette.light, palette.side, 1.15]} />
      <rectAreaLight position={[4.7, 2.6, -1]} rotation-y={Math.PI / 2} width={8} height={2.8} color={palette.second} intensity={1.6} />
      <SpotAt from={[0, 4.4, -0.8]} aim={[0, 0.4, -3.4]} angle={0.85} power={230} color={palette.light} />
      <pointLight position={[0, 3.6, -3.6]} color={palette.light} intensity={16} distance={8} />
    </group>
  );
}
