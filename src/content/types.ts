export type LogEntry = {
  /* "me" for work Avani did herself, "team" for work done together. */
  by: 'me' | 'team';
  problem: string;
  fix: string;
};

/* The places a project can live in. "studio" suits any new project. */
export type PlaceName = 'hospital' | 'auction' | 'courtroom' | 'garage' | 'studio';

export type Project = {
  /* The page address: "clinicquick" becomes /clinicquick. */
  slug: string;
  name: string;
  /* One short line. It shows on the wall screen and inside the world. */
  line: string;
  result?: string;
  /* Projects hang on the wall in this order, smallest first. */
  order: number;
  place: PlaceName;
  /* Set to true when public/live has <slug>.mp4 and <slug>.webp. */
  hasClip: boolean;
  /* A full demo on YouTube: only the letters after "watch?v=". */
  videoId?: string;
  /* Each becomes a key on the keyboard in front of you. */
  stack: string[];
  links: { label: string; address: string }[];
  /* The case study: why it needs to exist, what came out of it, and what it taught you. */
  problem?: string;
  numbers?: { value: string; label: string }[];
  learned?: string;
  log: LogEntry[];
  /* A short note under the title, for example what is simulated. */
  note?: string;
};
