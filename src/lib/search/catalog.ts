/** Mọi thứ tìm được bằng ô tìm nhanh. Tệp này kéo theo nhiều dữ liệu nên chỉ tải khi mở ô tìm. */
import { loadSystemBankForUnit } from '../../data/bank/loader.ts';
import { ORIGINAL_CONTEST_SETS, REAL_CONTEST_SETS } from '../../data/contest/index.ts';
import { CONTEST_TOPICS } from '../../data/contest/topics.ts';
import { CURRICULUM_UNITS } from '../../data/curriculum/index.ts';
import { UNIT_IDS } from '../../data/curriculum/unitIds.ts';
import { LAB_ALGORITHMS } from '../../data/lab/algorithms.ts';
import { LAB_RACES } from '../../data/lab/races.ts';
import { TRACE_TABLES } from '../../data/practice/traceTables.ts';
import { PROJECTS } from '../../data/projects/index.ts';
import { COMMANDS, COMMON_ERRORS, WORDS } from '../../data/reference/index.ts';
import { VIDEO_LESSONS } from '../../data/videos/index.ts';
import type { NoteMap } from '../engine/notes.ts';
import { liveNotes } from '../engine/notes.ts';
import { GAMES } from '../games/catalog.ts';
import { KIND_LABEL } from '../kindLabels.ts';
import { PRACTICES } from '../practice/catalog.ts';
import { fold } from '../text.ts';
import { cardWords, commandWords, ERROR_KINDS, errorKind, errorWords, hasWord, queryWords, wordWords } from './match.ts';

export type SearchKind = 'page' | 'command' | 'card' | 'error' | 'word' | 'lesson' | 'practice' | 'video' | 'exam' | 'note' | 'item';

export const KIND_TITLE: Record<SearchKind, string> = {
  page: 'Trang',
  command: 'Lệnh Python',
  card: 'Lý thuyết',
  error: 'Lỗi hay gặp',
  word: 'Từ tiếng Anh',
  lesson: 'Chặng học',
  practice: 'Luyện tập và trò chơi',
  video: 'Video',
  exam: 'Đề thi',
  note: 'Ghi chú của tôi',
  item: 'Kho bài',
};

export interface SearchEntry {
  id: string;
  kind: SearchKind;
  title: string;
  note?: string;
  to: string;
  /** Chặng học: còn khóa thì dẫn về bản đồ thay vì mở bài */
  nodeId?: string;
  foldedTitle: string;
  foldedWords: string;
}

function entry(kind: SearchKind, id: string, title: string, to: string, more: { note?: string; words?: string; nodeId?: string } = {}): SearchEntry {
  return {
    id: `${kind}:${id}`,
    kind,
    title,
    to,
    note: more.note,
    nodeId: more.nodeId,
    foldedTitle: fold(title),
    foldedWords: fold(`${more.note ?? ''} ${more.words ?? ''}`),
  };
}

const PAGES: Array<[title: string, to: string, words: string]> = [
  ['Bản đồ học tập', '/', 'trang chủ học unit hôm nay học gì'],
  ['Kho bài', '/bank', 'bài tập ngân hàng câu hỏi'],
  ['Ôn tập', '/practice', 'luyện tập hồi tim'],
  ['Sổ lỗi sai', '/practice/mistakes', 'câu làm sai ôn lại'],
  ['Trò chơi', '/games', 'game chơi'],
  ['Video bài giảng', '/videos', 'xem video hướng dẫn'],
  ['Sổ tay: Lý thuyết', '/handbook', 'kiến thức khái niệm'],
  ['Sổ tay: Lệnh Python', '/handbook?tab=commands', 'từ điển lệnh hàm cú pháp'],
  ['Sổ tay: Lỗi hay gặp', '/handbook?tab=errors', 'thông báo lỗi'],
  ['Sổ tay: Từ tiếng Anh', '/handbook?tab=words', 'từ vựng nghĩa phiên âm cách đọc'],
  ['Sổ tay: Ghi chú của tôi', '/handbook?tab=notes', 'ghi chép'],
  ['Viết code', '/playground', 'chạy thử python trình soạn thảo'],
  ['Đội tuyển', '/team', 'đề thi luyện đề'],
  ['Tiến bộ', '/progress', 'lịch học huy hiệu kế hoạch báo cáo thống kê'],
  ['Đồng hồ tập trung', '/progress#focus', 'pomodoro bấm giờ nghỉ giải lao tập trung học'],
];

/** Trang riêng của từng vai: học sinh có lớp thì hỏi được thầy cô, thầy cô thì có trang quản lý lớp */
export function rolePages(role: 'teacher' | 'class_student' | 'self_study'): SearchEntry[] {
  const page = (title: string, to: string, words: string) => entry('page', to, title, to, { words });
  if (role === 'teacher') return [page('Giáo viên', '/teacher', 'lớp học học sinh giao bài câu hỏi của học sinh')];
  const classroom = page('Lớp học', '/classroom', 'bảng xếp hạng bài tập được giao chuyển lớp');
  return role === 'self_study' ? [classroom] : [classroom, page('Hỏi thầy cô', '/classroom#questions', 'đặt câu hỏi nhờ giúp lớp học')];
}

export function buildCatalog(): SearchEntry[] {
  return [
    ...PAGES.map(([title, to, words]) => entry('page', to, title, to, { words })),
    ...COMMANDS.map((c) => entry('command', c.id, c.name, `/handbook?tab=commands&open=${c.id}`, { note: c.meaning, words: commandWords(c) })),
    ...CURRICULUM_UNITS.flatMap((unit) =>
      unit.handbook.map((card) =>
        entry('card', card.id, card.title, `/handbook?open=${card.id}`, { note: `Unit ${unit.number}: ${unit.title}`, words: cardWords(card, unit) }),
      ),
    ),
    ...COMMON_ERRORS.map((e) =>
      entry('error', e.id, e.title, `/handbook?tab=errors&open=${e.id}`, {
        note: errorKind(e) === 'message' ? e.type : ERROR_KINDS.find((k) => k.id === errorKind(e))?.title,
        words: errorWords(e),
      }),
    ),
    ...WORDS.map((w) => entry('word', w.id, w.word, `/handbook?tab=words&open=${w.id}`, { note: w.meaning, words: wordWords(w) })),
    ...CURRICULUM_UNITS.flatMap((unit) =>
      unit.nodes.map((node) =>
        entry('lesson', node.id, node.title, `/lesson/${node.id}`, {
          note: `Unit ${unit.number}: ${unit.title}`,
          words: `unit ${unit.number}`,
          nodeId: node.id,
        }),
      ),
    ),
    ...PRACTICES.map((p) => entry('practice', p.id, p.title, `/practice/${p.id}`, { note: p.tagline })),
    ...GAMES.map((g) => entry('practice', g.id, g.title, `/games/${g.id}`, { note: g.tagline, words: 'trò chơi game' })),
    ...LAB_ALGORITHMS.map((a) =>
      entry('practice', `lab-${a.id}`, `Chạy từng bước: ${a.title}`, `/practice/lab?id=${a.id}`, { note: `Phòng thí nghiệm, Unit ${a.unit}`, words: a.idea }),
    ),
    ...LAB_RACES.map((r) =>
      entry('practice', `race-${r.id}`, `So tài: ${r.title}`, `/practice/lab?race=${r.id}`, { note: r.runners.map((x) => x.name).join(', '), words: 'phòng thí nghiệm thuật toán' }),
    ),
    ...PROJECTS.map((p) =>
      entry('practice', `project-${p.id}`, `Dự án nhỏ: ${p.title}`, `/practice/project?id=${p.id}`, { note: `Unit ${p.unit}, ${p.steps.length} bước`, words: p.about }),
    ),
    ...TRACE_TABLES.map((t) =>
      entry('practice', t.id, `Theo dõi biến: ${t.title}`, `/practice/trace?id=${t.id}`, { note: `Unit ${t.unitId.slice(5)}`, words: t.note }),
    ),
    ...VIDEO_LESSONS.map((v) => entry('video', v.id, v.title, `/videos/${v.id}`, { note: v.summary, words: `video ${v.unitId?.replace('-', ' ') ?? ''}` })),
    ...CONTEST_TOPICS.map((t) =>
      entry('exam', `topic-${t.id}`, `Luyện đề: ${t.title}`, `/team?tab=topic&topic=${t.id}`, { note: t.about, words: 'đội tuyển chủ đề' }),
    ),
    ...[...ORIGINAL_CONTEST_SETS, ...REAL_CONTEST_SETS].flatMap((set) => [
      entry('exam', set.id, set.title, `/team?set=${set.id}`, { note: `${set.problems.length} bài`, words: 'đề thi' }),
      ...set.problems.map((p, i) => entry('exam', `${set.id}-${i}`, p.name, `/team?set=${set.id}`, { note: set.title })),
    ]),
  ];
}

export const noteEntries = (notes: NoteMap): SearchEntry[] =>
  liveNotes(notes).map((n) =>
    entry('note', n.id, n.title || 'Không có tên', `/handbook?tab=notes&open=${n.id}`, { note: n.text.slice(0, 90), words: `${n.text} ${n.code}` }),
  );

/** Toàn bộ Kho bài, khoảng nửa MB sau khi nén nên chỉ tải khi người học bấm tìm trong Kho */
export async function loadItemEntries(): Promise<SearchEntry[]> {
  const units = await Promise.all(UNIT_IDS.map(loadSystemBankForUnit));
  return units.flat().map(({ id, unitId, level, exercise }) =>
    entry('item', id, exercise.prompt, `/play?${new URLSearchParams({ items: id, back: `/bank?unit=${unitId}`, title: `Kho bài Unit ${unitId.slice(5)}` })}`, {
      note: `Unit ${unitId.slice(5)}, ${KIND_LABEL[exercise.type]}, mức ${level}`,
    }),
  );
}

/** Khớp ngang nhau thì ưu tiên thứ của riêng người học và thứ để tra, đề thi và Kho bài xếp sau */
const KIND_BONUS: Record<SearchKind, number> = {
  note: 6,
  page: 6,
  command: 5,
  card: 4,
  error: 4,
  word: 1,
  lesson: 4,
  practice: 3,
  video: 3,
  exam: 0,
  item: 0,
};

/** Điểm khớp, 0 là không khớp */
function score(e: SearchEntry, words: readonly string[], whole: string): number {
  let points = 0;
  for (const w of words) {
    if (hasWord(e.foldedTitle, w)) points += 10;
    else if (hasWord(e.foldedWords, w)) points += 3;
    else return 0;
  }
  // Gõ "print" thì lệnh print() phải đứng trên nghĩa của từ print
  if (e.foldedTitle === whole) points += e.kind === 'word' ? 25 : 60;
  else if (e.foldedTitle.startsWith(whole)) points += 30;
  else if (words.length > 1 && e.foldedTitle.includes(whole)) points += 20;
  else if (words.length > 1 && e.foldedWords.includes(whole)) points += 6;
  // Cùng điểm thì tên ngắn sát với điều đang tìm hơn
  return points + KIND_BONUS[e.kind] - Math.min(5, e.foldedTitle.length / 40);
}

export interface SearchGroup {
  kind: SearchKind;
  entries: SearchEntry[];
  /** Số kết quả không hiện hết */
  hidden: number;
}

/** Kết quả gom theo loại, loại có kết quả sát nhất đứng trước */
export function searchCatalog(entries: readonly SearchEntry[], query: string, perKind = 5): SearchGroup[] {
  const words = queryWords(query);
  if (words.length === 0) return [];
  const whole = words.join(' ');
  const groups = new Map<SearchKind, Array<{ e: SearchEntry; points: number }>>();
  for (const e of entries) {
    const points = score(e, words, whole);
    if (points <= 0) continue;
    const list = groups.get(e.kind);
    if (list) list.push({ e, points });
    else groups.set(e.kind, [{ e, points }]);
  }
  return [...groups]
    .map(([kind, list]) => ({ kind, list: list.sort((a, b) => b.points - a.points) }))
    .sort((a, b) => b.list[0].points - a.list[0].points)
    .map(({ kind, list }) => ({
      kind,
      entries: list.slice(0, perKind).map((x) => x.e),
      hidden: Math.max(0, list.length - perKind),
    }));
}
