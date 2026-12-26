/** Tìm câu gần giống câu vừa làm sai, và thẻ lý thuyết nói đúng chỗ sai. So bằng lệnh Python trong code và cụm từ trong lời văn. */
import { itemPlace } from '../../data/curriculum/unitIds.ts';
import type { CurriculumUnit, Exercise } from '../../types/curriculum.ts';
import { shuffled, type Rng } from '../engine/shuffle.ts';
import type { PoolItem } from '../games/questions.ts';
import { fold } from '../text.ts';
import type { DoneItems } from './sets.ts';

/** Tên hàm, tên phương thức, từ khóa, phép toán, cắt chuỗi và f-string */
const COMMANDS =
  /[a-z_]{2,}(?=\()|\.[a-z_]+|\b(?:for|while|if|elif|else|in|not|and|or|def|return|import|try|except|break|continue|lambda|with|global|yield)\b|[-+*/%!=<>]=|\/\/|\*\*|%|\[[^\]]*:[^\]]*\]|f["']/g;

/** Dấu hiệu nhận ra một câu hỏi hay một thẻ: các lệnh dùng trong code và từng cặp tiếng liền nhau trong lời văn */
function traitsOf(code: string, text: string): Set<string> {
  const commands = Array.from(code.matchAll(COMMANDS), ([command]) => (command.startsWith('[') ? '[:]' : command));
  const words = fold(text).split(/[^a-z0-9_]+/).filter((word) => word.length > 1);
  return new Set([...commands, ...words.slice(1).map((word, i) => `${words[i]} ${word}`)]);
}

/** Mọi đoạn code xuất hiện trong câu hỏi, kể cả các phương án */
function codeIn(ex: Exercise): string {
  switch (ex.type) {
    case 'fill_blank_choice':
      return [ex.codeTemplate, ...ex.options].join('\n');
    case 'predict_output':
    case 'multiple_choice':
      return [ex.code ?? '', ...ex.options].join('\n');
    case 'fix_bug':
      return [...ex.buggyLines, ...ex.fixOptions].join('\n');
    case 'parsons_order':
      return ex.linesPool.map((line) => line.text).join('\n');
    case 'token_build':
      return ex.tokenBank.join(' ');
    case 'code_boss':
      return ex.solutionCode;
  }
}

const questionTraits = (ex: Exercise): Set<string> => traitsOf(codeIn(ex), `${ex.prompt} ${ex.explanationVi}`);

/** Mức giống nhau của từng mục với câu hỏi: dấu hiệu chung càng ít gặp trong nhóm thì càng đáng kể */
function likeness(asked: Set<string>, group: ReadonlyArray<Set<string>>): number[] {
  const seen = new Map<string, number>();
  for (const traits of group) for (const trait of traits) seen.set(trait, (seen.get(trait) ?? 0) + 1);
  return group.map((traits) =>
    [...asked].reduce((sum, trait) => sum + (traits.has(trait) ? Math.log(group.length / seen.get(trait)! + 0.2) : 0), 0),
  );
}

export const SIMILAR_SIZE = 5;
const SAME_KIND = 1;
/** Câu đã làm đúng rồi chỉ được chọn lại khi giống hơn hẳn các câu chưa làm */
const ALREADY_DONE = 4;

/** Các câu nhanh trong Kho, cùng Unit và gần giống các câu vừa sai nhất. Câu sai nào cũng được góp phần. */
export function similarItems(
  wrong: readonly Exercise[],
  pool: readonly PoolItem[],
  done: DoneItems,
  count = SIMILAR_SIZE,
  rng: Rng = Math.random,
): PoolItem[] {
  const wrongIds = new Set(wrong.map((ex) => ex.id));
  const unitOf = (ex: Exercise) => itemPlace(ex.id)?.unitId ?? '';
  const units = new Set(wrong.map(unitOf));
  const quick = pool.filter(({ exercise, unitId }) => units.has(unitId) && exercise.type !== 'code_boss' && !wrongIds.has(exercise.id));
  const candidates = shuffled(quick, rng).map((item) => ({ item, traits: questionTraits(item.exercise) }));
  const ranked = wrong.map((ex) => {
    const group = candidates.filter(({ item }) => item.unitId === unitOf(ex));
    const alike = likeness(questionTraits(ex), group.map(({ traits }) => traits));
    return group
      .map(({ item }, i) => ({
        item,
        score: alike[i] + (item.exercise.type === ex.type ? SAME_KIND : 0) - (done[item.exercise.id]?.passed ? ALREADY_DONE : 0),
      }))
      .sort((a, b) => b.score - a.score)
      .map(({ item }) => item);
  });
  const picked = new Set<PoolItem>();
  for (let round = 0; picked.size < count && ranked.some((list) => round < list.length); round++) {
    for (const list of ranked) if (picked.size < count && round < list.length) picked.add(list[round]);
  }
  return [...picked].sort((a, b) => a.level - b.level);
}

const CLOSEST_CARDS = 2;

/** Các thẻ lý thuyết sát với câu hỏi nhất, để mở Sổ tay là thấy ngay phần cần đọc lại */
export function closestCardIds(ex: Exercise, unit: CurriculumUnit): string[] {
  const alike = likeness(
    questionTraits(ex),
    unit.handbook.map((card) => traitsOf(card.code, `${card.title} ${card.explanation} ${card.tip ?? ''}`)),
  );
  // Câu trong chặng học luôn dựa vào các thẻ mở đầu của chặng đó
  const nodeId = itemPlace(ex.id)?.nodeId;
  const taught = unit.nodes.find((node) => node.id === nodeId)?.introCardIds ?? [];
  const isTaught = (id: string) => Number(taught.includes(id));
  return unit.handbook
    .map((card, i) => ({ id: card.id, score: alike[i] }))
    .sort((a, b) => isTaught(b.id) - isTaught(a.id) || b.score - a.score)
    .slice(0, CLOSEST_CARDS)
    .map(({ id }) => id);
}
