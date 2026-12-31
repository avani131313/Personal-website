import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { AmbientLight, Group, Object3D, PointLight, SpotLight } from 'three';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { roomPower } from './roomPower';
import { backWall, cardPlace, corridor, deskForward } from './roomSettings';
import { entrance, entranceStep } from './entrance';
import { usePalette } from './palette';

RectAreaLightUniformsLib.init();

function WallLight({ x }: { x: number }) {
  const palette = usePalette();
  const light = useRef<SpotLight>(null!);
  const target = useMemo(() => { const point = new Object3D(); point.position.set(x, 1.2, -4); return point; }, [x]);
  useFrame(() => { light.current.intensity = roomPower.room * 125; });
  return (
    <>
      <primitive object={target} />
      <spotLight ref={light} position={[x, 4.3, -3.35]} target={target} color={palette.light} angle={0.8} penumbra={1} distance={10} decay={2} />
    </>
  );
}

export default function Lighting() {
  const palette = usePalette();
  const deskLight = useRef<SpotLight>(null!);
  const warmLights = useRef<Group>(null!);
  const ambient = useRef<AmbientLight>(null!);
  const corridorLights = useRef<Group>(null!);
  const deskTarget = useMemo(() => { const point = new Object3D(); point.position.set(0, 0.75, -0.4 + deskForward); return point; }, []);

  useFrame(() => {
    deskLight.current.intensity = roomPower.room * 29;
    warmLights.current.children.forEach((light, index) => { (light as PointLight).intensity = roomPower.room * (index === 0 ? 17 : 8); });
    /* These stay in the scene but off, because removing a light makes every material reload. */
    /* The corridor is darker than the room, so the key card stands out. */
    ambient.current.intensity = entranceStep() === 'done' ? 0.55 : 0.2 + 0.35 * entrance.enter;
    const corridorPower = entranceStep() === 'done' ? 0 : 1 - entrance.enter;
    corridorLights.current.children.forEach((light, index) => { (light as PointLight).intensity = corridorPower * [5, 4, 13][index]; });
  });

  return (
    <>
      <ambientLight ref={ambient} intensity={0.2} color={palette.light} />

      {/* A gentle light above the desk. It gives the objects their soft shadows. */}
      <primitive object={deskTarget} />
      <spotLight ref={deskLight} position={[-0.9, 3.3, -1.7 + deskForward]} target={deskTarget} color={palette.light} angle={0.62} penumbra={1} decay={2} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0005} shadow-normalBias={0.01} shadow-radius={6} />

      <group scale={backWall.size} position-y={backWall.lower}>
        <WallLight x={-1.05} />
        <WallLight x={1.05} />
      </group>

      {/* Warm light behind the screens. It also reaches the side walls, so the room does not end in black. */}
      <group ref={warmLights}>
        <pointLight position={[-3.9, 0.9, -4.4]} color={palette.accent} distance={6} />
        <pointLight position={[3.9, 0.9, -4.4]} color={palette.second} distance={6} />
      </group>

      <group ref={corridorLights}>
        <pointLight position={[-0.6, 1.9, corridor.doorZ + 1.5]} color={palette.accent} distance={8} />
        <pointLight position={[0.6, 1.9, corridor.doorZ + 1.5]} color={palette.second} distance={8} />
        <pointLight position={[0, 2.75, cardPlace.stand[2] + 0.75]} color={palette.light} distance={6} />
      </group>

      {/* A faint light from behind you, so dark objects keep their shape. */}
      <spotLight position={[-2.4, 2.5, 1.7]} target={deskTarget} color={palette.light} intensity={14} angle={0.7} penumbra={1} decay={2} />

      {/* Not a visible background: only what shiny surfaces reflect. */}
      <Environment resolution={256} frames={1} environmentIntensity={0.7}>
        <color attach="background" args={['#030508']} />
        <Lightformer form="rect" intensity={1.6} color={palette.accent} position={[-3, 2, -2]} scale={[2.2, 1.6, 1]} />
        <Lightformer form="rect" intensity={0.9} color={palette.light} position={[0, 2, -4]} scale={[4, 1.4, 1]} />
        <Lightformer form="rect" intensity={1.5} color={palette.second} position={[3, 2, -2]} scale={[2.2, 1.6, 1]} />
        <Lightformer form="rect" intensity={0.7} color="#ffffff" position={[0, 5, 1]} rotation-x={Math.PI / 2} scale={[4, 0.5, 1]} />
      </Environment>
    </>
  );
}
