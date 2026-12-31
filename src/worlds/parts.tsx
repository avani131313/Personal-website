import { ReactNode, useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import { BufferGeometry, CanvasTexture, Object3D, PlaneGeometry, SRGBColorSpace } from 'three';

/* Building blocks shared by the places. Sizes are in metres. "y" is the bottom of each thing. */
type Vector = [number, number, number];
type PartProps = { size: Vector; at: Vector; color?: string; roughness?: number; metalness?: number; round?: number; children?: ReactNode };

export function Box({ size, at, color = '#888888', roughness = 0.7, metalness = 0, round = 0, children }: PartProps) {
  const position: Vector = [at[0], at[1] + size[1] / 2, at[2]];
  const material = children ?? <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} />;
  if (round) {
    return <RoundedBox args={size} radius={Math.min(round, Math.min(...size) / 2.05)} smoothness={4} position={position} castShadow receiveShadow>{material}</RoundedBox>;
  }
  return <mesh position={position} castShadow receiveShadow><boxGeometry args={size} />{material}</mesh>;
}

export function Pole({ radius, height, at, color = '#b7bfc7', metalness = 0.9, roughness = 0.3 }: { radius: number; height: number; at: Vector; color?: string; metalness?: number; roughness?: number }) {
  return (
    <mesh position={[at[0], at[1] + height / 2, at[2]]} castShadow>
      <cylinderGeometry args={[radius, radius, height, 20]} />
      <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
    </mesh>
  );
}

/* A soft patch of light, for glows on walls. */
export function softGlow() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const pen = canvas.getContext('2d')!;
  const glow = pen.createRadialGradient(128, 128, 0, 128, 128, 128);
  glow.addColorStop(0, 'rgba(255,255,255,1)');
  glow.addColorStop(0.5, 'rgba(255,255,255,0.35)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  pen.fillStyle = glow;
  pen.fillRect(0, 0, 256, 256);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/* A thin line of light, like the ones in the corridor. */
export function Strip({ size, at, color }: { size: Vector; at: Vector; color: string }) {
  return <mesh position={at}><boxGeometry args={size} /><meshBasicMaterial color={color} toneMapped={false} /></mesh>;
}

/* A panel that gives off light, like an office ceiling light. */
export function LightPanel({ size, at, color = '#ffffff', power = 1.6, turn = [Math.PI / 2, 0, 0] }: { size: [number, number]; at: Vector; color?: string; power?: number; turn?: Vector }) {
  return (
    <mesh position={at} rotation={turn}>
      <planeGeometry args={size} />
      <meshBasicMaterial color={color} side={2} ref={(material) => { material?.color.multiplyScalar(material.userData.isSet ? 1 : power); if (material) material.userData.isSet = true; }} />
    </mesh>
  );
}

/* Hanging cloth with soft folds. */
export function Curtain({ width, height, at, turn = 0, color, folds = 9, depth = 0.09 }: { width: number; height: number; at: Vector; turn?: number; color: string; folds?: number; depth?: number }) {
  const cloth = useMemo<BufferGeometry>(() => {
    const shape = new PlaneGeometry(width, height, 220, 4);
    const points = shape.attributes.position;
    for (let index = 0; index < points.count; index++) {
      const along = points.getX(index) / width + 0.5;
      points.setZ(index, Math.sin(along * folds * Math.PI * 2) * depth + Math.sin(along * folds * 4.7 + 1) * depth * 0.4);
    }
    shape.computeVertexNormals();
    return shape;
  }, [width, height, folds, depth]);
  return (
    <mesh geometry={cloth} position={[at[0], at[1] + height / 2, at[2]]} rotation-y={turn} castShadow receiveShadow>
      <meshStandardMaterial color={color} roughness={0.95} side={2} />
    </mesh>
  );
}

/* A spotlight that points at a place, with soft shadows. */
export function SpotAt({ from, aim, angle, power, color }: { from: Vector; aim: Vector; angle: number; power: number; color: string }) {
  const target = useMemo(() => new Object3D(), []);
  return (
    <>
      <primitive object={target} position={aim} />
      <spotLight position={from} target={target} angle={angle} penumbra={1} intensity={power} color={color} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006} shadow-normalBias={0.02} />
    </>
  );
}
