import { PROJECT_LIST, type ProjectInfo } from '../../data/projects/list.ts';
import { cleanMap, isObject, isoTime, KEY, mergeMaps, whole } from './clean.ts';

/** Bài làm của một dự án nhỏ */
export interface ProjectWork {
  /** Số bước đã đạt ở lượt làm này */
  step: number;
  /** Số bước nhiều nhất từng đạt. Làm lại từ đầu thì số này vẫn giữ nguyên. */
  best: number;
  code: string;
  /** Lúc lưu gần nhất */
  at: string;
}

export type ProjectMap = Record<string, ProjectWork>;

/** Bài làm đi kèm mỗi lần lưu tiến độ nên phải có giới hạn */
export const PROJECT_CODE_LIMIT = 5000;
const MAX_PROJECTS = 20;
const MAX_STEPS = 20;

export const sanitizeProjects = (raw: unknown): ProjectMap =>
  cleanMap(raw, KEY, MAX_PROJECTS, (v) => {
    const at = isObject(v) ? isoTime(v.at) : '';
    if (!isObject(v) || !at || typeof v.code !== 'string') return null;
    const step = whole(v.step, 0, MAX_STEPS);
    return { step, best: Math.max(step, whole(v.best, 0, MAX_STEPS)), code: v.code.slice(0, PROJECT_CODE_LIMIT), at };
  });

/** Bước đang làm phải khớp với code nên hai phần đó luôn lấy cùng một bản, là bản lưu sau */
export const mergeProjects = (saved: ProjectMap, incoming: ProjectMap): ProjectMap =>
  mergeMaps(saved, incoming, (x, y) => ({ ...(x.at > y.at ? x : y), best: Math.max(x.best, y.best) }));

/** Số dự án đã từng làm xong */
export const finishedProjects = (projects: ProjectMap): number =>
  PROJECT_LIST.filter((p) => (projects[p.id]?.best ?? 0) >= p.steps).length;

/** Dự án đang làm dở, bài mới đụng tới gần nhất đứng đầu */
export function openProjects(projects: ProjectMap): Array<ProjectInfo & { work: ProjectWork }> {
  return PROJECT_LIST.flatMap((p) => {
    const work: ProjectWork | undefined = projects[p.id];
    return work && work.step < p.steps && (work.step > 0 || work.code.trim() !== '') ? [{ ...p, work }] : [];
  }).sort((a, b) => (a.work.at < b.work.at ? 1 : -1));
}
