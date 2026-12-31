import { Project } from '../types';

/* HOW TO ADD A PROJECT
   1. Copy this file and rename it, for example mynewproject.ts.
   2. Fill in the parts below.
   3. Put a short clip in public/live: mynewproject.mp4 and a still picture,
      mynewproject.webp. About 10 seconds, 1120 x 700, no sound.
      No clip yet? Set hasClip to false and the screen shows the name instead.
   4. Run "npm run dev". The new screen is on the wall. */
export const project: Project = {
  slug: 'mynewproject',
  name: 'My new project',
  line: 'What it does, in one short line.',
  result: 'A prize or event (delete this line if there is none)',
  order: 5,
  place: 'studio',
  hasClip: false,
  stack: ['Python', 'React'],
  links: [{ label: 'GitHub', address: 'https://github.com/avani131313' }],
  /* The case study. Leave out any line you don't have facts for. */
  problem: 'Why this needs to exist.',
  numbers: [{ value: '10', label: 'what the number means' }],
  learned: 'What it taught you.',
  log: [
    { by: 'me', problem: 'What went wrong', fix: 'How you fixed it, in one or two sentences.' },
  ],
};
