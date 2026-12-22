import { describe, expect, it } from 'vitest';
import { CURRICULUM_UNITS, requiredNodes } from '../src/data/curriculum/index.ts';
import { requiredNodeIds } from '../src/data/curriculum/unitIds.ts';
import {
  assignmentProgress,
  describeAssignment,
  isDoneLate,
  nextUnitId,
  orderAssignments,
  type AssignmentTarget,
} from '../src/lib/engine/assignments.ts';

const has = (...ids: string[]) => (id: string) => ids.includes(id);
const nothing = () => false;
const target = (over: Partial<AssignmentTarget> = {}): AssignmentTarget => ({ unitIds: ['unit-1'], itemIds: [], requireBoss: true, ...over });
const allOf = (unitId: string, withBoss = true) => requiredNodeIds(unitId, withBoss);

describe('bài thầy cô giao', () => {
  it('các chặng phải học lấy từ danh sách nhẹ, khớp với lộ trình thật', () => {
    for (const unit of CURRICULUM_UNITS) {
      expect(requiredNodeIds(unit.id), unit.id).toEqual(requiredNodes(unit).map((n) => n.id));
      expect(requiredNodeIds(unit.id, false), unit.id).toEqual(requiredNodes(unit).filter((n) => n.kind !== 'boss').map((n) => n.id));
    }
  });

  it('xong cả Unit lẫn bài Kho mới là xong, và chưa xong thì không bao giờ hiện 100%', () => {
    const both = target({ itemIds: ['b1-01'] });
    expect(assignmentProgress(both, has(...allOf('unit-1')), nothing)).toMatchObject({ doneNodes: 5, totalNodes: 5, doneItems: 0, totalItems: 1, pct: 83, finished: false });
    expect(assignmentProgress(both, has(...allOf('unit-1')), has('b1-01'))).toMatchObject({ pct: 100, finished: true });

    const many = target({ unitIds: [], itemIds: Array.from({ length: 300 }, (_, i) => `i${i}`) });
    expect(assignmentProgress(many, nothing, (id) => id !== 'i0')).toMatchObject({ pct: 99, finished: false });
    expect(assignmentProgress(target({ unitIds: [] }), nothing, nothing)).toMatchObject({ pct: 0, finished: false });
  });

  it('không yêu cầu Boss thì bốn chặng đầu là đủ', () => {
    const done = has(...allOf('unit-1', false));
    expect(assignmentProgress(target({ requireBoss: false }), done, nothing).finished).toBe(true);
    expect(assignmentProgress(target(), done, nothing)).toMatchObject({ doneNodes: 4, totalNodes: 5, finished: false });
    expect(nextUnitId(target({ requireBoss: false, unitIds: ['unit-1', 'unit-2'] }), done)).toBe('unit-2');
    expect(nextUnitId(target({ unitIds: ['unit-1', 'unit-2'] }), done)).toBe('unit-1');
    expect(nextUnitId(target({ requireBoss: false }), done)).toBeUndefined();
  });

  it('xếp bài gần hạn lên đầu, rồi bài không hạn, bài đã xong xuống cuối', () => {
    const make = (id: string, dueAt: string | null, unitId = 'unit-2') => ({ id, dueAt, ...target({ unitIds: [unitId] }) });
    const list = [make('không hạn', null), make('đã xong', '2026-01-01', 'unit-1'), make('hạn xa', '2026-03-01'), make('hạn gần', '2026-02-01'), make('không hạn 2', null)];
    expect(orderAssignments(list, has(...allOf('unit-1')), nothing).map((a) => a.id)).toEqual([
      'hạn gần', 'hạn xa', 'không hạn', 'không hạn 2', 'đã xong',
    ]);
  });

  it('cả ngày hạn nộp vẫn là đúng hạn, sang hôm sau mới là muộn', () => {
    // Dựng theo giờ của máy đang xem, vì hạn nộp là ngày ở nơi học sinh sống
    const at = (day: number, hour: number) => new Date(2026, 0, day, hour, 30).toISOString();
    expect(isDoneLate(at(5, 23), '2026-01-05')).toBe(false);
    expect(isDoneLate(at(6, 0), '2026-01-05')).toBe(true);
    expect(isDoneLate(null, '2026-01-05')).toBe(false);
    expect(isDoneLate(at(6, 0), null)).toBe(false);
  });

  it('mô tả ngắn phần phải làm', () => {
    expect(describeAssignment(target({ unitIds: ['unit-1', 'unit-12'], itemIds: ['a', 'b'] }))).toBe('Unit 1, Unit 12 • 2 bài Kho');
    expect(describeAssignment(target())).toBe('Unit 1');
    expect(describeAssignment(target({ unitIds: [], itemIds: ['a'] }))).toBe('1 bài Kho');
  });
});
