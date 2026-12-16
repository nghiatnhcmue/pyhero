import { CONCEPT_LABELS } from '../src/data/curriculum/conceptLabels.ts';
import { CURRICULUM_UNITS } from '../src/data/curriculum/index.ts';
import { PLAYGROUND_SAMPLES } from '../src/data/curriculum/playgroundSamples.ts';
import { UNIT_IDS } from '../src/data/curriculum/unitIds.ts';
import { findPythonProblems, findStructureProblems, runPythonBatch } from './curriculumChecks.ts';

const problems = findStructureProblems(CURRICULUM_UNITS, CONCEPT_LABELS);
if (CURRICULUM_UNITS.map((u) => u.id).join() !== UNIT_IDS.join()) {
  problems.push('Danh sách Unit không khớp unitIds.ts');
}

const python = findPythonProblems(CURRICULUM_UNITS);
problems.push(...python.problems);

runPythonBatch(PLAYGROUND_SAMPLES.map((s) => ({ code: s.code, stdin: s.stdin }))).forEach((r, i) => {
  if (!r.ok) problems.push(`${PLAYGROUND_SAMPLES[i].id}: mẫu Sân chơi chạy lỗi: ${r.errorRaw}`);
});

if (problems.length > 0) {
  console.error(`❌ Học liệu có ${problems.length} vấn đề:`);
  for (const p of problems) console.error(' -', p);
  process.exit(1);
}

const nodes = CURRICULUM_UNITS.flatMap((u) => u.nodes);
console.log(
  `✅ Học liệu đạt: ${CURRICULUM_UNITS.length} Unit, ${CURRICULUM_UNITS.flatMap((u) => u.handbook).length} thẻ sổ tay, ` +
    `${nodes.length} chặng, ${nodes.flatMap((n) => n.exercises).length} câu. ` +
    `Đã chạy ${python.programs} chương trình Python để đối chiếu.`,
);
