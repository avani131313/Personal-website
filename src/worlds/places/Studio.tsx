import { Box, LightPanel } from '../parts';

/* A calm dark studio. It suits any new project that has no place of its own yet. */
export default function Studio() {
  return (
    <group>
      <Box size={[12, 4.6, 0.1]} at={[0, 0, -5.6]} color="#4a535e" roughness={0.9} />
      {[-1, 1].map((side) => (
        <group key={side}>
          <Box size={[0.1, 4.6, 12]} at={[side * 5.2, 0, 0]} color="#414953" roughness={0.9} />
          {[-4, -2.4, -0.8, 0.8].map((z) => <LightPanel key={z} size={[0.05, 3.2]} at={[side * 5.12, 2.2, z]} turn={[0, -side * Math.PI / 2, 0]} color={side < 0 ? '#8fd6ff' : '#ffc48a'} power={1.8} />)}
          <pointLight position={[side * 4.2, 2.2, -1.6]} color={side < 0 ? '#8fd6ff' : '#ffb872'} intensity={38} distance={10} />
        </group>
      ))}
      <Box size={[12, 0.1, 12]} at={[0, 4.6, 0]} color="#14181d" roughness={1} />
      <hemisphereLight args={['#c9dcec', '#4a5058', 1.3]} />
    </group>
  );
}
