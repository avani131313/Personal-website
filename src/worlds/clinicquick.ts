import { WorldContent } from './worldTypes';

export const clinicquick: WorldContent = {
  slug: 'clinicquick',
  name: 'ClinicQuick',
  line: 'An AI assistant interviews the patient before the visit. The clinic gets a clear summary.',
  result: '1st Runner-up, PointClickCare Challenge, Hack the Valley 11',
  photoDescription: 'Two doctors and a nurse walking down a hospital corridor at night',
  light: '#b9dcf5',
  demo: {
    image: 'worlds/clinicquick-demo.webp',
    description: 'ClinicQuick during a voice check-in. The assistant says it is writing up the summary.',
    videoId: 'QKXdYKFkIwE',
    caption: 'The voice agent finishing a check-in.',
  },
  problem: 'Patients retell their history at every visit, often in pieces. Clinicians then spend part of a short appointment putting it back together.',
  myPart: 'I built the backend and the voice agent.',
  outcome: 'A working patient app and clinician dashboard on the same data, with live voice check-ins.',
  steps: [
    { title: 'The patient talks', text: 'By voice or by typing, to an assistant called Lena.' },
    { title: 'Safety rules run first', text: 'Fixed rules check every message for emergencies before the AI answers.' },
    { title: 'The AI picks the next question', text: 'It looks for the most important gap in what is known so far.' },
    { title: 'A model ranks conditions', text: 'Only the clinician ever sees this list.' },
    { title: 'The clinic gets one page', text: 'History, medications, warning signs and what to consider.' },
  ],
  logWord: 'Note',
  log: [
    {
      by: 'me',
      problem: 'Live voice has to stay smooth while every sentence is checked for emergencies and the intake form fills itself in.',
      fix: 'The safety checks and the form filling run side by side in the backend, away from the audio. A slow check never makes the voice stutter.',
    },
    {
      by: 'me',
      problem: 'An AI can miss an emergency, or talk itself out of one.',
      fix: 'Emergencies are decided by written rules that run on every message and understand "no chest pain". The AI can raise the urgency. It can never lower it.',
    },
    {
      by: 'me',
      problem: 'Adding the patient’s history to the prompt changed the wording of the questions, but not the questions.',
      fix: 'Each complaint got a list of facts it needs. The backend fetches what is already known, finds the gap and asks about that.',
    },
    {
      by: 'me',
      problem: 'We kept hitting the AI service’s usage limits while testing.',
      fix: 'Fewer calls per turn, a faster model for simple steps, a 12-second limit per question, and a set of fixed questions to fall back on so a check-in never stops.',
    },
    {
      by: 'team',
      problem: 'The condition model scored almost perfectly when every symptom was filled in. Real patients answer only a few questions.',
      fix: 'We changed the score to match real use: is the right condition in the top three after a short, partial interview? We also checked every age group and sex separately.',
    },
    {
      by: 'team',
      problem: 'A day and a half into the hackathon we still had no idea to build.',
      fix: 'We picked one path, from patient check-in to clinician summary, built that first and cut everything that did not support it.',
    },
  ],
  numbers: [
    { value: '96.1%', meaning: 'of test cases had the right condition in the top three after a short interview' },
    { value: '97.7%', meaning: 'for the lowest-scoring age or sex group in the fairness check' },
    { value: '59', meaning: 'conditions the model can rank' },
  ],
  limits: 'All patient data is synthetic. The ranking has not been tested on real cases, so it is decision support for clinicians and not a diagnosis.',
  next: 'Test the summary with clinicians, link every line back to its source, and check the ranking on real cases with names removed.',
  stack: 'Python, FastAPI, Postgres with TimescaleDB and pgvector, Gemini and Gemini Live over WebSockets, LightGBM, Next.js, TypeScript, FHIR R4, Docker',
  team: 'Built with Ayan Shakeel and Ayana Gaur.',
  links: [
    { label: 'Code', address: 'https://github.com/avani131313/ClinicQuick-new' },
    { label: 'Devpost', address: 'https://devpost.com/software/clinicquick' },
  ],
};
