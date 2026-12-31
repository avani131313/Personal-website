import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { RoundedBox, useCursor } from '@react-three/drei';
import { AdditiveBlending, CanvasTexture, Color, Group, MathUtils, Mesh, MeshBasicMaterial, RepeatWrapping, Shape, ShapeGeometry, SRGBColorSpace } from 'three';
import { profile } from '../content/profile';
import { startDetecting, stopDetecting } from './Detection';
import { entrance, useEntrance } from './entrance';
import { tapCard } from './entranceMoves';
import { usePalette } from './palette';
import { cardPlace, corridor } from './roomSettings';
import { brushedMetalTexture, hazeTexture } from './textures';

const lockHeight = 1.42;
const { doorZ, endZ, halfWidth, height, doorHalfWidth, doorHeight } = corridor;
const length = endZ - doorZ;
const middleZ = (endZ + doorZ) / 2;

/* The walls repeat every two metres: a dark rib, then a lit panel. */
const ribs = Array.from({ length: 6 }, (_, index) => doorZ + 0.6 + index * 2);
const bays = ribs.map((z) => z + 1);
const ceilingLights = [1.4, 6.6, 9.4, 12.2].map((distance) => doorZ + distance);

function draw(width: number, height: number, paint: (pen: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext('2d')!);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 16;
  return texture;
}

/* A soft round patch of light. */
const glowPicture = () => draw(256, 256, (pen) => {
  const glow = pen.createRadialGradient(128, 128, 0, 128, 128, 128);
  glow.addColorStop(0, 'rgba(255,255,255,1)');
  glow.addColorStop(0.45, 'rgba(255,255,255,0.32)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  pen.fillStyle = glow;
  pen.fillRect(0, 0, 256, 256);
});

/* Large floor tiles with thin dark joints. */
const tilePicture = () => draw(512, 512, (pen) => {
  pen.fillStyle = '#ffffff';
  pen.fillRect(0, 0, 512, 512);
  pen.fillStyle = '#2a2a2a';
  pen.fillRect(0, 0, 512, 5);
  pen.fillRect(0, 0, 5, 512);
});

function cardPicture(ink: string) {
  return draw(1400, 880, (pen) => {
    pen.fillStyle = ink;
    pen.font = '700 150px "Space Grotesk", sans-serif';
    pen.fillText('AT', 92, 205);
    /* The chip */
    pen.lineWidth = 7;
    pen.strokeStyle = ink;
    pen.beginPath();
    pen.roundRect(1100, 92, 200, 150, 22);
    pen.moveTo(1100, 167); pen.lineTo(1300, 167);
    pen.moveTo(1167, 92); pen.lineTo(1167, 242);
    pen.moveTo(1233, 92); pen.lineTo(1233, 242);
    pen.stroke();
    pen.font = '700 124px "Space Grotesk", sans-serif';
    pen.fillText(profile.name, 88, 610);
    pen.font = '400 50px "DM Sans", sans-serif';
    pen.fillText(profile.line, 94, 696);
    pen.font = '400 38px "DM Mono", monospace';
    pen.fillText('CONTROL ROOM ACCESS', 94, 800);
  });
}

function Glow({ picture, at, turn, size, color, strength }: { picture: CanvasTexture; at: [number, number, number]; turn: [number, number, number]; size: [number, number]; color: string; strength: number }) {
  return (
    <mesh position={at} rotation={turn}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={picture} color={color} transparent opacity={strength} depthWrite={false} blending={AdditiveBlending} toneMapped={false} fog={false} />
    </mesh>
  );
}

/* Everything that shines. It is drawn twice: once upside down below the floor, as its reflection. */
function Lights() {
  const palette = usePalette();
  const strip = <meshBasicMaterial color={palette.trim} toneMapped={false} />;
  return (
    <>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * (halfWidth - 0.03), height - 0.14, middleZ]}><boxGeometry args={[0.03, 0.05, length]} />{strip}</mesh>
          <mesh position={[side * (halfWidth - 0.03), 0.07, middleZ]}><boxGeometry args={[0.03, 0.03, length]} />
            <meshBasicMaterial color={side < 0 ? palette.accent : palette.second} toneMapped={false} />
          </mesh>
          <mesh position={[side * (doorHalfWidth + 0.04), doorHeight / 2, doorZ + 0.1]}><boxGeometry args={[0.07, doorHeight + 0.14, 0.05]} />{strip}</mesh>
        </group>
      ))}
      <mesh position={[0, doorHeight + 0.04, doorZ + 0.1]}><boxGeometry args={[doorHalfWidth * 2 + 0.15, 0.07, 0.05]} />{strip}</mesh>
      {ceilingLights.map((z) => (
        <mesh key={z} position={[0, height - 0.03, z]}><boxGeometry args={[0.16, 0.02, 1.5]} />{strip}</mesh>
      ))}
    </>
  );
}

/* Two heavy steel doors with a round lock where they meet. The lock turns when the card is accepted,
   then splits in two as the doors slide apart. */
function Doors({ metal }: { metal: CanvasTexture }) {
  const palette = usePalette();
  const doors = useRef<(Group | null)[]>([]);
  const locks = useRef<(Group | null)[]>([]);
  const width = doorHalfWidth;
  useFrame(() => {
    const turned = MathUtils.smoothstep(entrance.card, 0.75, 1) * Math.PI;
    [-1, 1].forEach((side, index) => {
      doors.current[index]!.position.x = (side * width) / 2 + side * entrance.doors * (width - 0.02);
      locks.current[index]!.rotation.z = turned;
    });
  });
  const steel = <meshStandardMaterial color={palette.wall} metalness={0.88} roughness={0.38} roughnessMap={metal} bumpMap={metal} bumpScale={0.2} />;
  const dark = <meshStandardMaterial color={palette.side} metalness={0.8} roughness={0.42} />;
  return [-1, 1].map((side, index) => (
    <group key={side} ref={(group) => { doors.current[index] = group; }} position={[(side * width) / 2, 0, doorZ - 0.02]}>
      <mesh position-y={doorHeight / 2}><boxGeometry args={[width - 0.008, doorHeight, 0.1]} />{dark}</mesh>
      {/* Three thick plates with gaps between them */}
      {[0.42, 1.21, 2].map((y) => (
        <RoundedBox key={y} args={[width - 0.14, 0.7, 0.07]} radius={0.02} position={[side * 0.02, y, 0.06]}>{steel}</RoundedBox>
      ))}
      {[0.815, 1.605].map((y) => (
        <mesh key={y} position={[side * 0.02, y, 0.062]}><boxGeometry args={[width - 0.2, 0.014, 0.014]} /><meshBasicMaterial color={side < 0 ? palette.accent : palette.second} toneMapped={false} /></mesh>
      ))}
      {/* Bolts */}
      {[0.17, 0.67, 1.75, 2.25].map((y) => (
        <mesh key={y} position={[side * (width / 2 - 0.16), y, 0.1]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.026, 0.026, 0.02, 20]} /><meshStandardMaterial color={palette.trim} metalness={1} roughness={0.3} /></mesh>
      ))}
      {/* This door's half of the lock */}
      <group position={[(-side * width) / 2, lockHeight, 0.11]}>
        <group ref={(group) => { locks.current[index] = group; }}>
          <group rotation-z={side < 0 ? Math.PI / 2 : -Math.PI / 2}>
            <mesh><torusGeometry args={[0.66, 0.055, 18, 60, Math.PI]} />{steel}</mesh>
            <mesh position-z={0.03}><torusGeometry args={[0.56, 0.014, 10, 60, Math.PI]} /><meshBasicMaterial color={palette.trim} toneMapped={false} /></mesh>
            {[0.2, 0.5, 0.8].map((along) => (
              <mesh key={along} position={[Math.cos(along * Math.PI) * 0.66, Math.sin(along * Math.PI) * 0.66, 0.045]} rotation-z={along * Math.PI}><boxGeometry args={[0.17, 0.085, 0.05]} />{dark}</mesh>
            ))}
          </group>
        </group>
      </group>
    </group>
  ));
}

/* Arrows of light in the floor that lead to the key card. */
function FloorArrows() {
  const palette = usePalette();
  const step = useEntrance();
  const arrows = useRef<(MeshBasicMaterial | null)[]>([]);
  const shape = useMemo(() => {
    const outline = new Shape();
    [[-0.2, -0.05], [0, 0.12], [0.2, -0.05], [0.2, -0.12], [0, 0.05], [-0.2, -0.12]].forEach(([x, y], index) => (index === 0 ? outline.moveTo(x, y) : outline.lineTo(x, y)));
    return new ShapeGeometry(outline);
  }, []);
  useFrame(({ clock }) => {
    arrows.current.forEach((material, index) => {
      const wave = Math.max(0, Math.sin(clock.elapsedTime * 2.6 + index * 0.75));
      if (material) material.opacity = step === 'walking' ? 0.16 + wave * 0.7 : 0.12;
    });
  });
  return Array.from({ length: 7 }, (_, index) => (
    <mesh key={index} geometry={shape} rotation-x={-Math.PI / 2} position={[0, 0.012, cardPlace.stand[2] + 1.9 + index * 0.95]}>
      <meshBasicMaterial ref={(material) => { arrows.current[index] = material; }} color={palette.trim} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  ));
}

/* The card reader beside the door. Its light changes when the card arrives. */
function Reader() {
  const palette = usePalette();
  const light = useRef<MeshBasicMaterial>(null!);
  const waiting = useMemo(() => new Color(palette.accent), [palette]);
  const accepted = useMemo(() => new Color('#8dffb0'), []);
  useFrame(() => { light.current.color.copy(entrance.card > 0.97 ? accepted : waiting); });
  return (
    <group position={[cardPlace.reader[0], cardPlace.reader[1], doorZ + 0.12]}>
      <RoundedBox args={[0.24, 0.4, 0.05]} radius={0.02}><meshStandardMaterial color="#121014" metalness={0.6} roughness={0.35} /></RoundedBox>
      <mesh position={[0, 0.12, 0.028]}><boxGeometry args={[0.15, 0.02, 0.006]} /><meshBasicMaterial ref={light} toneMapped={false} /></mesh>
      <mesh position={[0, -0.07, 0.028]}><boxGeometry args={[0.14, 0.09, 0.004]} /><meshBasicMaterial color={palette.accent} transparent opacity={0.28} toneMapped={false} /></mesh>
    </group>
  );
}

function KeyCard() {
  const palette = usePalette();
  const step = useEntrance();
  const card = useRef<Group>(null!);
  const face = useRef<Mesh>(null!);
  const [isHovered, setIsHovered] = useState(false);
  const picture = useMemo(() => cardPicture(palette.keyInk), [palette]);
  useEffect(() => () => picture.dispose(), [picture]);
  const canClick = step === 'card';
  useCursor(isHovered && canClick);
  useEffect(() => { if (!canClick && face.current) stopDetecting(face.current); }, [canClick]);

  useFrame(({ clock, pointer }) => {
    const { stand, reader } = cardPlace;
    const go = entrance.card;
    const rest = 1 - go;
    /* It floats above the stand, then travels to the reader and gets smaller as it goes. */
    card.current.position.set(
      MathUtils.lerp(stand[0], reader[0], go),
      MathUtils.lerp(stand[1] + Math.sin(clock.elapsedTime * 1.3) * 0.014 * rest, reader[1], go) + Math.sin(go * Math.PI) * 0.22,
      MathUtils.lerp(stand[2], doorZ + 0.17, go),
    );
    card.current.rotation.set(-0.1 * rest, (pointer.x * 0.22 + Math.sin(clock.elapsedTime * 0.7) * 0.05) * rest + Math.sin(go * Math.PI) * 0.7, 0);
    card.current.scale.setScalar(MathUtils.lerp(1.3, 0.3, MathUtils.smoothstep(go, 0.35, 1)));
    card.current.visible = entrance.doors < 0.5;
  });

  return (
    <group ref={card}>
      <RoundedBox args={[0.7, 0.44, 0.014]} radius={0.0068} smoothness={3}>
        <meshStandardMaterial color={palette.key} metalness={0.55} roughness={0.32} emissive={palette.key} emissiveIntensity={0.34} />
      </RoundedBox>
      <mesh
        ref={face}
        position-z={0.0085}
        onPointerOver={(event) => { event.stopPropagation(); setIsHovered(true); if (canClick) startDetecting(face.current, 'Key card'); }}
        onPointerOut={() => { setIsHovered(false); stopDetecting(face.current); }}
        onClick={(event) => { if (event.delta < 6) tapCard(); }}
      >
        <planeGeometry args={[0.7, 0.44]} />
        <meshBasicMaterial map={picture} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Stand({ glow }: { glow: CanvasTexture }) {
  const palette = usePalette();
  const [x, y, z] = cardPlace.stand;
  const top = y - 0.44;
  return (
    <group position={[x, 0, z]}>
      <RoundedBox args={[0.42, top, 0.34]} radius={0.02} position-y={top / 2}><meshStandardMaterial color={palette.cap} metalness={0.6} roughness={0.38} /></RoundedBox>
      <RoundedBox args={[1.06, 0.05, 0.5]} radius={0.018} position-y={top}><meshStandardMaterial color={palette.side} metalness={0.8} roughness={0.28} /></RoundedBox>
      <mesh position={[0, top + 0.03, 0]}><boxGeometry args={[0.8, 0.012, 0.03]} /><meshBasicMaterial color={palette.trim} toneMapped={false} /></mesh>
      <Glow picture={glow} at={[0, top + 0.2, -0.03]} turn={[0, 0, 0]} size={[2.3, 1.5]} color={palette.light} strength={0.42} />
    </group>
  );
}

export default function Corridor() {
  const palette = usePalette();
  const compile = useThree(({ gl, scene, camera }) => () => { void gl.compileAsync(scene, camera); });
  const pictures = useMemo(() => {
    const tiles = tilePicture();
    tiles.wrapS = tiles.wrapT = RepeatWrapping;
    tiles.repeat.set(4, 18);
    const metal = brushedMetalTexture();
    metal.repeat.set(1, 2);
    return { glow: glowPicture(), haze: hazeTexture(), metal, tiles };
  }, []);
  useEffect(() => () => Object.values(pictures).forEach((picture) => picture.dispose()), [pictures]);
  /* Prepare the room behind the doors now, so nothing stutters when they open. */
  useEffect(() => { compile(); }, []);

  const sideOfDoor = halfWidth - doorHalfWidth;

  return (
    <group>
      {/* Floor: slightly see-through, with the lights mirrored below it, so it looks polished. */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.004, middleZ - 0.6]}>
        <planeGeometry args={[halfWidth * 2 + 6, length + 1.2]} />
        <meshStandardMaterial map={pictures.tiles} color={palette.floor} transparent opacity={0.74} metalness={0.7} roughness={0.3} />
      </mesh>
      <group scale-y={-1}><Lights /></group>
      <Lights />

      {/* Ceiling, walls and ribs */}
      <mesh rotation-x={Math.PI / 2} position={[0, height, middleZ]}>
        <planeGeometry args={[halfWidth * 2, length]} />
        <meshStandardMaterial color={palette.background} metalness={0.4} roughness={0.6} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh rotation-y={-side * Math.PI / 2} position={[side * halfWidth, height / 2, middleZ]}>
            <planeGeometry args={[length, height]} />
            <meshStandardMaterial color={palette.side} metalness={0.5} roughness={0.5} />
          </mesh>
          {bays.map((z, index) => (
            <group key={z}>
              {/* Steel panels: every second one has a tall opening with light inside */}
              {index % 2 === 0 ? (
                <RoundedBox args={[0.05, height - 0.62, 1.4]} radius={0.015} position={[side * (halfWidth - 0.02), height / 2, z]}>
                  <meshStandardMaterial color={palette.wall} metalness={0.82} roughness={0.62} roughnessMap={pictures.metal} bumpMap={pictures.metal} bumpScale={0.15} />
                </RoundedBox>
              ) : (
                <>
                  {[-0.46, 0.46].map((across) => (
                    <RoundedBox key={across} args={[0.05, height - 0.62, 0.5]} radius={0.015} position={[side * (halfWidth - 0.02), height / 2, z + across]}>
                      <meshStandardMaterial color={palette.wall} metalness={0.82} roughness={0.62} roughnessMap={pictures.metal} bumpMap={pictures.metal} bumpScale={0.15} />
                    </RoundedBox>
                  ))}
                  <mesh position={[side * (halfWidth - 0.012), height / 2, z]}><boxGeometry args={[0.012, height - 0.72, 0.05]} /><meshBasicMaterial color={side < 0 ? palette.accent : palette.second} toneMapped={false} /></mesh>
                  <Glow picture={pictures.glow} at={[side * (halfWidth - 0.05), height * 0.5, z]} turn={[0, -side * Math.PI / 2, 0]} size={[2.2, 3.2]} color={side < 0 ? palette.accent : palette.second} strength={0.42} />
                  <Glow picture={pictures.glow} at={[side * (halfWidth - 0.5), 0.013, z]} turn={[-Math.PI / 2, 0, 0]} size={[1.6, 1.8]} color={side < 0 ? palette.accent : palette.second} strength={0.26} />
                </>
              )}
            </group>
          ))}
          {/* Two pipes run along the top of each wall */}
          {[0.12, 0.25].map((down) => (
            <mesh key={down} position={[side * (halfWidth - 0.16), height - 0.1 - down, middleZ]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.045, 0.045, length, 14]} /><meshStandardMaterial color={palette.cap} metalness={0.85} roughness={0.35} /></mesh>
          ))}
          {ribs.map((z) => (
            <mesh key={z} position={[side * (halfWidth - 0.07), height / 2, z]}><boxGeometry args={[0.15, height, 0.13]} /><meshStandardMaterial color={palette.cap} metalness={0.5} roughness={0.45} /></mesh>
          ))}
          {/* The end wall on each side of the door */}
          <mesh position={[side * (doorHalfWidth + sideOfDoor / 2 + 0.03), height / 2, doorZ + 0.04]}>
            <boxGeometry args={[sideOfDoor + 0.06, height, 0.06]} />
            <meshStandardMaterial color={palette.side} metalness={0.5} roughness={0.45} />
          </mesh>
          <Glow picture={pictures.glow} at={[side * (doorHalfWidth + 0.05), 1.3, doorZ + 0.09]} turn={[0, 0, 0]} size={[1.5, 3]} color={side < 0 ? palette.accent : palette.second} strength={0.34} />
          <Glow picture={pictures.glow} at={[side * 0.95, 0.012, doorZ + 1.5]} turn={[-Math.PI / 2, 0, 0]} size={[2, 3.4]} color={side < 0 ? palette.accent : palette.second} strength={0.22} />
        </group>
      ))}
      {ribs.map((z) => <mesh key={z} position={[0, height - 0.06, z]}><boxGeometry args={[halfWidth * 2, 0.12, 0.13]} /><meshStandardMaterial color={palette.cap} metalness={0.5} roughness={0.45} /></mesh>)}
      <mesh position={[0, (doorHeight + height) / 2, doorZ + 0.04]}>
        <boxGeometry args={[doorHalfWidth * 2, height - doorHeight, 0.06]} />
        <meshStandardMaterial color={palette.side} metalness={0.5} roughness={0.45} />
      </mesh>

      {/* A beam of light falls on the key card. Two crossed pictures make it look round. */}
      {[0, Math.PI / 2].map((turn) => (
        <mesh key={turn} position={[0, (height + 0.7) / 2, cardPlace.stand[2]]} rotation-y={turn}>
          <planeGeometry args={[2.1, height - 0.7]} />
          <meshBasicMaterial map={pictures.haze} color={palette.light} transparent opacity={turn === 0 ? 0.55 : 0.2} depthWrite={false} blending={AdditiveBlending} toneMapped={false} side={2} />
        </mesh>
      ))}
      <mesh position={[0, height - 0.09, cardPlace.stand[2]]}><cylinderGeometry args={[0.16, 0.2, 0.1, 32]} /><meshStandardMaterial color={palette.cap} metalness={0.9} roughness={0.3} /></mesh>
      <mesh position={[0, height - 0.142, cardPlace.stand[2]]} rotation-x={Math.PI / 2}><circleGeometry args={[0.13, 32]} /><meshBasicMaterial color={palette.trim} toneMapped={false} /></mesh>

      {/* Nothing behind the closed doors can be pointed at or clicked. */}
      <mesh position={[0, 2, doorZ - 0.1]} visible={false} onPointerOver={(event) => event.stopPropagation()} onClick={(event) => event.stopPropagation()}>
        <planeGeometry args={[30, 14]} />
      </mesh>
      <Doors metal={pictures.metal} />
      <FloorArrows />
      <Reader />
      <Stand glow={pictures.glow} />
      <KeyCard />
    </group>
  );
}
