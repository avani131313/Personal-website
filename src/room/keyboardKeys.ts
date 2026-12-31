/* Every key on the desk keyboard. Most are ordinary keys. The seven keys with a
   "link" or a "panel" are the highlighted ones that visitors can use. */
export type KeyInfo = {
  label: string;
  /* 1 is the width of a normal letter key. Each row adds up to 16. */
  size: number;
  link?: string;
  /* Panels are still to be built. */
  panel?: 'about' | 'resume' | 'contact';
};

export type KeyRow = { depth: number; keys: KeyInfo[] };

const letters = (text: string): KeyInfo[] => text.split('').map((label) => ({ label, size: 1 }));

export const keyboardRows: KeyRow[] = [
  {
    depth: 1.45,
    keys: [
      { label: 'LinkedIn', size: 4, link: 'https://linkedin.com/in/avani-tiwari-uw' },
      { label: 'GitHub', size: 4, link: 'https://github.com/avani131313' },
      { label: 'Devpost', size: 4, link: 'https://devpost.com/a43tiwar' },
      { label: 'Email', size: 4, link: 'mailto:avanitiwari57@gmail.com' },
    ],
  },
  { depth: 1, keys: [{ label: 'esc', size: 1 }, ...letters('1234567890-='), { label: 'delete', size: 2 }, { label: 'home', size: 1 }] },
  { depth: 1, keys: [{ label: 'tab', size: 1.5 }, ...letters('QWERTYUIOP[]'), { label: '\\', size: 1.5 }, { label: 'pg up', size: 1 }] },
  { depth: 1, keys: [{ label: 'caps', size: 1.75 }, ...letters("ASDFGHJKL;'"), { label: 'enter', size: 2.25 }, { label: 'pg dn', size: 1 }] },
  { depth: 1, keys: [{ label: 'shift', size: 2.25 }, ...letters('ZXCVBNM,./'), { label: 'shift', size: 2.75 }, { label: 'end', size: 1 }] },
  {
    depth: 1.45,
    keys: [
      { label: 'ctrl', size: 1 },
      { label: 'About me', size: 3.5, panel: 'about' },
      { label: 'Résumé', size: 7, panel: 'resume' },
      { label: 'Contact', size: 3.5, panel: 'contact' },
      { label: 'fn', size: 1 },
    ],
  },
];

export const isHighlighted = (info: KeyInfo) => Boolean(info.link || info.panel);
