import { profile } from '../content/profile';
import { Project } from '../content/types';

/* plain: an ordinary dark key, only there to look real.
   light: a light key you can press. It has an "address" or goes to a "page".
   stack: a dark key that names a tool used in a project. */
export type KeyInfo = {
  label: string;
  /* 1 is the width of a normal letter key. Each row adds up to 16. */
  size: number;
  look: 'plain' | 'light' | 'stack';
  address?: string;
  page?: string;
};
export type KeyRow = { depth: number; keys: KeyInfo[] };

const plain = (label: string, size = 1): KeyInfo => ({ label, size, look: 'plain' });
const letters = (text: string) => text.split('').map((label) => plain(label));
const light = (label: string, size: number, goes: { address?: string; page?: string }): KeyInfo => ({ label, size, look: 'light', ...goes });

/* The Résumé key opens the PDF once there is one. Until then it opens Experience. */
const resumeKey = profile.resumeFile
  ? light('Résumé', 7, { address: import.meta.env.BASE_URL + profile.resumeFile })
  : light('Experience', 7, { page: 'experience' });

export const homeKeyboard: KeyRow[] = [
  {
    depth: 1.3,
    keys: [
      light('LinkedIn', 4, { address: profile.linkedin }),
      light('GitHub', 4, { address: profile.github }),
      light('Devpost', 4, { address: profile.devpost }),
      light('Email', 4, { address: 'mailto:' + profile.email }),
    ],
  },
  { depth: 1, keys: [plain('esc'), ...letters('1234567890-='), plain('delete', 2), plain('home')] },
  { depth: 1, keys: [plain('tab', 1.5), ...letters('QWERTYUIOP[]'), plain('\\', 1.5), plain('pg up')] },
  { depth: 1, keys: [plain('caps', 1.75), ...letters("ASDFGHJKL;'"), plain('enter', 2.25), plain('pg dn')] },
  { depth: 1, keys: [plain('shift', 2.25), ...letters('ZXCVBNM,./'), plain('shift', 2.75), plain('end')] },
  {
    depth: 1.3,
    keys: [plain('ctrl', 1.25), light('About me', 3.25, { page: 'about' }), resumeKey, light('Projects', 3.25, { page: 'projects' }), plain('fn', 1.25)],
  },
];

/* Shares a row's 16 units between some keys, giving longer words more room. */
function fillRow(keys: Omit<KeyInfo, 'size'>[], depth: number): KeyRow {
  const weights = keys.map(({ label }) => Math.max(5, label.length) + 4);
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  return { depth, keys: keys.map((key, index) => ({ ...key, size: (weights[index] / total) * 16 })) };
}

/* A project's own keyboard: its tools on top, its links along the front. */
export function projectKeyboard(project: Project): KeyRow[] {
  const tools = project.stack.map((label) => ({ label, look: 'stack' as const }));
  const rowCount = Math.max(1, Math.ceil(tools.length / 4));
  const perRow = Math.ceil(tools.length / rowCount);
  const rows = Array.from({ length: rowCount }, (_, row) => fillRow(tools.slice(row * perRow, (row + 1) * perRow), 1.35));
  const links = project.links.map(({ label, address }) => ({ label, address, look: 'light' as const }));
  return [...rows, fillRow([...links, { label: 'All projects', page: 'projects', look: 'light' }], 1.5)];
}
