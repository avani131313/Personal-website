import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { CanvasTexture, MeshBasicMaterial, SRGBColorSpace } from 'three';
import { colors, degrees, deskHeight } from './roomSettings';
import { roomPower } from './roomPower';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Small monitors with moving lines. They are decoration only and state no facts.
   In step 5 they become the LinkedIn reach monitor and the About me monitor. */
function AmbientScreen({ x, turn, color }: { x: number; turn: number; color: string }) {
  const material = useRef<MeshBasicMaterial>(null!);
  const lastDrawing = useRef(-1);
  const { pen, texture } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 384;
    canvas.height = 224;
    const picture = new CanvasTexture(canvas);
    picture.colorSpace = SRGBColorSpace;
    return { pen: canvas.getContext('2d')!, texture: picture };
  }, []);

  useFrame(({ clock }) => {
    material.current.color.setScalar(roomPower.room * 1.15);
    const time = reducedMotion ? 1 : Math.floor(clock.elapsedTime * 15) / 15;
    if (time === lastDrawing.current) return;
    lastDrawing.current = time;

    pen.fillStyle = '#060c13';
    pen.fillRect(0, 0, 384, 224);
    for (let row = 0; row < 3; row++) {
      pen.globalAlpha = 1 - row * 0.3;
      pen.strokeStyle = color;
      pen.lineWidth = 2.5;
      pen.beginPath();
      for (let across = 0; across <= 344; across += 4) {
        const wave = Math.sin(across * 0.045 + time * (1.4 + row * 0.5)) * 15 + Math.sin(across * 0.13 - time * 2.1 + row) * 8;
        pen.lineTo(20 + across, 52 + row * 60 + wave);
      }
      pen.stroke();
    }
    pen.globalAlpha = 1;
    texture.needsUpdate = true;
  });

  return (
    <group position={[x, deskHeight, -0.92]} rotation-y={degrees(turn)}>
      <group position-y={0.17} rotation-x={degrees(-12)}>
        <RoundedBox args={[0.48, 0.29, 0.022]} radius={0.01} castShadow>
          <meshStandardMaterial color="#14171c" metalness={0.85} roughness={0.35} />
        </RoundedBox>
        <mesh position-z={0.0125}>
          <planeGeometry args={[0.456, 0.266]} />
          <meshBasicMaterial ref={material} map={texture} />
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
      <AmbientScreen x={-1.2} turn={22} color={colors.cyan} />
      <AmbientScreen x={1.2} turn={-22} color={colors.amber} />
    </>
  );
}
