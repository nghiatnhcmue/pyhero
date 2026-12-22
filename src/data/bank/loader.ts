import type { Exercise, ExerciseLevel } from '../../types/curriculum.ts';
import type { UNIT_IDS } from '../curriculum/unitIds.ts';
import { exerciseLevel, getExerciseById } from '../curriculum/index.ts';
import { loadChunk } from '../../lib/chunks.ts';

export type UnitId = (typeof UNIT_IDS)[number];

export interface ResolvedBankItem {
  id: string;
  unitId: UnitId;
  level: ExerciseLevel;
  authorName: string;
  isSystem: true;
  exercise: Exercise;
}

const BANK_LOADERS: Record<UnitId, () => Promise<Exercise[]>> = {
  'unit-1': async () => {
    const [{ bank1 }, { bank1b }] = await Promise.all([import('./bank1.ts'), import('./bank1b.ts')]);
    return [...bank1, ...bank1b];
  },
  'unit-2': async () => {
    const [{ bank2 }, { bank2b }] = await Promise.all([import('./bank2.ts'), import('./bank2b.ts')]);
    return [...bank2, ...bank2b];
  },
  'unit-3': async () => {
    const [{ bank3 }, { bank3b }] = await Promise.all([import('./bank3.ts'), import('./bank3b.ts')]);
    return [...bank3, ...bank3b];
  },
  'unit-4': async () => {
    const [{ bank4 }, { bank4b }] = await Promise.all([import('./bank4.ts'), import('./bank4b.ts')]);
    return [...bank4, ...bank4b];
  },
  'unit-5': async () => {
    const [{ bank5 }, { bank5b }] = await Promise.all([import('./bank5.ts'), import('./bank5b.ts')]);
    return [...bank5, ...bank5b];
  },
  'unit-6': async () => {
    const [{ bank6 }, { bank6b }] = await Promise.all([import('./bank6.ts'), import('./bank6b.ts')]);
    return [...bank6, ...bank6b];
  },
  'unit-7': async () => {
    const [{ bank7 }, { bank7b }] = await Promise.all([import('./bank7.ts'), import('./bank7b.ts')]);
    return [...bank7, ...bank7b];
  },
  'unit-8': async () => {
    const [{ bank8 }, { bank8b }] = await Promise.all([import('./bank8.ts'), import('./bank8b.ts')]);
    return [...bank8, ...bank8b];
  },
  'unit-9': async () => {
    const [{ bank9 }, { bank9b }] = await Promise.all([import('./bank9.ts'), import('./bank9b.ts')]);
    return [...bank9, ...bank9b];
  },
  'unit-10': async () => {
    const [{ bank10 }, { bank10b }] = await Promise.all([import('./bank10.ts'), import('./bank10b.ts')]);
    return [...bank10, ...bank10b];
  },
  'unit-11': async () => {
    const [{ bank11 }, { bank11b }] = await Promise.all([import('./bank11.ts'), import('./bank11b.ts')]);
    return [...bank11, ...bank11b];
  },
  'unit-12': async () => {
    const [{ bank12 }, { bank12b }] = await Promise.all([import('./bank12.ts'), import('./bank12b.ts')]);
    return [...bank12, ...bank12b];
  },
  'unit-13': async () => {
    const [{ bank13 }, { bank13b }] = await Promise.all([import('./bank13.ts'), import('./bank13b.ts')]);
    return [...bank13, ...bank13b];
  },
  'unit-14': async () => {
    const [{ bank14 }, { bank14b }] = await Promise.all([import('./bank14.ts'), import('./bank14b.ts')]);
    return [...bank14, ...bank14b];
  },
  'unit-15': async () => {
    const [{ bank15 }, { bank15b }] = await Promise.all([import('./bank15.ts'), import('./bank15b.ts')]);
    return [...bank15, ...bank15b];
  },
  'unit-16': async () => {
    const [{ bank16 }, { bank16b }] = await Promise.all([import('./bank16.ts'), import('./bank16b.ts')]);
    return [...bank16, ...bank16b];
  },
  'unit-17': async () => {
    const [{ bank17 }, { bank17b }] = await Promise.all([import('./bank17.ts'), import('./bank17b.ts')]);
    return [...bank17, ...bank17b];
  },
  'unit-18': async () => {
    const [{ bank18 }, { bank18b }] = await Promise.all([import('./bank18.ts'), import('./bank18b.ts')]);
    return [...bank18, ...bank18b];
  },
  'unit-19': async () => {
    const [{ bank19 }, { bank19b }] = await Promise.all([import('./bank19.ts'), import('./bank19b.ts')]);
    return [...bank19, ...bank19b];
  },
  'unit-20': async () => {
    const [{ bank20 }, { bank20b }] = await Promise.all([import('./bank20.ts'), import('./bank20b.ts')]);
    return [...bank20, ...bank20b];
  },
  'unit-21': async () => {
    const [{ bank21 }, { bank21b }] = await Promise.all([import('./bank21.ts'), import('./bank21b.ts')]);
    return [...bank21, ...bank21b];
  },
  'unit-22': async () => {
    const [{ bank22 }, { bank22b }] = await Promise.all([import('./bank22.ts'), import('./bank22b.ts')]);
    return [...bank22, ...bank22b];
  },
  'unit-23': async () => {
    const [{ bank23 }, { bank23b }] = await Promise.all([import('./bank23.ts'), import('./bank23b.ts')]);
    return [...bank23, ...bank23b];
  },
};

const unitCache = new Map<string, ResolvedBankItem[]>();
const unitPromises = new Map<string, Promise<ResolvedBankItem[]>>();
const itemCache = new Map<string, ResolvedBankItem>();

function toCurriculumResolvedItem(id: string): ResolvedBankItem | undefined {
  const inCurriculum = getExerciseById(id);
  if (!inCurriculum) return undefined;
  return {
    id: inCurriculum.exercise.id,
    unitId: inCurriculum.unit.id as UnitId,
    level: exerciseLevel(inCurriculum.exercise, inCurriculum.node.kind),
    authorName: 'Hệ thống PyHero',
    isSystem: true,
    exercise: inCurriculum.exercise,
  };
}

/** Tách mã Unit từ mã bài trong Kho (VD: `b12-45` -> `'unit-12'`). */
export function extractBankUnitId(itemId: string): UnitId | undefined {
  const m = itemId.match(/^b([1-9]|1\d|2[0-3])-\d{2}$/);
  return m ? (`unit-${m[1]}` as UnitId) : undefined;
}

/** Trả về ngay danh sách bài tập của Unit nếu chunk đã được tải vào bộ nhớ đệm. */
export function getCachedSystemBankForUnit(unitId: string): ResolvedBankItem[] | undefined {
  return unitCache.get(unitId);
}

/** Trả về ngay bài tập nếu đã có trong cache hoặc thuộc lộ trình học chính. */
export function getCachedSystemItemById(id: string): ResolvedBankItem | undefined {
  return itemCache.get(id) ?? toCurriculumResolvedItem(id);
}

/** Tải theo yêu cầu (lazy-load) toàn bộ bài tập hệ thống của một Unit. */
export async function loadSystemBankForUnit(unitId: UnitId | string): Promise<ResolvedBankItem[]> {
  const cached = unitCache.get(unitId);
  if (cached) return cached;

  const loader = BANK_LOADERS[unitId as UnitId];
  if (!loader) return [];

  let inflight = unitPromises.get(unitId);
  if (!inflight) {
    inflight = loadChunk(loader)
      .then((exercises) => {
        const resolved: ResolvedBankItem[] = exercises.map((exercise) => {
          const item: ResolvedBankItem = {
            id: exercise.id,
            unitId: unitId as UnitId,
            level: exercise.level ?? 1,
            authorName: 'Hệ thống PyHero',
            isSystem: true,
            exercise,
          };
          itemCache.set(exercise.id, item);
          return item;
        });
        unitCache.set(unitId, resolved);
        return resolved;
      })
      .finally(() => {
        unitPromises.delete(unitId);
      });
    unitPromises.set(unitId, inflight);
  }
  return inflight;
}

/** Tải một bài tập hệ thống theo ID (chỉ nạp đúng chunk Unit tương ứng). */
export async function loadSystemItemById(id: string): Promise<ResolvedBankItem | undefined> {
  const cached = getCachedSystemItemById(id);
  if (cached) return cached;
  const unitId = extractBankUnitId(id);
  if (!unitId) return undefined;
  await loadSystemBankForUnit(unitId);
  return itemCache.get(id);
}

/** Tải song song nhiều bài tập hệ thống, chỉ nạp các chunk Unit thực sự cần thiết. */
export async function loadSystemItemsByIds(ids: string[]): Promise<Map<string, ResolvedBankItem>> {
  const neededUnits = new Set<UnitId>();
  for (const id of ids) {
    if (itemCache.has(id)) continue;
    const unitId = extractBankUnitId(id);
    if (unitId && !unitCache.has(unitId)) {
      neededUnits.add(unitId);
    }
  }
  if (neededUnits.size > 0) {
    await Promise.all([...neededUnits].map((u) => loadSystemBankForUnit(u)));
  }
  const out = new Map<string, ResolvedBankItem>();
  for (const id of ids) {
    const item = getCachedSystemItemById(id);
    if (item) out.set(id, item);
  }
  return out;
}
