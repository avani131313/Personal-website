import { useEffect } from 'react';
import { WallItem } from '../content/walls';
import { switchOnScreens } from './roomPower';
import Architecture from './Architecture';
import WallScreens from './WallScreens';
import Desk from './Desk';
import AmbientScreens from './AmbientScreens';
import Lighting from './Lighting';
import CameraMoves from './CameraMoves';
import { DetectionFinder } from './Detection';
import Effects from './Effects';
import { colors, deskForward } from './roomSettings';

export default function ControlRoom({ wall, isLight }: { wall: WallItem[]; isLight: boolean }) {
  useEffect(() => switchOnScreens(wall.length), [wall]);

  return (
    <>
      <color attach="background" args={[colors.navy]} />
      <fogExp2 attach="fog" args={['#070b12', 0.032]} />
      <Lighting />
      <Architecture isLight={isLight} />
      <WallScreens wall={wall} />
      <group position-z={deskForward}>
        <Desk />
        <AmbientScreens />
      </group>
      <CameraMoves />
      <DetectionFinder />
      <Effects isLight={isLight} />
    </>
  );
}
