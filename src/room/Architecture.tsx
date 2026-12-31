import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial } from '@react-three/drei';
import { AdditiveBlending, MeshBasicMaterial } from 'three';
import { brushedMetalTexture, hazeTexture, marbleTexture, signTexture, speckleTexture } from './textures';
import { roomPower } from './roomPower';
import { roomView } from './roomView';
import { backWall } from './roomSettings';
import { usePalette } from './palette';

const wallZ = -4;

function Sign() {
  const palette = usePalette();
  const letters = useMemo(() => signTexture(0), []);
  const halo = useMemo(() => signTexture(26), []);
  const lettersMaterial = useRef<MeshBasicMaterial>(null!);
  const haloMaterial = useRef<MeshBasicMaterial>(null!);

  useFrame(() => {
    /* The sign dims when you look at one screen, so half a word never distracts. */
    const power = roomPower.room * Math.max(0, 1 - roomView.place * 1.4) * (1 - roomView.flight);
    lettersMaterial.current.color.setRGB(1.5, 1.75, 2).multiplyScalar(0.04 + power);
    lettersMaterial.current.opacity = Math.max(0, 1 - roomView.place * 1.4);
    haloMaterial.current.opacity = power * 0.5;
  });

  return (
    <group position={[0, 2.72, wallZ + 0.1]}>
      <mesh position-z={-0.03}>
        <planeGeometry args={[2.35, 0.783]} />
        <meshBasicMaterial ref={haloMaterial} map={halo} color={palette.accent} transparent depthWrite={false} blending={AdditiveBlending} />
      </mesh>
      <mesh>
        <planeGeometry args={[2.35, 0.783]} />
        <meshBasicMaterial ref={lettersMaterial} map={letters} transparent />
      </mesh>
    </group>
  );
}

function CeilingLight({ x }: { x: number }) {
  const palette = usePalette();
  const haze = useMemo(hazeTexture, []);
  const material = useRef<MeshBasicMaterial>(null!);
  useFrame(() => { material.current.opacity = roomPower.room * 0.1; });
  return (
    <mesh position={[x, 2.95, wallZ + 0.35]}>
      <planeGeometry args={[2.1, 2.5]} />
      <meshBasicMaterial ref={material} map={haze} color={palette.light} transparent depthWrite={false} blending={AdditiveBlending} />
    </mesh>
  );
}

export default function Architecture({ isLight }: { isLight: boolean }) {
  const palette = usePalette();
  const metal = useMemo(() => { const texture = brushedMetalTexture(); texture.repeat.set(1, 1.5); return texture; }, []);
  const concrete = useMemo(() => { const texture = speckleTexture(60, 9); texture.repeat.set(2, 3); return texture; }, []);
  const marble = useMemo(() => { const texture = marbleTexture(); texture.repeat.set(5, 4); return texture; }, []);

  return (
    <group>
      {/* Polished marble floor with soft reflections. */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -1.5]}>
        <planeGeometry args={[22, 15]} />
        {/* Reflections draw the room twice, so the lighter version uses plain marble. */}
        {isLight ? (
          <meshStandardMaterial map={marble} color={palette.floor} roughness={0.35} metalness={0.35} />
        ) : (
          <MeshReflectorMaterial map={marble} color={palette.floor} resolution={512} blur={[180, 60]} mixBlur={0.7} mixStrength={14} mirror={0.7} roughness={0.55} metalness={0.35} depthScale={0.6} minDepthThreshold={0.4} maxDepthThreshold={1.3} />
        )}
      </mesh>

      <group scale={backWall.size} position-y={backWall.lower}>
      <mesh position={[0, 2.2, wallZ - 0.4]}>
        <planeGeometry args={[14, 5]} />
        <meshStandardMaterial color={palette.side} roughness={0.9} />
      </mesh>

      {/* Brushed metal feature wall, made of six panels with thin gaps. */}
      {[-1.275, 0, 1.275].map((x) => [0.98, 3.02].map((y) => (
        <mesh key={`${x} ${y}`} position={[x, y, wallZ]} receiveShadow>
          <boxGeometry args={[1.265, 2.03, 0.1]} />
          <meshStandardMaterial color={palette.wall} metalness={0.32} roughness={0.52} roughnessMap={metal} bumpMap={metal} bumpScale={0.12} />
        </mesh>
      )))}

      {/* Concrete columns and side walls. */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 3.25, 2.2, wallZ + 0.15]}>
            <boxGeometry args={[0.55, 4.8, 0.5]} />
            <meshStandardMaterial color={palette.wall} roughness={0.75} bumpMap={concrete} bumpScale={0.2} />
          </mesh>
          <mesh position={[side * 4.6, 2.2, -1.6]} rotation-y={-side * degreesOfSideWall}>
            <planeGeometry args={[7, 4.8]} />
            <meshStandardMaterial color={palette.side} roughness={0.75} bumpMap={concrete} bumpScale={0.2} />
          </mesh>
          {/* A warm strip of light in the gap beside each column. */}
          <mesh position={[side * 2.62, 0.95, wallZ + 0.02]}>
            <boxGeometry args={[0.035, 2.6, 0.02]} />
            <meshBasicMaterial color={palette.second} toneMapped={false} />
          </mesh>
        </group>
      ))}

      <Sign />
      <CeilingLight x={-1.05} />
      <CeilingLight x={1.05} />
      </group>
    </group>
  );
}

const degreesOfSideWall = Math.PI / 2;
