import { Project } from '../types';

export const project: Project = {
  slug: 'clinicquick',
  name: 'ClinicQuick',
  line: 'An AI assistant interviews the patient. The clinic gets a clear summary.',
  result: 'First runner-up, PointClickCare Challenge, Hack the Valley 11',
  order: 1,
  place: 'hospital',
  hasClip: true,
  videoId: 'QKXdYKFkIwE',
  stack: ['Python', 'FastAPI', 'Postgres', 'pgvector', 'Gemini Live', 'WebSockets', 'LightGBM', 'Next.js', 'TypeScript', 'three.js', 'FHIR', 'Docker'],
  links: [
    { label: 'GitHub', address: 'https://github.com/avani131313/ClinicQuick-new' },
    { label: 'Devpost', address: 'https://devpost.com/software/clinicquick' },
  ],
  note: 'I built the backend and the voice agent: 60+ endpoints and a 22-table PostgreSQL schema. All patient data is synthetic.',
  problem: 'A patient’s history is scattered across reports, labels and memory. Clinicians spend part of a short visit putting it back together.',
  numbers: [{ value: '60+', label: 'endpoints I built' }, { value: '22', label: 'database tables' }, { value: '12s', label: 'limit on each AI question' }],
  learned: 'Decide early what should never be left to a model.',
  log: [
    { by: 'me', problem: 'Safety checks could slow the live voice', fix: 'I ran the checks and the form filling beside the audio, not in its path. A slow check never makes the voice stutter.' },
    { by: 'me', problem: 'An AI can miss an emergency', fix: 'Written rules check every message first. The AI can raise the urgency, but never lower it.' },
    { by: 'me', problem: 'Patient history changed the wording, not the questions', fix: 'Each complaint now has a list of facts it needs. The backend finds the gap and asks about that.' },
    { by: 'me', problem: 'We kept hitting AI usage limits', fix: 'Fewer calls, a 12-second limit per question, and fixed questions to fall back on.' },
    { by: 'team', problem: 'The model looked too good', fix: 'It scored almost perfectly with every symptom filled in, so we scored it on short, partial interviews instead: 96.1% in the top three.' },
  ],
};
