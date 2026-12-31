import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, MeshReflectorMaterial, PerformanceMonitor, useCursor } from '@react-three/drei';
import { AdditiveBlending, CanvasTexture, MathUtils, Mesh, MeshBasicMaterial, PCFSoftShadowMap, PerspectiveCamera, SRGBColorSpace } from 'three';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { PlaceName, Project } from '../content/types';
import { usePalette } from '../room/palette';
import { useRenderQuality } from '../room/renderQuality';
import { DetectionFinder, startDetecting, stopDetecting } from '../room/Detection';
import Keyboard from '../room/Keyboard';
import { projectKeyboard } from '../room/keyboardKeys';
import { useMediaMaterial } from '../room/ScreenMedia';
import { roomPower } from '../room/roomPower';
import { marbleTexture } from '../room/textures';
import { Box, softGlow } from './parts';
import Hospital from './places/Hospital';
import Auction from './places/Auction';
import Courtroom from './places/Courtroom';
import Garage from './places/Garage';
import Studio from './places/Studio';

RectAreaLightUniformsLib.init();
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* How each place is set up. "screenZ" is how far away the big screen hangs. The colours come from the chosen theme. */
const places: Record<PlaceName, { Place: () => React.ReactNode; screenZ: number; screenY: number; screenWidth: number; isPlain?: boolean; shine: number; fog: number }> = {
  hospital: { Place: Hospital, screenZ: -5.35, screenY: 2.08, screenWidth: 4.4, isPlain: true, shine: 6, fog: 0.018 },
  auction: { Place: Auction, screenZ: -5, screenY: 2.12, screenWidth: 4.2, shine: 7, fog: 0.018 },
  courtroom: { Place: Courtroom, screenZ: -5.4, screenY: 2.36, screenWidth: 3.75, shine: 7, fog: 0.016 },
  garage: { Place: Garage, screenZ: -4.6, screenY: 2.02, screenWidth: 3.9, shine: 14, fog: 0.045 },
  studio: { Place: Studio, screenZ: -5.4, screenY: 2.1, screenWidth: 4.3, shine: 10, fog: 0.02 },
};
const consoleTop = 0.98;
const consoleZ = 0.95;

function Camera() {
  const arrived = useRef(0);
  useFrame(({ camera, pointer, size }, secondsPassed) => {
    const lens = camera as PerspectiveCamera;
    /* Narrow windows get a wider view, so the screen and keyboard always fit. */
    const wanted = MathUtils.radToDeg(2 * Math.atan(Math.max(0.364, 0.39 / (size.width / size.height))));
    if (Math.abs(lens.fov - wanted) > 0.01) { lens.fov = wanted; lens.updateProjectionMatrix(); }

    /* You step into the room, then only lean with the mouse. */
    arrived.current = reducedMotion ? 1 : MathUtils.damp(arrived.current, 1, 2.3, Math.min(secondsPassed, 0.05));
    const lean = reducedMotion ? 0 : 1;
    camera.position.x = MathUtils.damp(camera.position.x, pointer.x * 0.22 * lean, 2.2, secondsPassed);
    camera.position.y = MathUtils.damp(camera.position.y, 1.74 + pointer.y * 0.06 * lean, 2.2, secondsPassed);
    /* You flew into this project's screen, so here you come out of the big screen and step back. */
    camera.position.z = 3.05 - (1 - arrived.current) * 4.6;
    /* On narrow windows the words sit on top, so everything else moves down a little. */
    const moveDown = size.width < 520 ? 0.95 : size.width < 901 ? 0.4 : 0;
    camera.lookAt(pointer.x * 0.1 * lean, 1.2 + moveDown, -5);
  });
  return null;
}

function WorldMedia({ slug }: { slug: string }) {
  const material = useRef<MeshBasicMaterial>(null!);
  useMediaMaterial(slug, material, () => 1);
  return <meshBasicMaterial ref={material} toneMapped={false} fog={false} />;
}

function WorldTitle({ name }: { name: string }) {
  const picture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1920; canvas.height = 1200;
    const pen = canvas.getContext('2d')!;
    pen.fillStyle = '#120c14'; pen.fillRect(0, 0, 1920, 1200);
    pen.fillStyle = '#fff4e9'; pen.font = '700 200px "Space Grotesk", sans-serif';
    pen.textAlign = 'center'; pen.fillText(name, 960, 660, 1700);
    const texture = new CanvasTexture(canvas); texture.colorSpace = SRGBColorSpace; texture.anisotropy = 16;
    return texture;
  }, [name]);
  useEffect(() => () => picture.dispose(), [picture]);
  return <meshBasicMaterial map={picture} toneMapped={false} fog={false} />;
}

/* The big screen in the room, playing the real app. Clicking it opens the full demo. */
function BigScreen({ project, y, z, screenWidth, onOpen }: { project: Project; y: number; z: number; screenWidth: number; onOpen?: () => void }) {
  const palette = usePalette();
  const glow = useMemo(softGlow, []);
  const screenTall = screenWidth / 1.6;
  const glass = useRef<Mesh>(null!);
  const [isHovered, setIsHovered] = useState(false);
  useCursor(isHovered && Boolean(onOpen));


  return (
    <group position={[0, y, z]}>
      {/* A soft light on the wall behind the screen, like in the main room */}
      <mesh position-z={-0.09}><planeGeometry args={[screenWidth * 1.7, screenTall * 1.8]} /><meshBasicMaterial map={glow} color={palette.accent} transparent opacity={0.6} depthWrite={false} blending={AdditiveBlending} toneMapped={false} fog={false} /></mesh>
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
        {project.hasClip ? <WorldMedia slug={project.slug} /> : <WorldTitle name={project.name} />}
      </mesh>
      <rectAreaLight width={screenWidth} height={screenTall} position-z={0.06} rotation-y={Math.PI} color={palette.light} intensity={1.7} />
    </group>
  );
}

export default function WorldScene({ project, onOpenDemo }: { project: Project; onOpenDemo?: () => void }) {
  const { Place, screenY, screenZ, screenWidth, isPlain, shine, fog } = places[project.place];
  const palette = usePalette();
  const keys = useMemo(() => projectKeyboard(project), [project]);
  const marble = useMemo(() => { const texture = marbleTexture(); texture.repeat.set(4, 4); return texture; }, []);
  const { dpr, isLight, onDecline } = useRenderQuality();
  useEffect(() => { roomPower.room = 1; }, []);

  return (
    <Canvas shadows={{ type: PCFSoftShadowMap }} dpr={dpr} camera={{ position: [0, 1.9, -1.5], fov: 40, near: 0.05, far: 40 }} gl={{ antialias: true, powerPreference: 'high-performance' }}>
      <Suspense fallback={null}>
        <PerformanceMonitor ms={200} iterations={6} bounds={() => [40, 200]} onDecline={onDecline}>
          <color attach="background" args={[palette.background]} />
          <fogExp2 attach="fog" args={[palette.background, fog]} />
          <Place />
          <mesh rotation-x={-Math.PI / 2} position={[0, 0, -4]}>
            <planeGeometry args={[18, 28]} />
            {isLight
              ? <meshStandardMaterial map={isPlain ? undefined : marble} color={palette.floor} roughness={0.35} metalness={0.1} />
              : <MeshReflectorMaterial map={isPlain ? undefined : marble} color={palette.floor} resolution={512} blur={[220, 80]} mixBlur={1} mixStrength={shine} mirror={0.45} roughness={0.6} metalness={0.15} depthScale={0.5} minDepthThreshold={0.4} maxDepthThreshold={1.3} />}
          </mesh>
          <BigScreen project={project} y={screenY} z={screenZ} screenWidth={screenWidth} onOpen={onOpenDemo} />

          {/* The console in front of you, with this project's own keyboard. */}
          <Box size={[2.3, 0.05, 0.78]} at={[0, consoleTop - 0.05, consoleZ]} round={0.02}><meshPhysicalMaterial color={palette.desk} metalness={0.35} roughness={0.35} /></Box>
          <Box size={[1.7, consoleTop - 0.05, 0.3]} at={[0, 0, consoleZ - 0.06]} color={palette.side} metalness={0.5} roughness={0.5} round={0.03} />
          <Camera />
          <Keyboard legendScope={project.slug} rows={keys} position={[0, consoleTop + 0.06, consoleZ]} size={0.84} tilt={18} />
          <pointLight position={[0, 2.1, 1.9]} color={palette.light} intensity={1.5} distance={3} />

          <Environment resolution={128} frames={1} environmentIntensity={0.42}>
            <color attach="background" args={['#0a0d10']} />
            <Lightformer form="rect" intensity={1.6} color={palette.light} position={[0, 4, -2]} rotation-x={Math.PI / 2} scale={[6, 2, 1]} />
            <Lightformer form="rect" intensity={1.1} color={palette.accent} position={[0, 2, -5]} scale={[4, 2.4, 1]} />
          </Environment>
          <DetectionFinder isInWorld />
        </PerformanceMonitor>
      </Suspense>
    </Canvas>
  );
}
