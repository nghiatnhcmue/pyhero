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
    const [{ bank1 }, { bank1b }, { bank1c }] = await Promise.all([
      import('./bank1.ts'),
      import('./bank1b.ts'),
      import('./bank1c.ts'),
    ]);
    return [...bank1, ...bank1b, ...bank1c];
  },
  'unit-2': async () => {
    const [{ bank2 }, { bank2b }, { bank2c }] = await Promise.all([
      import('./bank2.ts'),
      import('./bank2b.ts'),
      import('./bank2c.ts'),
    ]);
    return [...bank2, ...bank2b, ...bank2c];
  },
  'unit-3': async () => {
    const [{ bank3 }, { bank3b }, { bank3c }] = await Promise.all([
      import('./bank3.ts'),
      import('./bank3b.ts'),
      import('./bank3c.ts'),
    ]);
    return [...bank3, ...bank3b, ...bank3c];
  },
  'unit-4': async () => {
    const [{ bank4 }, { bank4b }, { bank4c }] = await Promise.all([
      import('./bank4.ts'),
      import('./bank4b.ts'),
      import('./bank4c.ts'),
    ]);
    return [...bank4, ...bank4b, ...bank4c];
  },
  'unit-5': async () => {
    const [{ bank5 }, { bank5b }, { bank5c }] = await Promise.all([
      import('./bank5.ts'),
      import('./bank5b.ts'),
      import('./bank5c.ts'),
    ]);
    return [...bank5, ...bank5b, ...bank5c];
  },
  'unit-6': async () => {
    const [{ bank6 }, { bank6b }, { bank6c }] = await Promise.all([
      import('./bank6.ts'),
      import('./bank6b.ts'),
      import('./bank6c.ts'),
    ]);
    return [...bank6, ...bank6b, ...bank6c];
  },
  'unit-7': async () => {
    const [{ bank7 }, { bank7b }, { bank7c }] = await Promise.all([
      import('./bank7.ts'),
      import('./bank7b.ts'),
      import('./bank7c.ts'),
    ]);
    return [...bank7, ...bank7b, ...bank7c];
  },
  'unit-8': async () => {
    const [{ bank8 }, { bank8b }, { bank8c }] = await Promise.all([
      import('./bank8.ts'),
      import('./bank8b.ts'),
      import('./bank8c.ts'),
    ]);
    return [...bank8, ...bank8b, ...bank8c];
  },
  'unit-9': async () => {
    const [{ bank9 }, { bank9b }, { bank9c }] = await Promise.all([
      import('./bank9.ts'),
      import('./bank9b.ts'),
      import('./bank9c.ts'),
    ]);
    return [...bank9, ...bank9b, ...bank9c];
  },
  'unit-10': async () => {
    const [{ bank10 }, { bank10b }, { bank10c }] = await Promise.all([
      import('./bank10.ts'),
      import('./bank10b.ts'),
      import('./bank10c.ts'),
    ]);
    return [...bank10, ...bank10b, ...bank10c];
  },
  'unit-11': async () => {
    const [{ bank11 }, { bank11b }, { bank11c }] = await Promise.all([
      import('./bank11.ts'),
      import('./bank11b.ts'),
      import('./bank11c.ts'),
    ]);
    return [...bank11, ...bank11b, ...bank11c];
  },
  'unit-12': async () => {
    const [{ bank12 }, { bank12b }, { bank12c }] = await Promise.all([
      import('./bank12.ts'),
      import('./bank12b.ts'),
      import('./bank12c.ts'),
    ]);
    return [...bank12, ...bank12b, ...bank12c];
  },
  'unit-13': async () => {
    const [{ bank13 }, { bank13b }, { bank13c }] = await Promise.all([
      import('./bank13.ts'),
      import('./bank13b.ts'),
      import('./bank13c.ts'),
    ]);
    return [...bank13, ...bank13b, ...bank13c];
  },
  'unit-14': async () => {
    const [{ bank14 }, { bank14b }, { bank14c }] = await Promise.all([
      import('./bank14.ts'),
      import('./bank14b.ts'),
      import('./bank14c.ts'),
    ]);
    return [...bank14, ...bank14b, ...bank14c];
  },
  'unit-15': async () => {
    const [{ bank15 }, { bank15b }, { bank15c }] = await Promise.all([
      import('./bank15.ts'),
      import('./bank15b.ts'),
      import('./bank15c.ts'),
    ]);
    return [...bank15, ...bank15b, ...bank15c];
  },
  'unit-16': async () => {
    const [{ bank16 }, { bank16b }, { bank16c }] = await Promise.all([
      import('./bank16.ts'),
      import('./bank16b.ts'),
      import('./bank16c.ts'),
    ]);
    return [...bank16, ...bank16b, ...bank16c];
  },
  'unit-17': async () => {
    const [{ bank17 }, { bank17b }, { bank17c }] = await Promise.all([
      import('./bank17.ts'),
      import('./bank17b.ts'),
      import('./bank17c.ts'),
    ]);
    return [...bank17, ...bank17b, ...bank17c];
  },
  'unit-18': async () => {
    const [{ bank18 }, { bank18b }, { bank18c }] = await Promise.all([
      import('./bank18.ts'),
      import('./bank18b.ts'),
      import('./bank18c.ts'),
    ]);
    return [...bank18, ...bank18b, ...bank18c];
  },
  'unit-19': async () => {
    const [{ bank19 }, { bank19b }, { bank19c }] = await Promise.all([
      import('./bank19.ts'),
      import('./bank19b.ts'),
      import('./bank19c.ts'),
    ]);
    return [...bank19, ...bank19b, ...bank19c];
  },
  'unit-20': async () => {
    const [{ bank20 }, { bank20b }, { bank20c }] = await Promise.all([
      import('./bank20.ts'),
      import('./bank20b.ts'),
      import('./bank20c.ts'),
    ]);
    return [...bank20, ...bank20b, ...bank20c];
  },
  'unit-21': async () => {
    const [{ bank21 }, { bank21b }, { bank21c }] = await Promise.all([
      import('./bank21.ts'),
      import('./bank21b.ts'),
      import('./bank21c.ts'),
    ]);
    return [...bank21, ...bank21b, ...bank21c];
  },
  'unit-22': async () => {
    const [{ bank22 }, { bank22b }, { bank22c }] = await Promise.all([
      import('./bank22.ts'),
      import('./bank22b.ts'),
      import('./bank22c.ts'),
    ]);
    return [...bank22, ...bank22b, ...bank22c];
  },
  'unit-23': async () => {
    const [{ bank23 }, { bank23b }, { bank23c }] = await Promise.all([
      import('./bank23.ts'),
      import('./bank23b.ts'),
      import('./bank23c.ts'),
    ]);
    return [...bank23, ...bank23b, ...bank23c];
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
