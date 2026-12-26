import { ADVANCED_PROJECTS } from './advanced.ts';
import { BASIC_PROJECTS } from './basic.ts';
import { MIDDLE_PROJECTS } from './middle.ts';
import type { Project } from './types.ts';

export type { Project, ProjectStep, ProjectTest } from './types.ts';

export const PROJECTS: readonly Project[] = [...BASIC_PROJECTS, ...MIDDLE_PROJECTS, ...ADVANCED_PROJECTS];
