import { useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import { CatmullRomCurve3, ExtrudeGeometry, LatheGeometry, Shape, SphereGeometry, Vector2, Vector3 } from 'three';
import Keyboard from './Keyboard';
import { homeKeyboard } from './keyboardKeys';
import { speckleTexture, woodTexture } from './textures';
import { usePalette } from './palette';
import { degrees, deskHeight } from './roomSettings';

function Mug() {
  const palette = usePalette();
  const cup = useMemo(() => {
    const outline: [number, number][] = [[0, 0], [0.098, 0], [0.108, 0.008], [0.113, 0.03], [0.116, 0.265], [0.114, 0.271], [0.109, 0.271], [0.107, 0.262], [0.103, 0.03], [0, 0.026]];
    return new LatheGeometry(outline.map(([radius, height]) => new Vector2(radius, height)), 72);
  }, []);
  const handle = useMemo(() => new CatmullRomCurve3([[-0.11, 0.21, 0], [-0.17, 0.215, 0], [-0.195, 0.15, 0], [-0.17, 0.075, 0], [-0.11, 0.07, 0]].map(([x, y, z]) => new Vector3(x, y, z))), []);
  return (
    <group position={[-1.52, deskHeight, -0.5]}>
      <mesh geometry={cup} castShadow receiveShadow>
        <meshPhysicalMaterial color={palette.key} roughness={0.38} clearcoat={0.7} clearcoatRoughness={0.2} side={2} />
      </mesh>
      <mesh castShadow>
        <tubeGeometry args={[handle, 40, 0.014, 16]} />
        <meshPhysicalMaterial color={palette.key} roughness={0.38} clearcoat={0.7} />
      </mesh>
      <mesh position-y={0.238} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.105, 48]} />
        <meshStandardMaterial color="#1c0e07" roughness={0.35} />
      </mesh>
    </group>
  );
}

function NotebookAndPen() {
  const palette = usePalette();
  return (
    <group position={[-1.2, deskHeight + 0.016, -0.02]} rotation-y={degrees(24)}>
      <RoundedBox args={[0.5, 0.012, 0.66]} radius={0.005} position-y={0.007} castShadow receiveShadow>
        <meshStandardMaterial color={palette.side} roughness={0.75} />
      </RoundedBox>
      <mesh position={[0.004, 0.034, 0]} castShadow>
        <boxGeometry args={[0.478, 0.042, 0.638]} />
        <meshStandardMaterial color="#b9ad98" roughness={0.95} />
      </mesh>
      <RoundedBox args={[0.5, 0.012, 0.66]} radius={0.005} position-y={0.061} castShadow receiveShadow>
        <meshStandardMaterial color={palette.side} roughness={0.62} />
      </RoundedBox>
      <group position={[0.02, 0.082, -0.1]} rotation={[0, degrees(28), Math.PI / 2]}>
        <mesh castShadow><cylinderGeometry args={[0.0135, 0.0135, 0.36, 28]} /><meshStandardMaterial color="#111317" metalness={0.8} roughness={0.25} /></mesh>
        <mesh position-y={0.03}><cylinderGeometry args={[0.0145, 0.0145, 0.02, 28]} /><meshStandardMaterial color="#c9ced6" metalness={1} roughness={0.2} /></mesh>
        <mesh position-y={-0.2}><cylinderGeometry args={[0.0125, 0.003, 0.045, 28]} /><meshStandardMaterial color="#c9ced6" metalness={1} roughness={0.2} /></mesh>
      </group>
    </group>
  );
}

function Mouse() {
  const body = useMemo(() => {
    const shape = new SphereGeometry(1, 64, 40, 0, Math.PI * 2, 0, Math.PI / 2);
    const points = shape.attributes.position;
    for (let index = 0; index < points.count; index++) {
      const z = points.getZ(index);
      const hump = 1 - 0.3 * Math.max(0, -z) - 0.12 * Math.max(0, z);
      const waist = 1 - 0.13 * Math.cos(z * 2.6);
      points.setXYZ(index, points.getX(index) * 0.105 * waist, points.getY(index) * 0.098 * hump, z * 0.18);
    }
    shape.computeVertexNormals();
    return shape;
  }, []);
  return (
    <group position={[1.13, deskHeight + 0.018, -0.24]} rotation-y={degrees(14)}>
      <mesh geometry={body} position-y={0.012} castShadow>
        <meshPhysicalMaterial color="#1b1d21" roughness={0.42} clearcoat={0.25} />
      </mesh>
      <mesh geometry={body} scale={[1.03, 0.12, 1.02]} position-y={0.004}>
        <meshStandardMaterial color="#1a0f16" />
      </mesh>
      <mesh position={[0, 0.076, -0.1]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.014, 0.014, 0.014, 32]} />
        <meshStandardMaterial color="#0a0a0c" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.074, -0.112]} rotation-x={degrees(-24)}>
        <boxGeometry args={[0.003, 0.004, 0.13]} />
        <meshBasicMaterial color="#050506" />
      </mesh>
    </group>
  );
}

export default function Desk() {
  const palette = usePalette();
  const wood = useMemo(() => { const texture = woodTexture(true); texture.repeat.set(0.28, 0.5); return texture; }, []);
  const felt = useMemo(() => { const texture = speckleTexture(10, 21); texture.repeat.set(5, 5); return texture; }, []);

  /* The far edge of the desk curves away from you. */
  const deskTop = useMemo(() => {
    const outline = new Shape();
    outline.moveTo(-3.2, 0.9);
    outline.lineTo(-3.2, -0.95);
    outline.quadraticCurveTo(0, -1.55, 3.2, -0.95);
    outline.lineTo(3.2, 0.9);
    outline.closePath();
    return new ExtrudeGeometry(outline, { depth: 0.05, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 4, curveSegments: 64 });
  }, []);

  const padTop = useMemo(() => {
    const outline = new Shape();
    const halfWidth = 1.42, halfDepth = 0.5, corner = 0.05;
    outline.moveTo(-halfWidth + corner, -halfDepth);
    outline.lineTo(halfWidth - corner, -halfDepth);
    outline.quadraticCurveTo(halfWidth, -halfDepth, halfWidth, -halfDepth + corner);
    outline.lineTo(halfWidth, halfDepth);
    outline.lineTo(-halfWidth, halfDepth);
    outline.lineTo(-halfWidth, -halfDepth + corner);
    outline.quadraticCurveTo(-halfWidth, -halfDepth, -halfWidth + corner, -halfDepth);
    return new ExtrudeGeometry(outline, { depth: 0.006, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 });
  }, []);

  return (
    <group>
      <mesh geometry={deskTop} rotation-x={Math.PI / 2} position-y={deskHeight - 0.012} castShadow receiveShadow>
        <meshStandardMaterial map={wood} color={palette.desk} roughness={0.42} metalness={0.12} bumpMap={wood} bumpScale={0.5} />
      </mesh>
      {/* The front of the desk, which you see when you walk in */}
      <RoundedBox args={[4.7, deskHeight - 0.09, 0.05]} radius={0.012} position={[0, (deskHeight - 0.09) / 2, 0.12]}><meshStandardMaterial map={wood} color={palette.side} roughness={0.5} /></RoundedBox>
      <mesh position={[0, deskHeight - 0.1, 0.155]}><boxGeometry args={[4.6, 0.012, 0.012]} /><meshBasicMaterial color={palette.accent} toneMapped={false} /></mesh>
      <mesh geometry={padTop} rotation-x={Math.PI / 2} position={[0, deskHeight + 0.014, -0.18]} receiveShadow>
        <meshStandardMaterial color={palette.cap} roughness={0.88} bumpMap={felt} bumpScale={0.16} />
      </mesh>
      <Keyboard legendScope="home" rows={homeKeyboard} position={[0, deskHeight + 0.092, -0.27]} />
      <Mug />
      <NotebookAndPen />
      <Mouse />
    </group>
  );
}
