/** Luyện đề theo chủ đề: lọc và xếp các bài chấm được của mục Đội tuyển */
import { ORIGINAL_CONTEST_SETS, REAL_CONTEST_SETS, type ContestKind } from '../../data/contest/index.ts';
import { ITEM_TOPICS } from '../../data/contest/topics.ts';
import type { ExerciseLevel } from '../../types/curriculum.ts';
import type { LearningProgress } from '../engine/learningState.ts';
import { fold } from '../text.ts';

export interface TopicProblem {
  id: string;
  name: string;
  /** Lấy từ bộ đề nào, bài thứ mấy */
  source: string;
  level: ExerciseLevel;
  topics: string[];
  words: string;
}

/** Cùng mức thì đề cấp tỉnh thường dễ hơn đề quốc gia và ICPC */
const KIND_ORDER: ContestKind[] = ['tinh', 'tre', 'tu-luyen', 'khu-vuc', 'sinh-vien', 'truc-tuyen', 'quoc-gia', 'icpc'];

/** Mọi bài chấm được, dễ trước khó sau. Trong một bộ đề thì bài đứng trước thường dễ hơn. */
export const TOPIC_PROBLEMS: readonly TopicProblem[] = [...ORIGINAL_CONTEST_SETS, ...REAL_CONTEST_SETS]
  .flatMap((set) =>
    set.problems.flatMap((p, place) => {
      const saved = p.itemId ? ITEM_TOPICS[p.itemId] : undefined;
      if (!p.itemId || !saved) return [];
      const [level, ...topics] = saved;
      const problem: TopicProblem = {
        id: p.itemId,
        name: p.name,
        source: `${set.title}, ${/^bài/i.test(p.label) ? p.label.toLowerCase() : `bài ${p.label}`}`,
        level,
        topics,
        words: fold(`${p.name} ${set.title}`),
      };
      return [{ problem, order: [level, KIND_ORDER.indexOf(set.kind), place] }];
    }),
  )
  .sort((a, b) => a.order.map((n, i) => n - b.order[i]).find((d) => d !== 0) ?? 0)
  .map(({ problem }) => problem);

export const inTopic = (topicId: string | null): TopicProblem[] =>
  TOPIC_PROBLEMS.filter((p) => topicId === null || p.topics.includes(topicId));

export type ProblemStatus = 'todo' | 'trying' | 'passed';

export function problemStatus(id: string, results: LearningProgress['itemResults']): ProblemStatus {
  const result = results[id];
  if (!result) return 'todo';
  return result.passed ? 'passed' : 'trying';
}

export interface ProblemFilter {
  level: ExerciseLevel | null;
  status: ProblemStatus | null;
  query: string;
}

export function filterProblems(
  problems: readonly TopicProblem[],
  { level, status, query }: ProblemFilter,
  results: LearningProgress['itemResults'],
): TopicProblem[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  return problems.filter(
    (p) =>
      (level === null || p.level === level) &&
      (status === null || problemStatus(p.id, results) === status) &&
      words.every((w) => p.words.includes(w)),
  );
}
