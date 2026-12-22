import { ALL_SYSTEM_BANK_ITEMS, SYSTEM_BANK_BY_UNIT } from '../src/data/bank/index.ts';
import { CONCEPT_LABELS } from '../src/data/curriculum/conceptLabels.ts';
import { CURRICULUM_UNITS } from '../src/data/curriculum/index.ts';
import { PLAYGROUND_SAMPLES } from '../src/data/curriculum/playgroundSamples.ts';
import { UNIT_IDS } from '../src/data/curriculum/unitIds.ts';
import {
  findBankProblems,
  findCrossCheckProblems,
  findPythonProblems,
  findStructureProblems,
  runPythonBatch,
} from './curriculumChecks.ts';
import { findTestGaps, loadCodeItems, loadLinkedItems } from './testCoverage.ts';

const problems = findStructureProblems(CURRICULUM_UNITS, CONCEPT_LABELS);
if (CURRICULUM_UNITS.map((u) => u.id).join() !== UNIT_IDS.join()) {
  problems.push('Danh sách Unit không khớp unitIds.ts');
}
problems.push(...findBankProblems(SYSTEM_BANK_BY_UNIT, CURRICULUM_UNITS, CONCEPT_LABELS));

const linked = await loadLinkedItems();
const python = findPythonProblems(CURRICULUM_UNITS, [...ALL_SYSTEM_BANK_ITEMS, ...linked]);
problems.push(...python.problems);

const crossBank = findCrossCheckProblems(ALL_SYSTEM_BANK_ITEMS);
const crossLinked = findCrossCheckProblems(linked, 1);
problems.push(...crossBank.problems, ...crossLinked.problems);

const codeItems = await loadCodeItems();
problems.push(...(await findTestGaps(codeItems)));

runPythonBatch(PLAYGROUND_SAMPLES.map((s) => ({ code: s.code, stdin: s.stdin, ioFile: s.ioFile }))).forEach((r, i) => {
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
    `${nodes.length} chặng, ${nodes.flatMap((n) => n.exercises).length} câu + ${ALL_SYSTEM_BANK_ITEMS.length} bài Kho + ${linked.length} bài Đội tuyển và VNOI. ` +
    `Đã chạy ${python.programs} chương trình Python (đối chiếu ${crossBank.checked + crossLinked.checked} bài với lời giải thứ hai), ` +
    `bộ test của ${codeItems.length} bài viết code đã bao hết điều kiện của đề.`,
);
