import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BoxGeometry, CanvasTexture, EdgesGeometry, ExtrudeGeometry, Group, Shape, SRGBColorSpace } from 'three';
import { speckleTexture } from '../../room/textures';
import { usePalette } from '../../room/palette';
import { Box, LightPanel, Strip } from '../parts';

/* Turns a side view into a car body with soft edges. */
function sideView(points: [number, number][], width: number, soft: number) {
  const outline = new Shape();
  outline.moveTo(...points[0]);
  points.slice(1).forEach((point) => outline.lineTo(...point));
  outline.closePath();
  const body = new ExtrudeGeometry(outline, { depth: width - soft * 2, bevelSize: soft, bevelThickness: soft, bevelSegments: 6 });
  body.translate(0, 0, -(width - soft * 2) / 2);
  body.rotateY(-Math.PI / 2);
  return body;
}

const label = (() => {
  const made = new Map<string, CanvasTexture>();
  return (text: string) => {
    if (!made.has(text)) {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 72;
      const pen = canvas.getContext('2d')!;
      pen.fillStyle = '#6fdcff';
      pen.fillRect(0, 0, 256, 72);
      pen.fillStyle = '#04222e';
      pen.font = '600 46px "DM Sans", sans-serif';
      pen.textAlign = 'center';
      pen.fillText(text, 128, 52);
      const texture = new CanvasTexture(canvas);
      texture.colorSpace = SRGBColorSpace;
      made.set(text, texture);
    }
    return made.get(text)!;
  };
})();

type CarProps = { x: number; z: number; color: string; faces: 'front' | 'rear'; isLit?: boolean };

/* "front" cars look at you, "rear" cars show their back. */
function Car({ x, z, color, faces, isLit = false }: CarProps) {
  const shapes = useMemo(() => ({
    body: sideView([[-2.05, 0.32], [-2.12, 0.62], [-1.95, 0.8], [-0.9, 0.92], [1.35, 0.95], [2.02, 0.88], [2.12, 0.55], [2.05, 0.3]], 1.72, 0.09),
    cabin: sideView([[-0.95, 0.92], [-0.22, 1.36], [0.85, 1.39], [1.62, 0.95]], 1.42, 0.07),
    box: new EdgesGeometry(new BoxGeometry(1.95, 1.62, 4.5)),
  }), []);

  return (
    <group position={[x, 0, z]} rotation-y={faces === 'front' ? 0 : Math.PI}>
      <group rotation-y={Math.PI}>
        <mesh geometry={shapes.body} castShadow receiveShadow><meshPhysicalMaterial color={color} metalness={0.55} roughness={0.32} clearcoat={1} clearcoatRoughness={0.12} /></mesh>
        <mesh geometry={shapes.cabin} castShadow><meshPhysicalMaterial color="#0b0e12" metalness={0.3} roughness={0.08} clearcoat={1} /></mesh>
      </group>
      {[-0.78, 0.78].map((wheelX) => [-1.28, 1.28].map((wheelZ) => (
        <group key={`${wheelX} ${wheelZ}`} position={[wheelX, 0.32, wheelZ]} rotation-z={Math.PI / 2}>
          <mesh castShadow><cylinderGeometry args={[0.32, 0.32, 0.22, 36]} /><meshStandardMaterial color="#0c0d0f" roughness={0.9} /></mesh>
          <mesh><cylinderGeometry args={[0.2, 0.2, 0.235, 24]} /><meshStandardMaterial color="#8d949b" metalness={0.9} roughness={0.3} /></mesh>
        </group>
      )))}
      {/* Headlights at the front, red lights at the back, a blank plate on both */}
      {[-0.62, 0.62].map((lampX) => (
        <group key={lampX}>
          <Box size={[0.36, 0.11, 0.05]} at={[lampX, 0.6, 2.2]} round={0.02}><meshBasicMaterial color={isLit ? [3.2, 3, 2.6] : [0.9, 0.95, 1]} /></Box>
          <Box size={[0.34, 0.1, 0.05]} at={[lampX, 0.68, -2.17]} round={0.02}><meshBasicMaterial color={[1.5, 0.05, 0.05]} /></Box>
        </group>
      ))}
      <Box size={[1.05, 0.13, 0.04]} at={[0, 0.36, 2.19]} color="#08090b" roughness={0.5} round={0.015} />
      <Box size={[0.52, 0.12, 0.03]} at={[0, 0.4, 2.215]} color="#e9ebe6" roughness={0.6} />
      <Box size={[0.52, 0.12, 0.03]} at={[0, 0.48, -2.215]} color="#e9ebe6" roughness={0.6} />
      {/* The detection box and its label */}
      <lineSegments geometry={shapes.box} position-y={0.8}><lineBasicMaterial color="#6fdcff" toneMapped={false} /></lineSegments>
      <sprite position={[-0.66, 1.76, faces === 'front' ? 2.2 : -2.2]} scale={[0.8, 0.225, 1]}><spriteMaterial map={label(faces)} toneMapped={false} /></sprite>
      {isLit && <pointLight position={[0, 0.7, 3.1]} color="#fff4dd" intensity={5} distance={7} />}
    </group>
  );
}

/* One car drives slowly towards you, again and again. */
function MovingCar() {
  const car = useRef<Group>(null!);
  const calm = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  useFrame(({ clock }) => {
    const trip = calm ? 0.62 : (clock.elapsedTime / 13) % 1;
    car.current.position.z = -14 + trip * 8.2;
    car.current.position.x = 0;
    car.current.visible = trip < 0.98;
  });
  return <group ref={car}><Car x={0} z={0} color="#46586a" faces="front" isLit /></group>;
}

export default function Garage() {
  const palette = usePalette();
  const concrete = useMemo(() => { const texture = speckleTexture(60, 9); texture.repeat.set(3, 2); return texture; }, []);
  const wall = <meshStandardMaterial color={palette.wall} roughness={0.95} bumpMap={concrete} bumpScale={1.4} />;
  return (
    <group>
      <Box size={[16, 3.7, 0.2]} at={[0, 0, -17]}>{wall}</Box>
      {[-1, 1].map((side) => (
        <group key={side}>
          <Box size={[0.2, 3.7, 24]} at={[side * 7.4, 0, -6]}>{wall}</Box>
          {[-13, -8.6, -4.2, 0.2].map((z) => (
            <group key={z}>
              <Box size={[0.5, 3.7, 0.5]} at={[side * 2.55, 0, z]}>{wall}</Box>
              <Box size={[0.52, 0.5, 0.52]} at={[side * 2.55, 0.35, z]} color={palette.key} roughness={0.6} />
              <Box size={[0.535, 0.16, 0.535]} at={[side * 2.55, 0.52, z]} color="#15171a" roughness={0.7} />
            </group>
          ))}
          {[-15, -10.8, -6.4, -2].map((z) => <LightPanel key={z} size={[0.16, 1.7]} at={[side * 3.9, 3.55, z]} color={side < 0 ? palette.accent : palette.second} power={1.9} />)}
          {[-11, -6.4, -1.8].map((z) => <pointLight key={z} position={[side * 3.9, 3.2, z]} color={side < 0 ? palette.accent : palette.second} intensity={22} distance={9} />)}
          {/* Painted lines between the bays */}
          {[-12.6, -9.9, -7.2, -4.5, -1.8].map((z) => <Box key={z} size={[3.6, 0.004, 0.09]} at={[side * 5.2, 0.004, z]} color="#d9dcda" roughness={0.8} />)}
        </group>
      ))}
      <Box size={[16, 0.2, 24]} at={[0, 3.7, -6]} color={palette.side} roughness={1} />
      {/* Guide lights along the lane */}
      {[-1, 1].map((side) => <Strip key={side} size={[0.05, 0.012, 22]} at={[side * 1.95, 0.008, -6]} color={palette.trim} />)}
      {[-14, -9.4, -4.8, -0.2].map((z) => <Box key={z} size={[15, 0.34, 0.45]} at={[0, 3.36, z]}>{wall}</Box>)}
      <Car x={-4.6} z={-3.4} color="#7d1f22" faces="front" />
      <Car x={-4.7} z={-8.8} color="#c9ced2" faces="rear" />
      <Car x={4.6} z={-3.2} color="#c4c9cf" faces="rear" />
      <Car x={4.7} z={-8.6} color="#274a6b" faces="front" />
      <MovingCar />
      <hemisphereLight args={[palette.light, palette.side, 0.7]} />
    </group>
  );
}
