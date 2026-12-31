import { ReactNode, useEffect, useRef } from 'react';
import '../styles/section.css';
import { goHome, linkTo, openWithClick, publicFile } from '../address';
import { profile } from '../content/profile';
import { experience } from '../content/experience';
import SkillKeys from './SkillKeys';
import PaletteControl from '../room/PaletteControl';
import { awards, Certificate, certificates } from '../content/certifications';
import { sections } from '../content/walls';
import SiteLinks from '../SiteLinks';

function About() {
  return (
    <div className="about">
      <div className="about-words">
        {profile.about.map((sentence) => <p key={sentence}>{sentence}</p>)}
      </div>
      <div>
        {/* The same key card as in the corridor */}
        <div className="id-card" aria-hidden="true">
          <b>AT</b><i />
          <strong>{profile.name}</strong>
          <span>{profile.line}</span>
          <small>CONTROL ROOM ACCESS</small>
        </div>
      <dl>
        {profile.facts.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        <div><dt>Contact</dt><dd><a href={'mailto:' + profile.email}>{profile.email}</a></dd></div>
      </dl>
      </div>
    </div>
  );
}

function Experience() {
  return (
    <ol className="jobs">
      {experience.map(({ role, place, dates, points, numbers, project }) => (
        <li key={role + place}>
          <p className="job-dates">{dates}</p>
          <div>
            <h2>{role}</h2>
            <p className="job-place">{place}</p>
            {numbers && <dl className="job-numbers">{numbers.map(({ value, label }) => <div key={label}><dd>{value}</dd><dt>{label}</dt></div>)}</dl>}
            <ul>{points.map((point) => <li key={point}>{point}</li>)}</ul>
            {project && <a href={linkTo(project)} onClick={(event) => openWithClick(event, project)} className="job-link">Step inside this project ↗</a>}
          </div>
        </li>
      ))}
    </ol>
  );
}

function CertificateList({ title, items }: { title: string; items: Certificate[] }) {
  return (
    <section>
      <h2>{title}</h2>
      <ul>
        {items.map(({ name, from, link }) => (
          <li key={name + from}>
            <h3>{link ? <a href={link} target="_blank" rel="noopener">{name}</a> : name}</h3>
            <p>{from}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function BigAward({ name, from, project }: Certificate) {
  return (
    <a className="big-award" href={linkTo(project!)} onClick={(event) => openWithClick(event, project!)}>
      <img src={publicFile(`live/${project}.webp`)} alt="" width="1120" height="700" />
      <span><strong>{name}</strong>{from}</span>
    </a>
  );
}

const Certifications = () => (
  <>
    <div className="big-awards">{awards.filter((award) => award.project).map((award) => <BigAward key={award.name} {...award} />)}</div>
    <div className="certificates">
      <CertificateList title="More awards" items={awards.filter((award) => !award.project)} />
      <CertificateList title="Certificates" items={certificates} />
    </div>
  </>
);

const pages: Record<string, () => ReactNode> = { about: About, experience: Experience, skills: SkillKeys, certifications: Certifications };

/* What you see after flying into About me, Experience, Skills or Certifications. */
export default function SectionPage({ slug }: { slug: string }) {
  const section = sections.find((one) => one.slug === slug)!;
  const Content = pages[slug];
  const title = useRef<HTMLHeadingElement>(null!);
  const next = sections[(sections.indexOf(section) + 1) % sections.length];

  useEffect(() => {
    title.current.focus({ preventScroll: true });
    document.title = `${section.name} | Avani Tiwari`;
  }, [section]);

  return (
    <main className="section-page" key={slug}>
      <div className="page-bar">
        <a className="site-name" href={linkTo('')} onClick={goHome}>Avani Tiwari</a>
        <SiteLinks current={slug} />
      </div>
      <div className="section-inside">
        <header>
          <h1 ref={title} tabIndex={-1}>{section.name}</h1>
          <p>{section.line}</p>
        </header>
        <Content />
        <footer className="section-footer">
          <a className="section-next" href={linkTo(next.slug)} onClick={(event) => openWithClick(event, next.slug)}>Next: {next.name} →</a>
          <nav aria-label="Contact">
            <a href={'mailto:' + profile.email}>Email me</a>
            <a href={profile.linkedin} target="_blank" rel="noopener">LinkedIn</a>
            <a href={publicFile(profile.resumeFile)} target="_blank" rel="noopener">Résumé</a>
          </nav>
          <PaletteControl />
        </footer>
      </div>
    </main>
  );
}
