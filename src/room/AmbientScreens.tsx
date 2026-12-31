import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, useCursor } from '@react-three/drei';
import { CanvasTexture, Mesh, MeshBasicMaterial, SRGBColorSpace } from 'three';
import { goTo } from '../address';
import { startDetecting, stopDetecting } from './Detection';
import { roomPower } from './roomPower';
import { usePalette } from './palette';
import { projectCover } from './projectCover';
import { degrees, deskHeight } from './roomSettings';

type SmallScreenProps = { x: number; turn: number; name: string; big: string; small: string; page: string };

/* A small desk monitor with one fact on it. Clicking it opens that project. */
function SmallScreen({ x, turn, name, big, small, page }: SmallScreenProps) {
  const palette = usePalette();
  const material = useRef<MeshBasicMaterial>(null!);
  const glass = useRef<Mesh>(null!);
  const browserLabel = useRef<HTMLElement | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  useCursor(isHovered);

  const picture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 448;
    const pen = canvas.getContext('2d')!;
    pen.fillStyle = palette.background;
    pen.fillRect(0, 0, 768, 448);
    pen.fillStyle = palette.second;
    pen.font = '400 44px "DM Mono", monospace';
    pen.fillText(name, 52, 92);
    pen.fillStyle = '#eef3f7';
    let size = 150;
    do { pen.font = `700 ${size}px "Space Grotesk", sans-serif`; size -= 4; } while (pen.measureText(big).width > 664);
    pen.fillText(big, 48, 254);
    pen.fillStyle = '#b4c0ca';
    pen.font = '450 44px "DM Sans", sans-serif';
    small.split('\n').forEach((line, index) => pen.fillText(line, 52, 324 + index * 54));
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  }, [name, big, small, palette]);

  useFrame(({camera,size}) => {
    material.current.color.setScalar(roomPower.room);
    const label = browserLabel.current ?? (browserLabel.current = document.getElementById('ambient-'+name));
    if (label && glass.current) {
      camera.updateMatrixWorld();
      glass.current.updateWorldMatrix(true,false);
      projectCover(label,glass.current.matrixWorld,camera,size,0.48,0.28);
      label.style.opacity=String(roomPower.room);
    }
  });

  return (
    <group position={[x, deskHeight, -0.92]} rotation-y={degrees(turn)}>
      <group position-y={0.18} rotation-x={degrees(-10)}>
        <RoundedBox args={[0.5, 0.3, 0.02]} radius={0.009} castShadow>
          <meshStandardMaterial color="#1b1f25" metalness={0.85} roughness={0.35} />
        </RoundedBox>
        <mesh
          ref={glass}
          position-z={0.0115}
          onPointerOver={(event) => { event.stopPropagation(); setIsHovered(true); startDetecting(glass.current, name); }}
          onPointerOut={() => { setIsHovered(false); stopDetecting(glass.current); }}
          onClick={(event) => { if (event.delta < 6) goTo(page); }}
        >
          <planeGeometry args={[0.48, 0.28]} />
          <meshBasicMaterial ref={material} map={picture} toneMapped={false} />
        </mesh>
      </group>
      <mesh position={[0, 0.012, -0.03]} castShadow>
        <cylinderGeometry args={[0.1, 0.105, 0.016, 48]} />
        <meshStandardMaterial color="#1c2026" metalness={0.9} roughness={0.35} />
      </mesh>
    </group>
  );
}

export default function AmbientScreens() {
  return (
    <>
      <SmallScreen x={-1.2} turn={22} name="RateRace" big="$5,000" small="1st place" page="raterace" />
      <SmallScreen x={1.2} turn={-22} name="ClinicQuick" big="Runner-up" small="PointClickCare" page="clinicquick" />
    </>
  );
}
