import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh, RectAreaLight } from 'three';
import { goTo } from '../address';
import { WallItem } from '../content/walls';
import { rememberScreen, startDetecting, stopDetecting } from './Detection';
import { roomPower } from './roomPower';
import { placeOnWall, screenHeight, screenHeightInRoom } from './roomSettings';
import { roomView } from './roomView';
import { projectCover } from './projectCover';
import { usePalette } from './palette';

function WallScreen({ item, index, count }: { item: WallItem; index: number; count: number }) {
  const glass = useRef<Mesh>(null!);
  const light = useRef<RectAreaLight>(null!);
  const palette = usePalette();
  const keepShape = useMemo(() => rememberScreen(index), [index]);
  const { width, x, z, turn } = placeOnWall(index, count);
  const height = screenHeight;
  const cover = useRef<HTMLElement | null>(null);
  useEffect(() => {
    cover.current = document.getElementById('cover-'+item.slug);
    return () => { if (cover.current) cover.current.style.visibility='hidden'; document.body.style.cursor=''; };
  }, [item.slug]);
  // CameraMoves runs before this projection. Update world matrices explicitly
  // so the HTML surface and physical screen stay aligned during the flight.
  useFrame(({ camera, size }) => {
    const power = roomPower.screens[index] ?? 0;
    light.current.intensity = power * 3.1;
    const element = cover.current ?? (cover.current = document.getElementById('cover-'+item.slug));
    if (!element) return;
    camera.updateMatrixWorld();
    glass.current.updateWorldMatrix(true,false);
    projectCover(element,glass.current.matrixWorld,camera,size,width,height);
    element.style.opacity = String(Math.max(0.08,power));
  });
  return <group position={[x, screenHeightInRoom, z]} rotation-y={turn}>
    <mesh position-z={-0.025}>
      <boxGeometry args={[width+0.035,height+0.035,0.05]}/>
      <meshStandardMaterial color={palette.trim} metalness={0.68} roughness={0.32}/>
    </mesh>
    <mesh ref={mesh=>{ if(mesh) glass.current=mesh; keepShape(mesh); }}
      onPointerOver={event=>{ event.stopPropagation(); if(cover.current) cover.current.dataset.active='true'; startDetecting(event.eventObject as Mesh,item.name); document.body.style.cursor='pointer'; }}
      onPointerOut={event=>{ if(cover.current) delete cover.current.dataset.active; stopDetecting(event.eventObject as Mesh); document.body.style.cursor=''; }}
      onClick={event=>{if(event.delta<=6 && roomView.flight===0) goTo(item.slug);}}>
      <planeGeometry args={[width,height]}/>
      <meshBasicMaterial color={palette.background} toneMapped={false} fog={false}/>
    </mesh>
    <rectAreaLight ref={light} width={width} height={height} color={index%2?palette.second:palette.accent} rotation-y={Math.PI} position-z={0.035}/>
  </group>;
}
export default function WallScreens({ wall }: { wall: WallItem[] }) {
  return wall.map((item,index)=><WallScreen key={item.slug} item={item} index={index} count={wall.length}/>);
}
