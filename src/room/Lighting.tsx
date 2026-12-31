import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { Group, Object3D, SpotLight } from 'three';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { roomPower } from './roomPower';
import { backWall, deskForward } from './roomSettings';

RectAreaLightUniformsLib.init();

function WallLight({ x }: { x: number }) {
  const light = useRef<SpotLight>(null!);
  const target = useMemo(() => { const point = new Object3D(); point.position.set(x, 1.2, -4); return point; }, [x]);
  useFrame(() => { light.current.intensity = roomPower.room * 75; });
  return (
    <>
      <primitive object={target} />
      <spotLight ref={light} position={[x, 4.3, -3.35]} target={target} color="#bcd2f2" angle={0.8} penumbra={1} distance={10} decay={2} />
    </>
  );
}

export default function Lighting() {
  const deskLight = useRef<SpotLight>(null!);
  const warmLights = useRef<Group>(null!);
  const deskTarget = useMemo(() => { const point = new Object3D(); point.position.set(0, 0.75, -0.4 + deskForward); return point; }, []);

  useFrame(() => {
    deskLight.current.intensity = roomPower.room * 12;
    warmLights.current.visible = roomPower.room > 0.02;
  });

  return (
    <>
      <ambientLight intensity={0.24} color="#8fb0d8" />

      {/* A gentle light above the desk. It gives the objects their soft shadows. */}
      <primitive object={deskTarget} />
      <spotLight ref={deskLight} position={[-0.9, 3.3, -1.7 + deskForward]} target={deskTarget} color="#cfe2ff" angle={0.62} penumbra={1} decay={2} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0005} shadow-normalBias={0.01} shadow-radius={6} />

      <group scale={backWall.size} position-y={backWall.lower}>
        <WallLight x={-1.05} />
        <WallLight x={1.05} />
      </group>

      {/* Warm light behind the screens. It also reaches the side walls, so the room does not end in black. */}
      <group ref={warmLights}>
        <pointLight position={[-3.9, 0.9, -4.4]} color="#ffa64d" intensity={9} distance={6} />
        <pointLight position={[3.9, 0.9, -4.4]} color="#ffa64d" intensity={9} distance={6} />
      </group>

      {/* A faint light from behind you, so dark objects keep their shape. */}
      <spotLight position={[-2.4, 2.5, 1.7]} target={deskTarget} color="#b9d4f5" intensity={7} angle={0.7} penumbra={1} decay={2} />

      {/* Not a visible background: only what shiny surfaces reflect. */}
      <Environment resolution={256} frames={1} environmentIntensity={0.5}>
        <color attach="background" args={['#030508']} />
        <Lightformer form="rect" intensity={1.6} color="#a9cdf0" position={[-3, 2, -2]} scale={[2.2, 1.6, 1]} />
        <Lightformer form="rect" intensity={0.9} color="#a7bdd2" position={[0, 2, -4]} scale={[4, 1.4, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#ffb469" position={[3, 2, -2]} scale={[2.2, 1.6, 1]} />
        <Lightformer form="rect" intensity={0.7} color="#ffffff" position={[0, 5, 1]} rotation-x={Math.PI / 2} scale={[4, 0.5, 1]} />
      </Environment>
    </>
  );
}
