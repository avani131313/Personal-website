import { Slug } from '../projects';

export type LogEntry = {
  /* "me" for work Avani did herself, "team" for work done together. */
  by: 'me' | 'team';
  problem: string;
  fix: string;
};

export type WorldContent = {
  slug: Slug;
  name: string;
  line: string;
  /* The prize or event, shown under the name. */
  result: string;
  /* What the background photo shows, for people using a screen reader. */
  photoDescription: string;
  /* The colour of the light in this room. */
  light: string;
  demo: { image?: string; description: string; videoId?: string; caption: string };
  problem: string;
  myPart: string;
  outcome: string;
  steps: { title: string; text: string }[];
  /* The log uses words from the room: "Exhibit" in court, "Lot" at the auction. */
  logWord: string;
  log: LogEntry[];
  numbers: { value: string; meaning: string }[];
  limits: string;
  next: string;
  stack: string;
  team: string;
  links: { label: string; address: string }[];
};
