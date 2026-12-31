import { ReactNode } from 'react';
import { profile } from '../content/profile';
import { projects } from '../content/projects';
import { WallItem } from '../content/walls';
import { publicFile } from '../address';

const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const coverInfo: Record<string, { detail: string; meta?: string }> = {
  about: { detail: 'Drawn to the product side of AI', meta: 'WiCS · WiE · Best Buddies' },
  experience: { detail: 'Machine Learning Intern, Park+', meta: '0.990 mAP@0.5 on 5 classes' },
  projects: { detail: 'Step inside four products', meta: '$5,000 win · 1st runner-up' },
  skills: { detail: 'Vision, AI products, full stack', meta: 'Press a key to see where' },
  certifications: { detail: 'Awards and certificates', meta: 'AWS · NUS · Yale' },
  clinicquick: { detail: 'AI patient intake', meta: 'PointClickCare · First runner-up' },
  raterace: { detail: 'Remittance auction', meta: 'Velocity × Stellar · $5,000 winner' },
  counsel: { detail: 'AI dispute resolution', meta: '119 tests · 21 test conversations' },
  parkplus: { detail: 'Computer vision internship', meta: '454,685 labelled images' },
};

/* The picture on each main screen. Every one shows something of Avani's own. */
const art: Record<string, ReactNode> = {
  about: <div className="art-card"><b>AT</b><i /><strong>{profile.name}</strong><span>{profile.line}</span></div>,
  experience: <div className="art-number"><strong>454,685</strong><span>labelled images</span><div>{Array.from({ length: 32 }, (_, index) => <i key={index} />)}</div></div>,
  projects: <div className="art-projects">{projects.slice(0, 4).map(({ slug, hasClip }) => <img key={slug} src={hasClip ? publicFile(`live/${slug}.webp`) : undefined} alt="" />)}</div>,
  skills: <div className="art-keys">{['Python', 'Rust', 'YOLO', 'PyTorch', 'Gemini', 'React', 'SQL'].map((name) => <i key={name}>{name}</i>)}</div>,
  certifications: <div className="art-first"><strong>1st</strong><span>Velocity x Stellar, of two hackathon awards</span></div>,
};

/* One editorial title and one visual motif, rather than tiny screenshots or
   scrolling paragraphs. This is real HTML, also reused by the portal zoom. */
export function CoverContent({ item }: { item: WallItem }) {
  const info = coverInfo[item.slug] ?? { detail: item.line };
  return <>
    {item.hasClip
      ? <video className="cover-clip" src={publicFile(`live/${item.slug}.mp4`)} poster={publicFile(`live/${item.slug}.webp`)} muted autoPlay={!calm} loop playsInline />
      : art[item.slug] ?? <div className="cover-plain" />}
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
    {wall.map((item) => <div key={item.slug} id={'cover-'+item.slug} data-slug={item.slug} className={item.hasClip ? 'screen-cover' : 'screen-cover is-main'} style={{visibility:'hidden'}}><CoverContent item={item}/></div>)}
  </div>;
}
