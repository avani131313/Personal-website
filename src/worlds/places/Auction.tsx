import { useMemo } from 'react';
import { woodTexture } from '../../room/textures';
import { Box, Curtain, Pole, SpotAt } from '../parts';

function Chair({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <Box size={[0.5, 0.09, 0.48]} at={[0, 0.43, 0]} color="#6d1f26" roughness={0.9} round={0.035} />
      <Box size={[0.48, 0.52, 0.07]} at={[0, 0.56, 0.24]} color="#6d1f26" roughness={0.9} round={0.03} />
      <Box size={[0.54, 0.6, 0.03]} at={[0, 0.54, 0.285]} color="#b8934f" metalness={0.45} roughness={0.35} round={0.014} />
      {[-0.22, 0.22].map((legX) => [-0.2, 0.24].map((legZ) => <Pole key={`${legX} ${legZ}`} radius={0.015} height={0.44} at={[legX, 0, legZ]} color="#a5803f" />))}
    </group>
  );
}

/* A bidding paddle resting on a chair. */
function Paddle({ x, z, turn }: { x: number; z: number; turn: number }) {
  return (
    <group position={[x, 0.545, z]} rotation={[-Math.PI / 2, 0, turn]}>
      <mesh castShadow><cylinderGeometry args={[0.13, 0.13, 0.014, 40]} /><meshStandardMaterial color="#efe6d3" roughness={0.6} /></mesh>
    </group>
  );
}

export default function Auction() {
  const wood = useMemo(() => { const texture = woodTexture(); texture.repeat.set(0.5, 0.5); return texture; }, []);
  const panel = <meshStandardMaterial map={wood} color="#b98d63" roughness={0.45} />;
  const chairs = [1.05, 1.8, 2.55, 3.3].flatMap((x) => [-0.7, 0.35, 1.4].flatMap((z) => [{ x, z }, { x: -x, z }]));

  return (
    <group>
      <Curtain width={11} height={4.4} at={[0, 0.3, -5.5]} color="#7d1c26" folds={22} depth={0.12} />
      {/* The stage, two steps up */}
      <Box size={[9, 0.32, 2.7]} at={[0, 0, -4.5]}>{panel}</Box>
      <Box size={[9.2, 0.04, 2.8]} at={[0, 0.32, -4.5]} color="#3a2013" roughness={0.3} />
      {/* The podium, with a gavel */}
      <group position={[3.15, 0.36, -3.75]} rotation-y={-0.32}>
        <Box size={[0.86, 1.05, 0.55]} at={[0, 0, 0]}>{panel}</Box>
        <Box size={[0.66, 0.78, 0.02]} at={[0, 0.13, 0.28]} color="#5a3018" roughness={0.4} round={0.009} />
        <Box size={[1, 0.07, 0.68]} at={[0, 1.05, 0]} color="#4a2714" roughness={0.3} round={0.02} />
        <mesh position={[0.18, 1.17, 0.05]} rotation={[0, 0.5, Math.PI / 2]} castShadow><cylinderGeometry args={[0.048, 0.048, 0.17, 28]} /><meshStandardMaterial color="#7a4522" roughness={0.3} /></mesh>
        <mesh position={[0.02, 1.165, 0.1]} rotation={[0, 0.42, Math.PI / 2]} castShadow><cylinderGeometry args={[0.013, 0.016, 0.3, 16]} /><meshStandardMaterial color="#7a4522" roughness={0.3} /></mesh>
        <Pole radius={0.008} height={0.3} at={[-0.28, 1.12, -0.1]} color="#23262a" />
      </group>
      {[-1, 1].map((side) => (
        <group key={side}>
          <Box size={[0.12, 4.6, 12]} at={[side * 4.8, 0, 0]}>{panel}</Box>
          {[-4, -2.1, -0.2, 1.7].map((z) => (
            <group key={z}>
              <Box size={[0.05, 2.6, 1.4]} at={[side * 4.71, 0.9, z]} color="#5a3018" roughness={0.4} round={0.02} />
              {/* Brass wall lamp */}
              <mesh position={[side * 4.6, 2.55, z + 0.95]}><sphereGeometry args={[0.075, 24, 16]} /><meshBasicMaterial color={[2.6, 1.7, 0.8]} /></mesh>
              <Pole radius={0.02} height={0.24} at={[side * 4.64, 2.25, z + 0.95]} color="#a5803f" />
            </group>
          ))}
          <pointLight position={[side * 4.2, 2.6, -1.1]} color="#ffb765" intensity={30} distance={8} />
        </group>
      ))}
      <Box size={[10, 0.1, 12]} at={[0, 4.6, 0]} color="#1d120c" roughness={1} />
      {chairs.map(({ x, z }) => <Chair key={`${x} ${z}`} x={x} z={z} />)}
      <Paddle x={-1.05} z={0.33} turn={0.4} />
      <Paddle x={1.8} z={-0.72} turn={-0.6} />
      <Paddle x={2.55} z={1.38} turn={0.9} />
      <Paddle x={-2.55} z={-0.7} turn={2} />
      <hemisphereLight args={['#ffdcae', '#6b3a20', 1.5]} />
      <SpotAt from={[1.2, 4.4, 0.6]} aim={[3.1, 0.7, -3.8]} angle={0.5} power={260} color="#ffd9a0" />
    </group>
  );
}
