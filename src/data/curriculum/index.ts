import type { CurriculumUnit, Exercise, ExerciseLevel, LessonNode, NodeKind } from '../../types/curriculum.ts';
import { unit1 } from './unit1.ts';
import { unit2 } from './unit2.ts';
import { unit3 } from './unit3.ts';
import { unit4 } from './unit4.ts';
import { unit5 } from './unit5.ts';
import { unit6 } from './unit6.ts';
import { unit7 } from './unit7.ts';
import { unit8 } from './unit8.ts';
import { unit9 } from './unit9.ts';
import { unit10 } from './unit10.ts';
import { unit11 } from './unit11.ts';
import { unit12 } from './unit12.ts';
import { unit13 } from './unit13.ts';
import { unit14 } from './unit14.ts';
import { unit15 } from './unit15.ts';
import { unit16 } from './unit16.ts';
import { unit17 } from './unit17.ts';
import { unit18 } from './unit18.ts';
import { unit19 } from './unit19.ts';
import { unit20 } from './unit20.ts';
import { unit21 } from './unit21.ts';
import { unit22 } from './unit22.ts';
import { unit23 } from './unit23.ts';

export const CURRICULUM_UNITS: CurriculumUnit[] = [
  unit1,
  unit2,
  unit3,
  unit4,
  unit5,
  unit6,
  unit7,
  unit8,
  unit9,
  unit10,
  unit11,
  unit12,
  unit13,
  unit14,
  unit15,
  unit16,
  unit17,
  unit18,
  unit19,
  unit20,
  unit21,
  unit22,
  unit23,
];

/** Các phần của bản đồ học */
export const CURRICULUM_PARTS = [
  { title: 'Lập trình Python', firstUnit: 1 },
  { title: 'Cấu trúc dữ liệu & Thuật toán', firstUnit: 11 },
  { title: 'Chuyên đề nâng cao', firstUnit: 18 },
];

const LEVEL_BY_KIND: Record<NodeKind, ExerciseLevel> = {
  concept: 1,
  practice: 2,
  bug_hunter: 2,
  review: 3,
  lab: 3,
  extra: 3,
  boss: 4,
};

export function exerciseLevel(exercise: Exercise, nodeKind: NodeKind): ExerciseLevel {
  return exercise.level ?? LEVEL_BY_KIND[nodeKind];
}

/** Chặng cần xong để coi là đã học xong Unit; Thực hành và Luyện thêm là phần cộng thêm */
export function requiredNodes(unit: CurriculumUnit): LessonNode[] {
  return unit.nodes.filter((n) => n.kind !== 'lab' && n.kind !== 'extra');
}

export const TOTAL_NODES_COUNT = CURRICULUM_UNITS.reduce((acc, u) => acc + u.nodes.length, 0);

export function getUnitById(unitId: string): CurriculumUnit | undefined {
  return CURRICULUM_UNITS.find((u) => u.id === unitId);
}

export function getNodeById(nodeId: string): { unit: CurriculumUnit; node: LessonNode } | undefined {
  for (const unit of CURRICULUM_UNITS) {
    const node = unit.nodes.find((n) => n.id === nodeId);
    if (node) return { unit, node };
  }
  return undefined;
}

export function getExerciseById(
  exerciseId: string,
): { unit: CurriculumUnit; node: LessonNode; exercise: Exercise } | undefined {
  for (const unit of CURRICULUM_UNITS) {
    for (const node of unit.nodes) {
      const exercise = node.exercises.find((e) => e.id === exerciseId);
      if (exercise) return { unit, node, exercise };
    }
  }
  return undefined;
}

export function isUnitUnlocked(
  unitIndex: number,
  completedNodes: Record<string, unknown>,
  unlockedUnitIds: string[],
): boolean {
  if (unitIndex === 0) return true;
  const unit = CURRICULUM_UNITS[unitIndex];
  if (!unit) return false;
  if (unlockedUnitIds.includes(unit.id)) return true;
  const prevUnit = CURRICULUM_UNITS[unitIndex - 1];
  if (!prevUnit) return false;
  // Mở khóa Unit tiếp theo khi đã hoàn thành ít nhất 3 chặng hoặc đã vượt Ải Boss của Unit trước
  const prevCompletedCount = prevUnit.nodes.filter((n) => Boolean(completedNodes[n.id])).length;
  const prevBossPassed = prevUnit.nodes.some((n) => n.kind === 'boss' && completedNodes[n.id]);
  return prevBossPassed || prevCompletedCount >= 3;
}

export function isNodeUnlocked(
  unit: CurriculumUnit,
  nodeIndex: number,
  unitUnlocked: boolean,
  completedNodes: Record<string, unknown>,
): boolean {
  if (!unitUnlocked) return false;
  const node = unit.nodes[nodeIndex];
  if (nodeIndex === 0 || (node && completedNodes[node.id])) return true;
  // Chỉ đòi chặng học chính liền trước: Thực hành và Luyện thêm không chặn đường
  const prevNode = unit.nodes.slice(0, nodeIndex).filter((n) => n.kind !== 'lab' && n.kind !== 'extra').at(-1);
  return Boolean(prevNode && completedNodes[prevNode.id]);
}
