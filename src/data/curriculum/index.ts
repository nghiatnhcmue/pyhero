import type { CurriculumUnit, Exercise, LessonNode } from '../../types/curriculum.ts';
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
];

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
  // Mở khóa Unit tiếp theo khi đã hoàn thành ít nhất 3/5 chặng hoặc đã vượt Ải Boss của Unit trước
  const prevCompletedCount = prevUnit.nodes.filter((n) => Boolean(completedNodes[n.id])).length;
  const prevBossPassed = Boolean(completedNodes[prevUnit.nodes[4].id]);
  return prevBossPassed || prevCompletedCount >= 3;
}

export function isNodeUnlocked(
  unit: CurriculumUnit,
  nodeIndex: number,
  unitUnlocked: boolean,
  completedNodes: Record<string, unknown>,
): boolean {
  if (!unitUnlocked) return false;
  if (nodeIndex === 0) return true;
  const prevNode = unit.nodes[nodeIndex - 1];
  return Boolean(prevNode && completedNodes[prevNode.id]);
}
