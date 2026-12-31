import { useEffect } from 'react';
import { WallItem } from '../content/walls';
import { roomPower, switchOnScreens } from './roomPower';
import { useEntrance } from './entrance';
import Corridor from './Corridor';
import Architecture from './Architecture';
import WallScreens from './WallScreens';
import Desk from './Desk';
import AmbientScreens from './AmbientScreens';
import Lighting from './Lighting';
import CameraMoves from './CameraMoves';
import { DetectionFinder } from './Detection';
import { usePalette } from './palette';
import { deskForward } from './roomSettings';

export default function ControlRoom({ wall, isLight }: { wall: WallItem[]; isLight: boolean }) {
  /* The room stays dark until the doors are open. */
  const step = useEntrance();
  const isInside = step === 'inside' || step === 'done';
  useEffect(() => {
    if (isInside) return switchOnScreens(wall.length);
    if (step !== 'opening') roomPower.room = 0;
    roomPower.screens = wall.map(() => 0);
  }, [wall, isInside]);
  const palette = usePalette();

  return (
    <>
      <color attach="background" args={[palette.background]} />
      <fogExp2 attach="fog" args={[palette.background, 0.018]} />
      <Lighting />
      <Architecture isLight={isLight} />
      <CameraMoves />
      {step !== 'done' && <Corridor />}
      <WallScreens wall={wall} />
      <group position-z={deskForward}>
        <Desk />
        <AmbientScreens />
      </group>
      <DetectionFinder />
    </>
  );
}
