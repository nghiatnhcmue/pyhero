/** Kiểm tra đầu vào: hỏi khoảng 10 câu để biết nên bắt đầu học từ Unit nào */
import { TOTAL_UNITS_COUNT } from '../../data/curriculum/unitIds.ts';
import type { Rng } from '../engine/shuffle.ts';
import { freshFirst, gameQuestions, lessonItems, shuffleOptions, type GameQuestion } from '../games/questions.ts';

export type PlacementAnswer = 'right' | 'wrong' | 'unknown';

export interface PlacementAsk {
  /** Số thứ tự Unit của câu hỏi */
  unit: number;
  answer: PlacementAnswer;
}

export const MAX_ASKS = 12;
/** Người mới bấm "chưa học" liên tiếp thì vài câu là đủ kết luận */
const MIN_ASKS = 4;
/** Chắc tới mức này thì dừng hỏi */
const SURE = 0.8;
/** Chỉ coi là đã biết một Unit khi khả năng biết đủ cao: học lại một ít vẫn hơn là hụt kiến thức */
const KNOWN = 0.6;
/** Trước khi hỏi, càng về sau lộ trình càng ít người đã biết. Nhờ vậy câu đầu tiên rơi vào các Unit đầu. */
const FEWER_EACH_UNIT = 0.88;
/** Hỏi đi hỏi lại một Unit thì nhàm, nên ưu tiên Unit bên cạnh */
const REPEAT_COST = 0.1;

/** Khả năng gặp câu trả lời này ở người đã biết và người chưa biết Unit. Chưa biết vẫn đoán trúng được một phần tư. */
const CHANCE: Record<PlacementAnswer, { known: number; unknown: number }> = {
  right: { known: 0.88, unknown: 0.25 },
  wrong: { known: 0.1, unknown: 0.45 },
  unknown: { known: 0.02, unknown: 0.3 },
};

/** Phần tử thứ k là khả năng người này đã biết đúng k Unit đầu */
function beliefAfter(asks: readonly PlacementAsk[]): number[] {
  const weights = Array.from({ length: TOTAL_UNITS_COUNT + 1 }, (_, known) =>
    asks.reduce(
      (w, { unit, answer }) => w * (known >= unit ? CHANCE[answer].known : CHANCE[answer].unknown),
      FEWER_EACH_UNIT ** known,
    ),
  );
  const sum = weights.reduce((a, b) => a + b, 0);
  return weights.map((w) => w / sum);
}

export type PlacementStep = { ask: number } | { startAt: number };

/** Hỏi tiếp ở Unit nào, hoặc đã đủ để gợi ý chỗ bắt đầu. startAt lớn hơn số Unit nghĩa là đã nắm cả lộ trình. */
export function placementStep(asks: readonly PlacementAsk[]): PlacementStep {
  const belief = beliefAfter(asks);
  const units = Array.from({ length: TOTAL_UNITS_COUNT }, (_, i) => i + 1);
  const knows = (unit: number) => belief.slice(unit).reduce((a, b) => a + b, 0);

  if (asks.length >= MAX_ASKS || (asks.length >= MIN_ASKS && Math.max(...belief) >= SURE)) {
    return { startAt: units.filter((unit) => knows(unit) >= KNOWN).length + 1 };
  }
  // Hỏi chỗ còn phân vân nhất: khả năng biết gần một nửa
  const doubt = (unit: number) =>
    Math.abs(knows(unit) - 0.5) + REPEAT_COST * asks.filter((ask) => ask.unit === unit).length;
  return { ask: units.reduce((best, unit) => (doubt(unit) < doubt(best) ? unit : best)) };
}

/** Một câu trắc nghiệm mức vừa của Unit, chưa hỏi trong lượt này. Lấy trong bài học nên không phải tải gì thêm. */
export function placementQuestion(unit: number, askedIds: readonly string[], rng: Rng = Math.random): GameQuestion {
  const questions = gameQuestions(lessonItems(`unit-${unit}`)).filter((q) => !askedIds.includes(q.id));
  const [question] = freshFirst(questions, rng).sort((a, b) => Math.abs(a.level - 2) - Math.abs(b.level - 2));
  return shuffleOptions(question, rng);
}
