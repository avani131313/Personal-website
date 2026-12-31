import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, useCursor } from '@react-three/drei';
import { CanvasTexture, Mesh, MeshBasicMaterial, SRGBColorSpace } from 'three';
import { openOutside } from '../address';
import { profile } from '../content/profile';
import { startDetecting, stopDetecting } from './Detection';
import { roomPower } from './roomPower';
import { degrees, deskHeight } from './roomSettings';

type SmallScreenProps = { x: number; turn: number; name: string; big: string; small: string; address: string };

/* A small desk monitor with one fact on it. Clicking it opens the link. */
function SmallScreen({ x, turn, name, big, small, address }: SmallScreenProps) {
  const material = useRef<MeshBasicMaterial>(null!);
  const glass = useRef<Mesh>(null!);
  const [isHovered, setIsHovered] = useState(false);
  useCursor(isHovered);

  const picture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 448;
    const pen = canvas.getContext('2d')!;
    pen.fillStyle = '#0a1016';
    pen.fillRect(0, 0, 768, 448);
    pen.fillStyle = '#6fdcff';
    pen.font = '500 44px "Geist Variable", sans-serif';
    pen.fillText(name, 52, 92);
    pen.fillStyle = '#eef3f7';
    let size = 150;
    do { pen.font = `600 ${size}px "Geist Variable", sans-serif`; size -= 4; } while (pen.measureText(big).width > 664);
    pen.fillText(big, 48, 254);
    pen.fillStyle = '#b4c0ca';
    pen.font = '450 44px "Geist Variable", sans-serif';
    small.split('\n').forEach((line, index) => pen.fillText(line, 52, 324 + index * 54));
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  }, [name, big, small]);

  useFrame(() => { material.current.color.setScalar(roomPower.room); });

  return (
    <group position={[x, deskHeight, -0.92]} rotation-y={degrees(turn)}>
      <group position-y={0.18} rotation-x={degrees(-10)}>
        <RoundedBox args={[0.5, 0.3, 0.02]} radius={0.009} castShadow>
          <meshStandardMaterial color="#1b1f25" metalness={0.85} roughness={0.35} />
        </RoundedBox>
        <mesh
          ref={glass}
          position-z={0.0115}
          onPointerOver={(event) => { event.stopPropagation(); setIsHovered(true); startDetecting(glass.current, name + ' 0.97'); }}
          onPointerOut={() => { setIsHovered(false); stopDetecting(glass.current); }}
          onClick={(event) => { if (event.delta < 6) openOutside(address); }}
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
      <SmallScreen x={-1.2} turn={22} name="LinkedIn" big="1,200" small={'followers. Posts reach\n8 to 13k impressions'} address={profile.linkedin} />
      <SmallScreen x={1.2} turn={-22} name="Email" big="Say hello" small={'avanitiwari57\n@gmail.com'} address={'mailto:' + profile.email} />
    </>
  );
}
