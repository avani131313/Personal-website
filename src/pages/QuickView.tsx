import { useEffect } from 'react';
import { linkTo, openWithClick, publicFile } from '../address';
import { profile } from '../content/profile';
import { projects } from '../content/projects';
import { experience } from '../content/experience';
import { skills } from '../content/skills';
import { awards, certificates } from '../content/certifications';
import { canDraw3D } from '../room/ready';
import PaletteControl from '../room/PaletteControl';
import '../styles/quick.css';

export default function QuickView() {
  useEffect(() => { document.title = 'Avani Tiwari | Recruiter view'; }, []);
  return <main className="quick-view">
    <header className="quick-header">
      <a className="quick-brand" href={linkTo('')} onClick={e => openWithClick(e, '')}>Avani Tiwari</a>
      <nav aria-label="Portfolio navigation">
        <a href="#selected-work" onClick={e => { e.preventDefault(); document.getElementById("selected-work")?.scrollIntoView(); }}>Work</a><a href="#experience" onClick={e => { e.preventDefault(); document.getElementById("experience")?.scrollIntoView(); }}>Experience</a>
        {canDraw3D && <a href={linkTo('')} onClick={e => openWithClick(e, '')}>Explore in 3D ↗</a>}
      </nav>
    </header>
    <div className="quick-inner">
      <section className="quick-hero">
        <p className="eyebrow">Software Engineering · University of Waterloo</p>
        <h1>I build <em>machine learning</em> products.</h1>
        <p className="quick-lead">{profile.about[1]}</p>
        <div className="quick-actions">
          <a className="solid-link" href={publicFile(profile.resumeFile)} target="_blank" rel="noopener">View résumé ↗</a>
          <a className="outline-link" href={'mailto:'+profile.email}>Get in touch ↗</a>
          <span>Available May–August 2027</span>
        </div>
      </section>
      <div className="quick-metrics" aria-label="Highlights">
        <div><strong>$5,000</strong><span>Velocity × Stellar prize</span></div>
        <div><strong>2</strong><span>Hackathon awards</span></div>
        <div><strong>454,685</strong><span>Labelled images at Park+</span></div>
        <div><strong>0.990</strong><span>5-class model mAP@0.5</span></div>
      </div>
      <section id="selected-work" className="quick-section">
        <div className="quick-section-head"><h2>Selected work</h2><p>Real projects, recorded demos and engineering decisions.</p></div>
        <div className="quick-projects">
          {[...projects].sort((a,b) => (a.slug === 'raterace' ? -1 : b.slug === 'raterace' ? 1 : a.order-b.order)).map(project => <article className="quick-project" key={project.slug}>
            {project.hasClip && <a className="quick-image" href={linkTo(project.slug)} onClick={e => openWithClick(e,project.slug)} aria-label={'Explore '+project.name}><img src={publicFile('live/'+project.slug+'.webp')} alt={project.name+' demonstration preview'} loading="lazy" /></a>}
            <div className="quick-project-body">
              <p className="eyebrow">{project.result}</p><h3>{project.name}</h3><p>{project.line}</p>
              {project.numbers && <dl className="quick-numbers">{project.numbers.map(n => <div key={n.label}><dd>{n.value}</dd><dt>{n.label}</dt></div>)}</dl>}
              {project.problem && <p className="quick-note"><b>The problem.</b> {project.problem}</p>}
              {project.note && <p className="quick-note"><b>My part.</b> {project.note}</p>}
              {project.learned && <p className="quick-note"><b>What I learned.</b> {project.learned}</p>}
              <ul className="quick-tags">{project.stack.map(s => <li key={s}>{s}</li>)}</ul>
              <div className="quick-project-links"><a href={linkTo(project.slug)} onClick={e => openWithClick(e, project.slug)}>Step inside ↗</a>{project.videoId && <a href={'https://www.youtube.com/watch?v='+project.videoId} target="_blank" rel="noopener">Watch demo ↗</a>}{project.links.map(l => <a key={l.address} href={l.address} target="_blank" rel="noopener">{l.label} ↗</a>)}</div>
              <details><summary>Engineering log: what went wrong, and the fix</summary>{project.log.map(entry => <div className="quick-log" key={entry.problem}><small>{entry.by === 'me' ? 'My work' : 'With the team'}</small><h4>{entry.problem}</h4><p>{entry.fix}</p></div>)}</details>
            </div>
          </article>)}
        </div>
      </section>
      <section id="experience" className="quick-section">
        <div className="quick-section-head"><h2>Experience</h2></div>
        {experience.map(job => <article className="quick-job" key={job.role}><p className="eyebrow">{job.dates}</p><div><h3>{job.role}</h3><p className="quick-note">{job.place}</p><ul>{job.points.map(point => <li key={point}>{point}</li>)}</ul></div></article>)}
      </section>
      <section className="quick-section quick-columns"><div><h2>Tools I build with</h2>{skills.map(group => <div className="quick-skill" key={group.group}><h3>{group.group}</h3><ul className="quick-tags">{group.items.map(s => <li key={s}>{s}</li>)}</ul></div>)}</div>
      <div><h2>Recognition</h2>{[...awards,...certificates].map(item => <div className="quick-award" key={item.name}><h3>{item.link ? <a href={item.link} target="_blank" rel="noopener">{item.name} ↗</a> : item.name}</h3><p>{item.from}</p></div>)}</div></section>
      <footer className="quick-footer"><h2>Let's talk.</h2><a href={'mailto:'+profile.email}>{profile.email} ↗</a><div><a href={profile.linkedin}>LinkedIn</a><a href={profile.github}>GitHub</a><a href={profile.devpost}>Devpost</a><a href={publicFile(profile.resumeFile)} target="_blank" rel="noopener">Résumé</a></div><PaletteControl /></footer>
    </div>
  </main>;
}
