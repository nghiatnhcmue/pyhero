import type { Exercise, ExerciseLevel } from '../../types/curriculum.ts';
import type { UNIT_IDS } from '../curriculum/unitIds.ts';

export type UnitId = (typeof UNIT_IDS)[number];
import { exerciseLevel, getExerciseById } from '../curriculum/index.ts';
import { bank1 } from './bank1.ts';
import { bank2 } from './bank2.ts';
import { bank3 } from './bank3.ts';
import { bank4 } from './bank4.ts';
import { bank5 } from './bank5.ts';
import { bank6 } from './bank6.ts';
import { bank7 } from './bank7.ts';
import { bank8 } from './bank8.ts';
import { bank9 } from './bank9.ts';
import { bank10 } from './bank10.ts';
import { bank11 } from './bank11.ts';
import { bank12 } from './bank12.ts';
import { bank13 } from './bank13.ts';
import { bank14 } from './bank14.ts';
import { bank15 } from './bank15.ts';
import { bank16 } from './bank16.ts';
import { bank17 } from './bank17.ts';
import { bank18 } from './bank18.ts';
import { bank19 } from './bank19.ts';
import { bank20 } from './bank20.ts';
import { bank21 } from './bank21.ts';
import { bank22 } from './bank22.ts';
import { bank23 } from './bank23.ts';

export interface ResolvedBankItem {
  id: string;
  unitId: UnitId;
  level: ExerciseLevel;
  authorName: string;
  isSystem: true;
  exercise: Exercise;
}

export const SYSTEM_BANK_BY_UNIT: Record<UnitId, Exercise[]> = {
  'unit-1': bank1,
  'unit-2': bank2,
  'unit-3': bank3,
  'unit-4': bank4,
  'unit-5': bank5,
  'unit-6': bank6,
  'unit-7': bank7,
  'unit-8': bank8,
  'unit-9': bank9,
  'unit-10': bank10,
  'unit-11': bank11,
  'unit-12': bank12,
  'unit-13': bank13,
  'unit-14': bank14,
  'unit-15': bank15,
  'unit-16': bank16,
  'unit-17': bank17,
  'unit-18': bank18,
  'unit-19': bank19,
  'unit-20': bank20,
  'unit-21': bank21,
  'unit-22': bank22,
  'unit-23': bank23,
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
