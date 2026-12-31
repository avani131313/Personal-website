import { projects } from './projects';

/* To add a skill, add its name here. The Skills page finds the projects that use it by itself. */
export const skills = [
  { group: 'Languages', items: ['Python', 'TypeScript', 'JavaScript', 'Rust', 'C', 'SQL'] },
  { group: 'Machine learning', items: ['PyTorch', 'YOLOv5', 'YOLO26', 'MobileCLIP', 'OpenCV', 'LightGBM', 'Transfer learning', 'Data labelling', 'Model evaluation'] },
  { group: 'AI products', items: ['Gemini', 'Gemini Live', 'Vercel AI SDK', 'MCP', 'Prompt testing', 'Voice agents'] },
  { group: 'Web and data', items: ['FastAPI', 'Next.js', 'React', 'Postgres', 'pgvector', 'Supabase', 'Docker', 'GitHub Actions'] },
];

/* Skills that a project used but does not have in its own "stack" list. */
const alsoUsedIn: Record<string, string[]> = {
  SQL: ['clinicquick'],
  MobileCLIP: ['parkplus'],
  'Data labelling': ['parkplus'],
  'Model evaluation': ['parkplus'],
  'Prompt testing': ['counsel'],
  'Voice agents': ['clinicquick'],
};

export const projectsUsing = (skill: string) =>
  projects.filter(({ slug, stack }) => stack.includes(skill) || alsoUsedIn[skill]?.includes(slug));
