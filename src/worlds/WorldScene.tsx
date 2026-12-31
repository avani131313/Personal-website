import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, MeshReflectorMaterial, PerformanceMonitor, useCursor } from '@react-three/drei';
import { CanvasTexture, MathUtils, Mesh, PCFSoftShadowMap, PerspectiveCamera, SRGBColorSpace, Texture, VideoTexture } from 'three';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { PlaceName, Project } from '../content/types';
import Effects from '../room/Effects';
import { DetectionFinder, startDetecting, stopDetecting } from '../room/Detection';
import Keyboard from '../room/Keyboard';
import { projectKeyboard } from '../room/keyboardKeys';
import { getClip } from '../room/liveClips';
import { roomPower } from '../room/roomPower';
import { marbleTexture } from '../room/textures';
import { Box } from './parts';
import Hospital from './places/Hospital';
import Auction from './places/Auction';
import Courtroom from './places/Courtroom';
import Garage from './places/Garage';
import Studio from './places/Studio';

RectAreaLightUniformsLib.init();
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* How each place is set up. "screenZ" is how far away the big screen hangs. */
const places: Record<PlaceName, { Place: () => React.ReactNode; screenZ: number; screenY: number; screenWidth: number; floor: string; isPlain?: boolean; shine: number; air: string }> = {
  hospital: { Place: Hospital, screenZ: -5.4, screenY: 2.08, screenWidth: 4.5, floor: '#8fa5a8', isPlain: true, shine: 2.2, air: '#8fa6ac' },
  auction: { Place: Auction, screenZ: -5, screenY: 2.35, screenWidth: 4.6, floor: '#7a4a2c', shine: 5, air: '#2a140d' },
  courtroom: { Place: Courtroom, screenZ: -5.4, screenY: 2.62, screenWidth: 4.4, floor: '#6b4025', shine: 5, air: '#22140c' },
  garage: { Place: Garage, screenZ: -4.6, screenY: 2.08, screenWidth: 3.9, floor: '#7d8083', shine: 14, air: '#0d1014' },
  studio: { Place: Studio, screenZ: -5.4, screenY: 2.3, screenWidth: 4.6, floor: '#5a626c', shine: 10, air: '#0b0e12' },
};
const consoleTop = 0.98;
const consoleZ = 0.95;

function Camera({ screenY }: { screenY: number }) {
  const arrived = useRef(0);
  useFrame(({ camera, pointer, size }, secondsPassed) => {
    const lens = camera as PerspectiveCamera;
    /* Narrow windows get a wider view, so the screen and keyboard always fit. */
    const wanted = MathUtils.radToDeg(2 * Math.atan(Math.max(0.364, 0.39 / (size.width / size.height))));
    if (Math.abs(lens.fov - wanted) > 0.01) { lens.fov = wanted; lens.updateProjectionMatrix(); }

    /* You step into the room, then only lean with the mouse. */
    arrived.current = reducedMotion ? 1 : MathUtils.damp(arrived.current, 1, 2.6, Math.min(secondsPassed, 0.05));
    const lean = reducedMotion ? 0 : 1;
    camera.position.x = MathUtils.damp(camera.position.x, pointer.x * 0.22 * lean, 2.2, secondsPassed);
    camera.position.y = MathUtils.damp(camera.position.y, 1.74 + pointer.y * 0.06 * lean, 2.2, secondsPassed);
    camera.position.z = 3.05 - (1 - arrived.current) * 3.4;
    /* On narrow windows the words sit on top, so everything else moves down a little. */
    const moveDown = size.width < 520 ? 0.95 : size.width < 901 ? 0.4 : 0;
    camera.lookAt(pointer.x * 0.1 * lean, Math.max(1.2, screenY - 1) + moveDown, -5);
  });
  return null;
}

/* The big screen in the room, playing the real app. Clicking it opens the full demo. */
function BigScreen({ project, y, z, screenWidth, onOpen }: { project: Project; y: number; z: number; screenWidth: number; onOpen?: () => void }) {
  const screenTall = screenWidth / 1.6;
  const glass = useRef<Mesh>(null!);
  const [isHovered, setIsHovered] = useState(false);
  useCursor(isHovered && Boolean(onOpen));

  const picture = useMemo<Texture>(() => {
    if (project.hasClip) {
      const video = new VideoTexture(getClip(project.slug));
      video.colorSpace = SRGBColorSpace;
      video.anisotropy = 8;
      return video;
    }
    const canvas = document.createElement('canvas');
    canvas.width = 1120;
    canvas.height = 700;
    const pen = canvas.getContext('2d')!;
    pen.fillStyle = '#070c12';
    pen.fillRect(0, 0, 1120, 700);
    pen.fillStyle = '#6fdcff';
    pen.font = '600 130px "Geist Variable", sans-serif';
    pen.textAlign = 'center';
    pen.fillText(project.name, 560, 390, 1000);
    const title = new CanvasTexture(canvas);
    title.colorSpace = SRGBColorSpace;
    return title;
  }, [project]);

  return (
    <group position={[0, y, z]}>
      <Box size={[screenWidth + 0.12, screenTall + 0.12, 0.09]} at={[0, -screenTall / 2 - 0.06, -0.05]} round={0.03}>
        <meshStandardMaterial color="#14171b" metalness={0.85} roughness={0.35} />
      </Box>
      <mesh
        ref={glass}
        position-z={0.004}
        onPointerOver={(event) => { event.stopPropagation(); setIsHovered(true); if (onOpen) startDetecting(glass.current, 'Full demo 0.99'); }}
        onPointerOut={() => { setIsHovered(false); stopDetecting(glass.current); }}
        onClick={(event) => { if (event.delta < 6) onOpen?.(); }}
      >
        <planeGeometry args={[screenWidth, screenTall]} />
        <meshBasicMaterial map={picture} toneMapped={false} fog={false} />
      </mesh>
      <rectAreaLight width={screenWidth} height={screenTall} position-z={0.06} rotation-y={Math.PI} color="#cfe6f5" intensity={1.5} />
    </group>
  );
}

export default function WorldScene({ project, onOpenDemo }: { project: Project; onOpenDemo?: () => void }) {
  const { Place, screenY, screenZ, screenWidth, floor, isPlain, shine, air } = places[project.place];
  const keys = useMemo(() => projectKeyboard(project), [project]);
  const marble = useMemo(() => { const texture = marbleTexture(); texture.repeat.set(4, 4); return texture; }, []);
  const [isLight, setIsLight] = useState(false);
  useEffect(() => { roomPower.room = 1; }, []);

  return (
    <Canvas shadows={{ type: PCFSoftShadowMap }} dpr={isLight ? 1 : [1, 1.5]} camera={{ position: [0, 1.66, -0.9], fov: 40, near: 0.05, far: 40 }} gl={{ antialias: isLight, powerPreference: 'high-performance' }}>
      <Suspense fallback={null}>
        <PerformanceMonitor ms={200} iterations={6} bounds={() => [40, 200]} onDecline={() => setIsLight(true)}>
          <color attach="background" args={[air]} />
          <fogExp2 attach="fog" args={[air, project.place === 'garage' ? 0.045 : 0.022]} />
          <Place />
          <mesh rotation-x={-Math.PI / 2} position={[0, 0, -4]}>
            <planeGeometry args={[18, 28]} />
            {isLight
              ? <meshStandardMaterial map={isPlain ? undefined : marble} color={floor} roughness={0.35} metalness={0.1} />
              : <MeshReflectorMaterial map={isPlain ? undefined : marble} color={floor} resolution={512} blur={[220, 80]} mixBlur={1} mixStrength={shine} mirror={0.45} roughness={0.6} metalness={0.15} depthScale={0.5} minDepthThreshold={0.4} maxDepthThreshold={1.3} />}
          </mesh>
          <BigScreen project={project} y={screenY} z={screenZ} screenWidth={screenWidth} onOpen={onOpenDemo} />

          {/* The console in front of you, with this project's own keyboard. */}
          <Box size={[2.3, 0.05, 0.78]} at={[0, consoleTop - 0.05, consoleZ]} round={0.02}><meshPhysicalMaterial color="#1b1f24" metalness={0.6} roughness={0.35} /></Box>
          <Box size={[1.7, consoleTop - 0.05, 0.3]} at={[0, 0, consoleZ - 0.06]} color="#15181c" metalness={0.5} roughness={0.5} round={0.03} />
          <Keyboard rows={keys} position={[0, consoleTop + 0.06, consoleZ]} size={0.84} tilt={18} />
          <pointLight position={[0, 2.1, 1.9]} color="#eaf2f8" intensity={1.5} distance={3} />

          <Environment resolution={128} frames={1} environmentIntensity={0.42}>
            <color attach="background" args={['#0a0d10']} />
            <Lightformer form="rect" intensity={1.6} color="#ffffff" position={[0, 4, -2]} rotation-x={Math.PI / 2} scale={[6, 2, 1]} />
            <Lightformer form="rect" intensity={1.1} color="#dbe9f3" position={[0, 2, -5]} scale={[4, 2.4, 1]} />
          </Environment>
          <Camera screenY={screenY} />
          <DetectionFinder isInWorld />
          <Effects isLight={isLight} />
        </PerformanceMonitor>
      </Suspense>
    </Canvas>
  );
}
