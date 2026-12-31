import { WallItem } from '../content/walls';
import { publicFile } from '../address';

const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const coverInfo: Record<string, { detail: string; meta?: string }> = {
  about: { detail: 'Drawn to the product side of AI', meta: 'WiCS · WiE · Best Buddies' },
  experience: { detail: 'Machine Learning Intern, Park+', meta: 'Trained on 454,685 images' },
  projects: { detail: 'Four builds you can step inside', meta: '$5,000 win · 1st runner-up' },
  skills: { detail: 'Computer vision, AI products, full stack', meta: 'Python · YOLO · Gemini · FastAPI' },
  certifications: { detail: 'Awards and certificates', meta: 'AWS · NUS · Yale' },
  clinicquick: { detail: 'AI patient intake', meta: 'PointClickCare · First runner-up' },
  raterace: { detail: 'Remittance auction', meta: 'Velocity × Stellar · $5,000 winner' },
  counsel: { detail: 'AI dispute resolution', meta: '119 offline tests' },
  parkplus: { detail: 'Computer vision internship', meta: '454,685 labelled images' },
};

/* One editorial title and one visual motif, rather than tiny screenshots or
   scrolling paragraphs. This is real HTML, also reused by the portal zoom. */
export function CoverContent({ item }: { item: WallItem }) {
  const info = coverInfo[item.slug] ?? { detail: item.line };
  return <>
    {item.hasClip
      ? <video className="cover-clip" src={publicFile(`live/${item.slug}.mp4`)} poster={publicFile(`live/${item.slug}.webp`)} muted autoPlay={!calm} loop playsInline />
      : <div className="cover-art" aria-hidden="true"><i/><i/><i/><i/></div>}
    <div className="cover-copy">
      <span className="cover-title">{item.name}</span>
      <span className="cover-detail">{info.detail}</span>
      {info.meta && <span className="cover-meta">{info.meta}</span>}
    </div>
    <span className="cover-arrow" aria-hidden="true">↗</span>
  </>;
}

export default function ScreenCovers({ wall, hidden }: { wall: WallItem[]; hidden: boolean }) {
  return <div className="screen-covers" aria-hidden="true" hidden={hidden}>
    {wall.map((item) => <div key={item.slug} id={'cover-'+item.slug} data-slug={item.slug} className="screen-cover" style={{visibility:'hidden'}}><CoverContent item={item}/></div>)}
  </div>;
}
