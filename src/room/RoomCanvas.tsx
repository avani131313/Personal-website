import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { PCFSoftShadowMap } from 'three';
import ControlRoom from './ControlRoom';
import { cameraHome } from './roomSettings';

export default function RoomCanvas() {
  return (
    <Canvas
      shadows={{ type: PCFSoftShadowMap }}
      dpr={[1, 1.75]}
      camera={{ position: [cameraHome.x, cameraHome.y, cameraHome.z], fov: 46, near: 0.05, far: 40 }}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
    >
      <Suspense fallback={null}>
        <ControlRoom />
      </Suspense>
    </Canvas>
  );
}
