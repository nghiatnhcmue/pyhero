import { useEffect, useState } from 'react';
import type { Exercise } from '../../types/curriculum.ts';
import { loadChunk } from '../chunks.ts';
import { parseStepId, stepExercise } from '../practice/projects.ts';
import { loadBySource } from './loadItems.ts';

type Entry = readonly [id: string, exercise: Exercise];

async function projectSteps(ids: string[]): Promise<Entry[]> {
  const { PROJECTS } = await loadChunk(() => import('../../data/projects/index.ts'));
  return ids.flatMap((id): Entry[] => {
    const at = parseStepId(id);
    const project = PROJECTS.find((p) => p.id === at?.projectId);
    return at && project?.steps[at.step] ? [[id, stepExercise(project, at.step)]] : [];
  });
}

/** Đề bài theo mã, kể cả từng bước của dự án. Nơi nào tải lỗi thì bỏ qua nơi đó. */
export async function loadAskedExercises(ids: string[], token: string): Promise<Map<string, Exercise>> {
  const steps = ids.filter((id) => parseStepId(id));
  const parts = await Promise.allSettled([
    ...loadBySource(ids, token).map(async (source) => (await source).map(([id, item]): Entry => [id, item.exercise])),
    ...(steps.length > 0 ? [projectSteps(steps)] : []),
  ]);
  return new Map(parts.flatMap((part) => (part.status === 'fulfilled' ? part.value : [])));
}

const NONE: ReadonlyMap<string, Exercise> = new Map();

export function useAskedExercises(ids: readonly string[], token: string): ReadonlyMap<string, Exercise> {
  const key = [...new Set(ids)].sort().join(',');
  const [exercises, setExercises] = useState(NONE);
  useEffect(() => {
    if (!key) return;
    let alive = true;
    void loadAskedExercises(key.split(','), token).then((loaded) => {
      if (alive) setExercises(loaded);
    });
    return () => {
      alive = false;
    };
  }, [key, token]);
  return exercises;
}
