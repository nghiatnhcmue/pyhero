import { describe, expect, it } from 'vitest';
import { findProjectProblems } from '../scripts/projectChecks.ts';
import { findTestGaps, projectExercises } from '../scripts/testCoverage.ts';
import { PROJECTS } from '../src/data/projects/index.ts';
import { PROJECT_LIST } from '../src/data/projects/list.ts';
import {
  dayOf,
  emptyActivity,
  mergeActivity,
  PROJECT_STEP_XP,
  sanitizeActivity,
  saveProject,
  type ActivityState,
} from '../src/lib/engine/activity.ts';
import { badgeCounts } from '../src/lib/engine/badges.ts';
import { clearLearningProgress } from '../src/lib/engine/learningState.ts';
import { finishedProjects, openProjects, PROJECT_CODE_LIMIT } from '../src/lib/engine/projectWork.ts';
import { todayTasks } from '../src/lib/engine/today.ts';
import { stepExercise } from '../src/lib/practice/projects.ts';

const TODAY = '2026-12-25';
const at = (time: string) => new Date(`${TODAY}T${time}:00`).toISOString();
const save = (activity: ActivityState, id: string, step: number, code = 'print(1)', time = '09:00') =>
  saveProject(activity, id, { step, code, at: at(time) }, TODAY);

describe('Nội dung dự án nhỏ', () => {
  it('lời giải mẫu qua mọi test, bước sau không qua được bằng code bước trước', async () => {
    expect(await findProjectProblems()).toEqual([]);
  }, 120_000);

  it('bộ test của mỗi bước bao hết các trường hợp trong đề', async () => {
    expect(await findTestGaps(projectExercises())).toEqual([]);
  }, 120_000);

  it('bước đầu bắt đầu từ khung trống, bước sau lấy lại được code mẫu của bước trước', () => {
    for (const project of PROJECTS) {
      expect(stepExercise(project, 0).starterCode).toBe('');
      expect(stepExercise(project, 1).starterCode).toBe(project.steps[0].code);
    }
  });
});

describe('Lưu bài làm dự án', () => {
  it('mỗi bước chỉ được thưởng một lần, làm lại từ đầu thì không thưởng nữa', () => {
    const draft = save(emptyActivity(), 'guess', 0, 'x = 1');
    expect(draft.xp).toBe(0);
    const first = save(draft.activity, 'guess', 1);
    expect(first.xp).toBe(PROJECT_STEP_XP);
    expect(dayOf(first.activity, TODAY).code).toBe(1);
    const second = save(first.activity, 'guess', 2);
    const again = save(second.activity, 'guess', 0, '');
    expect(again.activity.projects.guess).toMatchObject({ step: 0, best: 2, code: '' });
    const repeated = save(again.activity, 'guess', 1);
    expect(repeated.xp).toBe(0);
    expect(dayOf(repeated.activity, TODAY).code).toBe(2);
    expect(save(save(repeated.activity, 'guess', 2).activity, 'guess', 3).xp).toBe(PROJECT_STEP_XP);
  });

  it('gộp hai máy: lấy trọn bản lưu sau, không mất số bước từng đạt', () => {
    const early = save(save(emptyActivity(), 'maze', 1).activity, 'maze', 3, 'bản cũ', '08:00').activity;
    const late = save(save(emptyActivity(), 'maze', 1).activity, 'maze', 1, 'bản mới', '10:00').activity;
    for (const merged of [mergeActivity(early, late), mergeActivity(late, early)]) {
      expect(merged.projects.maze).toEqual({ step: 1, best: 3, code: 'bản mới', at: at('10:00') });
    }
  });

  it('bỏ dữ liệu sai kiểu, cắt code quá dài', () => {
    const { projects } = sanitizeActivity({
      projects: {
        guess: { step: '2', best: 1, code: 'x'.repeat(PROJECT_CODE_LIMIT + 9), at: at('09:00'), la: 1 },
        trip: { step: 1, code: 'x', at: 'hôm qua' },
        maze: { step: 1, at: at('09:00') },
        '__proto__x y': { step: 1, code: '', at: at('09:00') },
      },
    });
    expect(Object.keys(projects)).toEqual(['guess']);
    expect(projects.guess).toEqual({ step: 2, best: 2, code: 'x'.repeat(PROJECT_CODE_LIMIT), at: at('09:00') });
  });

  it('dự án đang dở được nhắc ở Hôm nay học gì, làm xong thì thôi nhắc và tính vào huy hiệu', () => {
    const { steps } = PROJECT_LIST.find((p) => p.id === 'guess')!;
    let activity = save(emptyActivity(), 'trip', 1, 'a', '08:00').activity;
    activity = save(activity, 'guess', 2, 'b', '09:00').activity;
    expect(openProjects(activity.projects).map((p) => p.id)).toEqual(['guess', 'trip']);
    const task = (day: string) =>
      todayTasks({ ...clearLearningProgress(), activity, unlockedUnitIds: [], dailySize: 7 }, day).find((t) => t.id === 'project');
    expect(task(TODAY)).toMatchObject({ note: `Đang ở bước 3/${steps}`, to: '/practice/project?id=guess', done: true });
    expect(task('2026-12-26')?.done).toBe(false);
    expect(finishedProjects(activity.projects)).toBe(0);

    activity = save(activity, 'guess', steps, 'b', '10:00').activity;
    expect(openProjects(activity.projects).map((p) => p.id)).toEqual(['trip']);
    // Làm lại từ đầu thì dự án vẫn được tính là từng làm xong
    activity = save(activity, 'guess', 0, '', '11:00').activity;
    expect(finishedProjects(activity.projects)).toBe(1);
    expect(badgeCounts({ ...clearLearningProgress(), activity }).project).toBe(1);
    // Mở ra xem rồi thoát thì chưa phải đang làm
    expect(openProjects(activity.projects).map((p) => p.id)).toEqual(['trip']);
  });
});
