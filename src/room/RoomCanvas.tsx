import { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { PCFSoftShadowMap } from 'three';
import { WallItem } from '../content/walls';
import ControlRoom from './ControlRoom';
import { cameraFieldOfView, cameraHome } from './roomSettings';

/* While a world is open the room is hidden, so it stops drawing. */
export default function RoomCanvas({ wall, isHidden }: { wall: WallItem[]; isHidden: boolean }) {
  /* If the room runs below about 40 frames a second, it switches to a lighter version. */
  const [isLight, setIsLight] = useState(false);

  return (
    <Canvas
      frameloop={isHidden ? 'never' : 'always'}
      shadows={{ type: PCFSoftShadowMap }}
      dpr={isLight ? 1 : [1, 1.5]}
      camera={{ position: [cameraHome.x, cameraHome.y, cameraHome.z], fov: cameraFieldOfView, near: 0.05, far: 40 }}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
    >
      <Suspense fallback={null}>
        <PerformanceMonitor ms={200} iterations={6} bounds={() => [40, 200]} onDecline={() => setIsLight(true)}>
          <ControlRoom wall={wall} isLight={isLight} />
        </PerformanceMonitor>
      </Suspense>
    </Canvas>
  );
}
