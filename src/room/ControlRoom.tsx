import { useEffect } from 'react';
import { switchOnRoom } from './roomPower';
import Architecture from './Architecture';
import ProjectScreens from './ProjectScreens';
import Desk from './Desk';
import AmbientScreens from './AmbientScreens';
import Lighting from './Lighting';
import CameraMoves from './CameraMoves';
import { DetectionFinder } from './Detection';
import Effects from './Effects';
import { colors } from './roomSettings';

export default function ControlRoom() {
  useEffect(switchOnRoom, []);

  return (
    <>
      <color attach="background" args={[colors.navy]} />
      <fogExp2 attach="fog" args={['#070b12', 0.032]} />
      <Lighting />
      <Architecture />
      <ProjectScreens />
      <Desk />
      <AmbientScreens />
      <CameraMoves />
      <DetectionFinder />
      <Effects />
    </>
  );
}
