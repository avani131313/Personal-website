import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useCursor } from '@react-three/drei';
import { BoxGeometry, BufferGeometry, CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, RectAreaLight, SRGBColorSpace } from 'three';
import { goTo } from '../address';
import { WallItem } from '../content/walls';
import { rememberScreen, startDetecting, stopDetecting } from './Detection';
import { roomPower } from './roomPower';
import { placeOnWall, screenHeight, screenHeightInRoom } from './roomSettings';
import { roomView } from './roomView';
import { drawScreen } from './screenDrawings';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const dotsPerMetre = 780;
const curve = 0.07;

/* Bends a flat shape so its left and right edges come towards you. */
function bend<Shape extends BufferGeometry>(shape: Shape) {
  const points = shape.attributes.position;
  for (let index = 0; index < points.count; index++) {
    const x = points.getX(index);
    points.setZ(index, points.getZ(index) + curve * x * x);
  }
  shape.computeVertexNormals();
  return shape;
}

const glowColors = ['#8fc7ea', '#ffbe85', '#a9cdf0', '#8fd6ea', '#ffc48a'];

function WallScreen({ item, index, count }: { item: WallItem; index: number; count: number }) {
  const pictureMaterial = useRef<MeshBasicMaterial>(null!);
  const light = useRef<RectAreaLight>(null!);
  const lastDrawing = useRef(-1);
  const [isHovered, setIsHovered] = useState(false);
  useCursor(isHovered);

  const keepShape = useMemo(() => rememberScreen(index), [index]);

  const { width, x, z, turn } = placeOnWall(index, count);
  const height = screenHeight;
  const glass = useMemo(() => bend(new PlaneGeometry(width, height, 24, 1)), [width, height]);
  const bezel = useMemo(() => bend(new BoxGeometry(width + 0.022, height + 0.022, 0.028, 24)), [width, height]);

  const { pen, picture } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * dotsPerMetre);
    canvas.height = Math.round(height * dotsPerMetre);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    return { pen: canvas.getContext('2d')!, picture: texture };
  }, [width, height]);
  useEffect(() => () => picture.dispose(), [picture]);

  useFrame(({ clock }) => {
    const power = roomPower.screens[index] ?? 0;
    pictureMaterial.current.color.setScalar(power * 1.12);
    light.current.intensity = power * 1.7;

    /* Redraw about 15 times a second. The screens take turns, so no frame is slow. */
    const time = clock.elapsedTime + index * 0.013;
    if (time - lastDrawing.current < 1 / 15) return;
    lastDrawing.current = time;
    drawScreen(pen, item, pen.canvas.width, pen.canvas.height, reducedMotion ? 4 : time);
    picture.needsUpdate = true;
  });

  return (
    <group position={[x, screenHeightInRoom, z]} rotation-y={turn}>
      <mesh geometry={bezel} position-z={-0.017}>
        <meshStandardMaterial color="#2b2f35" metalness={0.8} roughness={0.42} />
      </mesh>
      <mesh
        geometry={glass}
        ref={keepShape}
        onPointerOver={(event) => {
          event.stopPropagation();
          setIsHovered(true);
          startDetecting(event.eventObject as Mesh, item.name + ' 0.99');
        }}
        onPointerOut={(event) => {
          setIsHovered(false);
          stopDetecting(event.eventObject as Mesh);
        }}
        onClick={(event) => {
          const wasDragged = event.delta > 6;
          if (!wasDragged && roomView.flight === 0) goTo(item.slug);
        }}
      >
        <meshBasicMaterial ref={pictureMaterial} map={picture} fog={false} toneMapped={false} />
      </mesh>
      {/* The light this screen throws into the room. */}
      <rectAreaLight ref={light} width={width} height={height} color={glowColors[index % glowColors.length]} rotation-y={Math.PI} position-z={0.03} />
    </group>
  );
}

export default function WallScreens({ wall }: { wall: WallItem[] }) {
  return wall.map((item, index) => <WallScreen key={item.slug} item={item} index={index} count={wall.length} />);
}
