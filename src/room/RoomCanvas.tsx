import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { PCFSoftShadowMap } from 'three';
import ControlRoom from './ControlRoom';
import { cameraFieldOfView, cameraHome } from './roomSettings';

/* While a world is open the room is hidden, so it stops drawing. */
export default function RoomCanvas({ isHidden }: { isHidden: boolean }) {
  return (
    <Canvas
      frameloop={isHidden ? 'never' : 'always'}
      shadows={{ type: PCFSoftShadowMap }}
      dpr={[1, 1.75]}
      camera={{ position: [cameraHome.x, cameraHome.y, cameraHome.z], fov: cameraFieldOfView, near: 0.05, far: 40 }}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
    >
      <Suspense fallback={null}>
        <ControlRoom />
      </Suspense>
    </Canvas>
  );
}
