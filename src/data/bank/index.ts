import type { Exercise } from '../../types/curriculum.ts';
import { exerciseLevel, getExerciseById } from '../curriculum/index.ts';
import type { ResolvedBankItem, UnitId } from './loader.ts';
import { bank1 } from './bank1.ts';
import { bank1b } from './bank1b.ts';
import { bank2 } from './bank2.ts';
import { bank2b } from './bank2b.ts';
import { bank3 } from './bank3.ts';
import { bank3b } from './bank3b.ts';
import { bank4 } from './bank4.ts';
import { bank4b } from './bank4b.ts';
import { bank5 } from './bank5.ts';
import { bank5b } from './bank5b.ts';
import { bank6 } from './bank6.ts';
import { bank6b } from './bank6b.ts';
import { bank7 } from './bank7.ts';
import { bank7b } from './bank7b.ts';
import { bank8 } from './bank8.ts';
import { bank8b } from './bank8b.ts';
import { bank9 } from './bank9.ts';
import { bank9b } from './bank9b.ts';
import { bank10 } from './bank10.ts';
import { bank10b } from './bank10b.ts';
import { bank11 } from './bank11.ts';
import { bank11b } from './bank11b.ts';
import { bank12 } from './bank12.ts';
import { bank12b } from './bank12b.ts';
import { bank13 } from './bank13.ts';
import { bank13b } from './bank13b.ts';
import { bank14 } from './bank14.ts';
import { bank14b } from './bank14b.ts';
import { bank15 } from './bank15.ts';
import { bank15b } from './bank15b.ts';
import { bank16 } from './bank16.ts';
import { bank16b } from './bank16b.ts';
import { bank17 } from './bank17.ts';
import { bank17b } from './bank17b.ts';
import { bank18 } from './bank18.ts';
import { bank18b } from './bank18b.ts';
import { bank19 } from './bank19.ts';
import { bank19b } from './bank19b.ts';
import { bank20 } from './bank20.ts';
import { bank20b } from './bank20b.ts';
import { bank21 } from './bank21.ts';
import { bank21b } from './bank21b.ts';
import { bank22 } from './bank22.ts';
import { bank22b } from './bank22b.ts';
import { bank23 } from './bank23.ts';
import { bank23b } from './bank23b.ts';

export type { ResolvedBankItem, UnitId };

/**
 * Barrel nạp tĩnh toàn bộ 23 × 60 = 1.380 bài Kho.
 * CHỈ dùng trong script kiểm định & Vitest (Node). Trên giao diện web hãy dùng `./loader.ts` để lazy-load theo Unit.
 */
export const SYSTEM_BANK_BY_UNIT: Record<UnitId, Exercise[]> = {
  'unit-1': [...bank1, ...bank1b],
  'unit-2': [...bank2, ...bank2b],
  'unit-3': [...bank3, ...bank3b],
  'unit-4': [...bank4, ...bank4b],
  'unit-5': [...bank5, ...bank5b],
  'unit-6': [...bank6, ...bank6b],
  'unit-7': [...bank7, ...bank7b],
  'unit-8': [...bank8, ...bank8b],
  'unit-9': [...bank9, ...bank9b],
  'unit-10': [...bank10, ...bank10b],
  'unit-11': [...bank11, ...bank11b],
  'unit-12': [...bank12, ...bank12b],
  'unit-13': [...bank13, ...bank13b],
  'unit-14': [...bank14, ...bank14b],
  'unit-15': [...bank15, ...bank15b],
  'unit-16': [...bank16, ...bank16b],
  'unit-17': [...bank17, ...bank17b],
  'unit-18': [...bank18, ...bank18b],
  'unit-19': [...bank19, ...bank19b],
  'unit-20': [...bank20, ...bank20b],
  'unit-21': [...bank21, ...bank21b],
  'unit-22': [...bank22, ...bank22b],
  'unit-23': [...bank23, ...bank23b],
};

export const ALL_SYSTEM_BANK_ITEMS: Exercise[] = Object.values(SYSTEM_BANK_BY_UNIT).flat();

const BANK_ITEMS_BY_UNIT_RESOLVED: Record<string, ResolvedBankItem[]> = {};
const BANK_ITEM_BY_ID = new Map<string, ResolvedBankItem>();

for (const [unitId, exercises] of Object.entries(SYSTEM_BANK_BY_UNIT) as [UnitId, Exercise[]][]) {
  const resolved: ResolvedBankItem[] = exercises.map((exercise) => {
    const item: ResolvedBankItem = {
      id: exercise.id,
      unitId,
      level: exercise.level ?? 1,
      authorName: 'Hệ thống PyHero',
      isSystem: true,
      exercise,
    };
    BANK_ITEM_BY_ID.set(exercise.id, item);
    return item;
  });
  BANK_ITEMS_BY_UNIT_RESOLVED[unitId] = resolved;
}

/** Trả về danh sách bài tập hệ thống thuộc một Unit (đã chuẩn hóa metadata). */
export function getSystemBankForUnit(unitId: UnitId | string): ResolvedBankItem[] {
  return BANK_ITEMS_BY_UNIT_RESOLVED[unitId] ?? [];
}

/** Tìm một bài tập hệ thống theo ID từ Kho bài tập, dự phòng tìm trong chương trình học chính. */
export function findSystemItemById(id: string): ResolvedBankItem | undefined {
  const direct = BANK_ITEM_BY_ID.get(id);
  if (direct) return direct;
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
