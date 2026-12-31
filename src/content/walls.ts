import { projects } from './projects';

/* What hangs on the wall. The main wall shows the sections below.
   The Projects screen leads to a second wall with one screen per project. */
export type WallItem = { slug: string; name: string; line: string; kind: 'section' | 'project'; hasClip?: boolean };
export type WallName = 'home' | 'projects';

export const sections: WallItem[] = [
  { slug: 'about', name: 'About me', line: 'Who I am and what I care about', kind: 'section' },
  { slug: 'experience', name: 'Experience', line: 'Where I have worked', kind: 'section' },
  { slug: 'projects', name: 'Projects', line: 'Things I have built. Step inside', kind: 'section' },
  { slug: 'skills', name: 'Skills', line: 'What I build with', kind: 'section' },
  { slug: 'certifications', name: 'Certifications', line: 'Certificates and awards', kind: 'section' },
];

export const walls: Record<WallName, WallItem[]> = {
  home: sections,
  projects: projects.map(({ slug, name, line, hasClip }) => ({ slug, name, line, kind: 'project', hasClip })),
};

export const projectsScreen = sections.findIndex((section) => section.slug === 'projects');
export const isProject = (slug: string) => projects.some((project) => project.slug === slug);
export const isKnown = (slug: string) => slug === "quick" || isProject(slug) || sections.some((section) => section.slug === slug);
export const wallOf = (slug: string): WallName => (slug === 'projects' || isProject(slug) ? 'projects' : 'home');
