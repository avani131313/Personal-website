import { Project } from '../types';

/* Every file in this folder is a project. To add one, copy _template.ts,
   rename it and fill it in. The wall makes room for it by itself. */
const files = import.meta.glob<{ project: Project }>(['./*.ts', '!./index.ts', '!./_template.ts'], { eager: true });

export const projects = Object.values(files).map((file) => file.project).sort((first, second) => first.order - second.order);
