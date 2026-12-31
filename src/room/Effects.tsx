import { Bloom, EffectComposer, Noise, SMAA, ToneMapping, Vignette } from '@react-three/postprocessing';
import { BlendFunction, ToneMappingMode } from 'postprocessing';

export default function Effects({ isLight }: { isLight: boolean }) {
  /* The glow and film look cost the most, so slow computers get a plain picture. */
  if (isLight) return null;
  return (
    <EffectComposer multisampling={0}>
      <Bloom mipmapBlur intensity={0.55} luminanceThreshold={1} luminanceSmoothing={0.3} radius={0.7} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.28} darkness={0.5} />
      <Noise blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.12} />
      <SMAA />
    </EffectComposer>
  );
}
