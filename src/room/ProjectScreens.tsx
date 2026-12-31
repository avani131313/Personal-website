import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useCursor, useTexture } from '@react-three/drei';
import { BoxGeometry, BufferGeometry, Mesh, MeshBasicMaterial, PlaneGeometry, RectAreaLight } from 'three';
import { goTo } from '../address';
import { degrees, projectScreens, screenHeightInRoom, screenSize } from './roomSettings';
import { roomPower } from './roomPower';
import { roomView } from './roomView';
import { rememberScreen, startDetecting, stopDetecting } from './Detection';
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

type ScreenProps = (typeof projectScreens)[number] & { index: number };

function ProjectScreen({ slug, name, image, x, z, turn, glow, index }: ScreenProps) {
  const picture = useTexture(image);
  const pictureMaterial = useRef<MeshBasicMaterial>(null!);
  const light = useRef<RectAreaLight>(null!);
  const { width, height } = screenSize;
  const [isHovered, setIsHovered] = useState(false);
  useCursor(isHovered);

  const glass = useMemo(() => bend(new PlaneGeometry(width, height, 32, 1)), [width, height]);
  const bezel = useMemo(() => bend(new BoxGeometry(width + 0.028, height + 0.04, 0.03, 32)), [width, height]);
  const chin = useMemo(() => bend(new BoxGeometry(width + 0.028, 0.035, 0.036, 32)), [width]);

  useFrame(() => {
    const power = roomPower.screens[index];
    pictureMaterial.current.color.setScalar(power * 1.25);
    light.current.intensity = power * 1.7;
  });

  return (
    <group position={[x, screenHeightInRoom, z]} rotation-y={degrees(turn)}>
      <mesh geometry={bezel} position-z={-0.018}>
        <meshStandardMaterial color="#6a5a4c" metalness={0.8} roughness={0.4} />
      </mesh>
      <mesh geometry={chin} position={[0, -height / 2 - 0.034, -0.016]}>
        <meshStandardMaterial color="#8a7462" metalness={0.8} roughness={0.38} />
      </mesh>
      <mesh
        geometry={glass}
        ref={rememberScreen(index)}
        onPointerOver={(event) => {
          event.stopPropagation();
          setIsHovered(true);
          startDetecting(event.eventObject as Mesh, name + ' 0.99');
        }}
        onPointerOut={(event) => {
          setIsHovered(false);
          stopDetecting(event.eventObject as Mesh);
        }}
        onClick={(event) => {
          const wasDragged = event.delta > 6;
          if (!wasDragged && roomView.flight === 0) goTo(slug);
        }}
      >
        <meshBasicMaterial ref={pictureMaterial} map={picture} fog={false} />
      </mesh>
      {/* A clear layer in front of the picture catches reflections like real glass. */}
      <mesh geometry={glass} position-z={0.003}>
        <meshPhysicalMaterial color="#000000" transparent opacity={0.1} roughness={0.12} clearcoat={1} depthWrite={false} />
      </mesh>
      <mesh position={[width / 2 - 0.09, -height / 2 - 0.034, 0.045]}>
        <boxGeometry args={[0.012, 0.004, 0.004]} />
        <meshBasicMaterial color="#8fb7ff" />
      </mesh>
      {/* The light this screen throws into the room. */}
      <rectAreaLight ref={light} width={width} height={height} color={glow} rotation-y={Math.PI} position-z={0.03} />
    </group>
  );
}

export default function ProjectScreens() {
  return projectScreens.map((screen, index) => <ProjectScreen key={screen.name} {...screen} index={index} />);
}
