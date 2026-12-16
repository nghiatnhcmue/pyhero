import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getExerciseById } from '../src/data/curriculum/index.ts';
import { MASCOTS, MASCOT_GUILDS, resolveMascot } from '../src/data/mascots.ts';
import {
  HEART_REGEN_MS,
  MAX_HEARTS,
  applyPassiveHeartRegen,
  calculateLessonXp,
  enqueueMistakeForRetry,
  getHeroRank,
  gradeExercise,
} from '../src/lib/engine/grader.ts';
import { translateTracebackVi } from '../src/lib/pyodide/translateTracebackVi.ts';

describe('PyHero Grader & Engine', () => {
  it('grades fill_blank_choice (1 and 2 blanks)', () => {
    const ex1 = getExerciseById('u1-n1-e1')!.exercise;
    expect(gradeExercise(ex1, { type: 'fill_blank_choice', selected: ['='] }).correct).toBe(true);
    expect(gradeExercise(ex1, { type: 'fill_blank_choice', selected: ['=='] }).correct).toBe(false);

    const ex2 = getExerciseById('u1-n3-e4')!.exercise;
    expect(gradeExercise(ex2, { type: 'fill_blank_choice', selected: ['end', 'print'] }).correct).toBe(true);
    expect(gradeExercise(ex2, { type: 'fill_blank_choice', selected: ['print', 'end'] }).correct).toBe(false);
  });

  it('grades predict_output, fix_bug, token_build', () => {
    const predict = getExerciseById('u1-n1-e3')!.exercise;
    expect(gradeExercise(predict, { type: 'predict_output', selectedIndex: 1 }).correct).toBe(true);
    expect(gradeExercise(predict, { type: 'predict_output', selectedIndex: 0 }).correct).toBe(false);

    const fixBug = getExerciseById('u1-n3-e1')!.exercise;
    expect(gradeExercise(fixBug, { type: 'fix_bug', selectedFixIndex: 0 }).correct).toBe(true);
    expect(gradeExercise(fixBug, { type: 'fix_bug', selectedFixIndex: 2 }).correct).toBe(false);

    const tokenBuild = getExerciseById('u1-n1-e4')!.exercise;
    expect(gradeExercise(tokenBuild, { type: 'token_build', tokens: ['lop', '=', '"10A1"'] }).correct).toBe(true);
    expect(gradeExercise(tokenBuild, { type: 'token_build', tokens: ['lop', '==', '"10A1"'] }).correct).toBe(false);
  });

  it('grades parsons_order including strict indentation check', () => {
    const parsons = getExerciseById('u3-n2-e1')!.exercise;
    expect(
      gradeExercise(parsons, {
        type: 'parsons_order',
        lines: [
          { id: 'r1', indent: 0 },
          { id: 'r2', indent: 1 },
          { id: 'r3', indent: 0 },
          { id: 'r4', indent: 1 },
        ],
      }).correct,
    ).toBe(true);

    // Sai mức thụt lề phải chấm sai
    expect(
      gradeExercise(parsons, {
        type: 'parsons_order',
        lines: [
          { id: 'r1', indent: 0 },
          { id: 'r2', indent: 0 },
          { id: 'r3', indent: 0 },
          { id: 'r4', indent: 1 },
        ],
      }).correct,
    ).toBe(false);
  });

  it('enqueues missed exercise once without duplicates ahead', () => {
    const ex1 = getExerciseById('u1-n1-e1')!.exercise;
    const ex2 = getExerciseById('u1-n1-e2')!.exercise;
    const queue = [
      { exercise: ex1, isRetry: false },
      { exercise: ex2, isRetry: false },
    ];
    const once = enqueueMistakeForRetry(queue, 0, ex1);
    expect(once).toHaveLength(3);
    expect(once[2].isRetry).toBe(true);

    const twice = enqueueMistakeForRetry(once, 0, ex1);
    expect(twice).toHaveLength(3);
  });

  it('regenerates hearts passively over 15-minute intervals', () => {
    const nextHeartAt = 1_000_000;
    const afterOne = applyPassiveHeartRegen(3, nextHeartAt, nextHeartAt + 1000);
    expect(afterOne.hearts).toBe(4);
    expect(afterOne.nextHeartAt).not.toBeNull();

    const full = applyPassiveHeartRegen(3, nextHeartAt, nextHeartAt + HEART_REGEN_MS + 1000);
    expect(full.hearts).toBe(MAX_HEARTS);
    expect(full.nextHeartAt).toBeNull();
  });

  it('calculates XP and hero rank accurately', () => {
    expect(calculateLessonXp(20, 100, 4)).toBe(36);
    expect(getHeroRank(0).title).toBe('Tân binh Python');
    expect(getHeroRank(1500).title).toBe('Anh hùng PyHero');
  });

  it('translates common Python tracebacks to Vietnamese', () => {
    expect(translateTracebackVi("SyntaxError: expected ':' (line 2)").exceptionType).toBe('SyntaxError');
    expect(translateTracebackVi("NameError: name 'Print' is not defined").suggestionVi).toContain('print()');
    expect(translateTracebackVi('IndentationError: expected an indented block').exceptionType).toBe('IndentationError');
    expect(translateTracebackVi('ZeroDivisionError: division by zero').exceptionType).toBe('ZeroDivisionError');
    expect(translateTracebackVi('TimeoutError: Chương trình chạy quá 3.5 giây').exceptionType).toBe('TimeoutError');
  });

  it('defines all 50 named mascots across 5 guilds with valid assets on disk', () => {
    expect(MASCOTS).toHaveLength(50);
    expect(new Set(MASCOTS.map((m) => m.id)).size).toBe(50);
    expect(new Set(MASCOTS.map((m) => m.name)).size).toBe(50);
    expect(MASCOT_GUILDS).toHaveLength(5);
    for (const guild of MASCOT_GUILDS) {
      expect(MASCOTS.filter((m) => m.guild === guild.id)).toHaveLength(10);
    }
    for (const mascot of MASCOTS) {
      const diskPath = path.resolve(process.cwd(), 'public', mascot.imageSrc.replace(/^\//, ''));
      expect(fs.existsSync(diskPath), `Missing mascot asset: ${diskPath}`).toBe(true);
    }
    expect(resolveMascot('capu').name).toBe('Capu');
    expect(resolveMascot('suu').id).toBe('thietnguu');
    expect(resolveMascot('mao').id).toBe('mochi');
    expect(resolveMascot('🐉').id).toBe('longvu');
    expect(resolveMascot('unknown').id).toBe('bibi');
  });
});
