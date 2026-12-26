import { cleanMap, isObject, isoTime, KEY, mergeMaps, whole } from './clean.ts';
import { TOTAL_UNITS_COUNT } from '../../data/curriculum/unitIds.ts';

/** Ghi chú học sinh tự viết trong Sổ tay */
export interface StudyNote {
  title: string;
  text: string;
  code: string;
  /** Unit số mấy, 0 là không gắn với Unit nào */
  unit: number;
  /** Lúc sửa gần nhất: gộp hai máy thì bản sửa sau thắng */
  at: string;
  /** Đã xóa. Phải giữ lại dấu này, nếu không máy khác sẽ gửi ghi chú cũ lên lại. */
  gone?: true;
}

export type NoteMap = Record<string, StudyNote>;
export type NoteDraft = Pick<StudyNote, 'title' | 'text' | 'code' | 'unit'>;

/** Cả sổ ghi chú đi kèm mỗi lần lưu tiến độ nên phải có giới hạn */
export const MAX_NOTES = 60;
export const NOTE_LIMITS = { title: 80, text: 1000, code: 1000 };
const MAX_GONE = 60;

const newest = (notes: NoteMap, gone: boolean, max: number) =>
  Object.entries(notes)
    .filter(([, n]) => Boolean(n.gone) === gone)
    .sort(([, a], [, b]) => (a.at < b.at ? 1 : -1))
    .slice(0, max);

const trimmed = (notes: NoteMap): NoteMap =>
  Object.fromEntries([...newest(notes, false, MAX_NOTES), ...newest(notes, true, MAX_GONE)]);

const text = (v: unknown, max: number): string => (typeof v === 'string' ? v.slice(0, max) : '');

export const sanitizeNotes = (raw: unknown): NoteMap =>
  trimmed(
    cleanMap(raw, KEY, 4 * (MAX_NOTES + MAX_GONE), (v) => {
      const at = isObject(v) ? isoTime(v.at) : '';
      if (!isObject(v) || !at) return null;
      if (v.gone === true) return { title: '', text: '', code: '', unit: 0, at, gone: true as const };
      const note = {
        title: text(v.title, NOTE_LIMITS.title).trim(),
        text: text(v.text, NOTE_LIMITS.text),
        code: text(v.code, NOTE_LIMITS.code),
        unit: whole(v.unit, 0, TOTAL_UNITS_COUNT),
        at,
      };
      return note.title || note.text || note.code ? note : null;
    }),
  );

export const mergeNotes = (saved: NoteMap, incoming: NoteMap): NoteMap =>
  trimmed(mergeMaps(saved, incoming, (x, y) => (x.at > y.at ? x : y)));

/** Ghi chú còn dùng, mới sửa đứng trước */
export const liveNotes = (notes: NoteMap): Array<StudyNote & { id: string }> =>
  newest(notes, false, MAX_NOTES).map(([id, note]) => ({ id, ...note }));

export const newNoteId = (now: Date, random: () => number = Math.random): string =>
  `n-${now.getTime().toString(36)}-${Math.floor(random() * 36 ** 4).toString(36)}`;

/** draft là null thì xóa ghi chú */
export function putNote(notes: NoteMap, id: string, draft: NoteDraft | null, now: Date): NoteMap {
  const at = now.toISOString();
  return sanitizeNotes({ ...notes, [id]: draft ? { ...draft, at } : { at, gone: true } });
}
