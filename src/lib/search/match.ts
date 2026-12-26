import { COMMAND_GROUPS, type CommandEntry, type ErrorEntry, type WordEntry } from '../../data/reference/types.ts';
import type { CurriculumUnit, HandbookCard } from '../../types/curriculum.ts';
import type { NoteDraft } from '../engine/notes.ts';
import { fold } from '../text.ts';

/** Các từ cần tìm, đã bỏ dấu và viết thường */
export const queryWords = (query: string): string[] => fold(query).split(/\s+/).filter(Boolean);

/** Có từ nào bắt đầu bằng token không. Gõ "in" thì không ra "trình", nhưng ký hiệu như "//" thì tìm ở đâu cũng được. */
export function hasWord(folded: string, token: string): boolean {
  if (!/^[a-z0-9]/.test(token)) return folded.includes(token);
  for (let at = folded.indexOf(token); at !== -1; at = folded.indexOf(token, at + 1)) {
    if (at === 0 || !/[a-z0-9]/.test(folded[at - 1])) return true;
  }
  return false;
}

const matches = (query: string, ...texts: Array<string | undefined>): boolean => {
  const words = queryWords(query);
  if (words.length === 0) return true;
  const folded = fold(texts.filter(Boolean).join(' \n '));
  return words.every((w) => hasWord(folded, w));
};

const groupTitle = (entry: CommandEntry) => COMMAND_GROUPS.find((g) => g.id === entry.group)?.title;

/** Chữ dùng để tìm, ngoài phần tên */
export const cardWords = (card: HandbookCard, unit: CurriculumUnit) => `${card.badge} ${card.explanation} ${card.code} unit ${unit.number}`;
export const commandWords = (c: CommandEntry) => `${c.form ?? ''} ${c.meaning} ${c.also ?? ''} ${groupTitle(c)}`;
export const errorWords = (e: ErrorEntry) =>
  `${e.type === 'wrong' ? 'kết quả sai' : e.type === 'hang' ? 'lặp vô hạn chạy mãi' : e.type} ${e.message ?? ''} ${e.why} ${e.also ?? ''} lỗi`;

export const wordWords = (w: WordEntry) => `${w.short ?? ''} ${w.meaning} ${w.seen} ${w.say ?? ''} tiếng Anh`;

export const matchCard = (card: HandbookCard, unit: CurriculumUnit, query: string) => matches(query, card.title, cardWords(card, unit));
export const matchCommand = (entry: CommandEntry, query: string) => matches(query, entry.name, commandWords(entry));
export const matchError = (entry: ErrorEntry, query: string) => matches(query, entry.title, errorWords(entry));
export const matchWord = (entry: WordEntry, query: string) => matches(query, entry.word, wordWords(entry));
export const matchNote = (note: NoteDraft, query: string) => matches(query, note.title, note.text, note.code);

export const ERROR_KINDS = [
  { id: 'message', title: 'Python báo lỗi' },
  { id: 'wrong', title: 'Chạy được nhưng kết quả sai' },
  { id: 'hang', title: 'Chạy mãi không dừng' },
] as const;

export const errorKind = (entry: ErrorEntry): (typeof ERROR_KINDS)[number]['id'] =>
  entry.type === 'wrong' || entry.type === 'hang' ? entry.type : 'message';
