import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { findReferenceProblems } from '../scripts/referenceChecks.ts';
import { getNodeById } from '../src/data/curriculum/index.ts';
import { COMMANDS, COMMON_ERRORS, WORDS } from '../src/data/reference/index.ts';
import { emptyActivity, mergeActivity, sanitizeActivity } from '../src/lib/engine/activity.ts';
import { liveNotes, MAX_NOTES, mergeNotes, newNoteId, NOTE_LIMITS, putNote, sanitizeNotes, type NoteDraft, type NoteMap } from '../src/lib/engine/notes.ts';
import { buildCatalog, loadItemEntries, noteEntries, rolePages, searchCatalog } from '../src/lib/search/catalog.ts';
import { hasWord, matchCommand, matchError, matchWord } from '../src/lib/search/match.ts';
import { fold } from '../src/lib/text.ts';

const draft = (title: string, more: Partial<NoteDraft> = {}): NoteDraft => ({ title, text: '', code: '', unit: 0, ...more });
const at = (minute: number) => new Date(Date.UTC(2026, 11, 25, 8, minute));

describe('Từ điển lệnh và lỗi hay gặp', () => {
  it('mọi ví dụ chạy ra đúng kết quả ghi trong sổ tay, mọi code sai báo đúng lỗi', async () => {
    expect(await findReferenceProblems()).toEqual([]);
  }, 60_000);
});

describe('Ghi chú', () => {
  it('viết, sửa, xóa; mới sửa đứng trước', () => {
    let notes: NoteMap = {};
    notes = putNote(notes, 'n-a', draft('Một'), at(1));
    notes = putNote(notes, 'n-b', draft('Hai'), at(2));
    expect(liveNotes(notes).map((n) => n.title)).toEqual(['Hai', 'Một']);
    notes = putNote(notes, 'n-a', draft('Một, đã sửa', { code: 'print(1)' }), at(3));
    expect(liveNotes(notes).map((n) => n.title)).toEqual(['Một, đã sửa', 'Hai']);
    notes = putNote(notes, 'n-b', null, at(4));
    expect(liveNotes(notes).map((n) => n.id)).toEqual(['n-a']);
  });

  it('xóa ở máy này thì bản cũ ở máy kia không làm ghi chú sống lại', () => {
    const phone = putNote({}, 'n-a', draft('Cũ'), at(1));
    const laptop = putNote(phone, 'n-a', null, at(2));
    expect(liveNotes(mergeNotes(laptop, phone))).toEqual([]);
    expect(liveNotes(mergeNotes(phone, laptop))).toEqual([]);
  });

  it('hai máy sửa cùng một ghi chú thì giữ bản sửa sau, ghi chú khác nhau thì giữ cả hai', () => {
    const base = putNote({}, 'n-a', draft('Gốc'), at(1));
    const phone = putNote(putNote(base, 'n-a', draft('Sửa trên điện thoại'), at(5)), 'n-p', draft('Của điện thoại'), at(6));
    const laptop = putNote(putNote(base, 'n-a', draft('Sửa trên máy tính'), at(7)), 'n-l', draft('Của máy tính'), at(8));
    for (const merged of [mergeNotes(phone, laptop), mergeNotes(laptop, phone)]) {
      expect(liveNotes(merged).map((n) => n.title)).toEqual(['Của máy tính', 'Sửa trên máy tính', 'Của điện thoại']);
    }
  });

  it('quá giới hạn thì bỏ ghi chú cũ nhất, nội dung quá dài thì cắt bớt', () => {
    let notes: NoteMap = {};
    for (let i = 0; i < MAX_NOTES + 5; i += 1) notes = putNote(notes, `n-${i}`, draft(`Số ${i}`), at(i));
    const left = liveNotes(notes);
    expect(left).toHaveLength(MAX_NOTES);
    expect(left[left.length - 1].title).toBe('Số 5');

    const long = putNote({}, 'n-a', draft('t'.repeat(500), { text: 'x'.repeat(9999), code: 'c'.repeat(9999), unit: 99 }), at(1))['n-a'];
    expect([long.title.length, long.text.length, long.code.length]).toEqual([NOTE_LIMITS.title, NOTE_LIMITS.text, NOTE_LIMITS.code]);
    expect(long.unit).toBe(23);
  });

  it('dữ liệu hỏng bị bỏ qua', () => {
    expect(
      sanitizeNotes({
        'n-ok': { title: 'Còn dùng', at: at(1).toISOString() },
        'n-rong': { title: '  ', text: '', code: '', at: at(1).toISOString() },
        'n-ngay': { title: 'Ngày hỏng', at: 'hôm qua' },
        'mã hỏng!': { title: 'x', at: at(1).toISOString() },
        'n-chuoi': 'không phải ghi chú',
      }),
    ).toEqual({ 'n-ok': { title: 'Còn dùng', text: '', code: '', unit: 0, at: at(1).toISOString() } });
    expect(sanitizeNotes(null)).toEqual({});
  });

  it('mã ghi chú mới không trùng nhau và đọc lại được', () => {
    const ids = new Set(Array.from({ length: 200 }, (_, i) => newNoteId(at(i))));
    expect(ids.size).toBe(200);
    for (const id of ids) expect(Object.keys(putNote({}, id, draft('a'), at(1)))).toEqual([id]);
  });

  it('đi kèm tiến độ khi lưu và khi gộp hai máy', () => {
    const phone = { ...emptyActivity(), notes: putNote({}, 'n-a', draft('Điện thoại'), at(1)) };
    const laptop = { ...emptyActivity(), notes: putNote({}, 'n-b', draft('Máy tính'), at(2)) };
    expect(sanitizeActivity(JSON.parse(JSON.stringify(phone))).notes).toEqual(phone.notes);
    expect(liveNotes(mergeActivity(phone, laptop).notes).map((n) => n.title)).toEqual(['Máy tính', 'Điện thoại']);
  });

  it('cả sổ ghi chú đầy vẫn nằm trong giới hạn một lần lưu', () => {
    let notes: NoteMap = {};
    const full = draft('ệ'.repeat(NOTE_LIMITS.title), { text: 'ệ'.repeat(NOTE_LIMITS.text), code: 'x'.repeat(NOTE_LIMITS.code), unit: 23 });
    for (let i = 0; i < MAX_NOTES; i += 1) notes = putNote(notes, `n-${i}`, full, at(i));
    expect(new TextEncoder().encode(JSON.stringify(notes)).length).toBeLessThan(300 * 1024);
  });
});

describe('Tìm kiếm', () => {
  const catalog = buildCatalog();
  const top = (query: string, kind: string) => searchCatalog(catalog, query).find((g) => g.kind === kind)?.entries[0]?.title;

  it('không phân biệt dấu và chữ hoa', () => {
    expect(fold('Đồ thị ĐƯỜNG ĐI')).toBe('do thi duong di');
    expect(searchCatalog(catalog, 'sap xep')).toEqual(searchCatalog(catalog, 'Sắp Xếp'));
  });

  it('chỉ khớp từ đầu một từ, còn ký hiệu thì khớp ở đâu cũng được', () => {
    expect(hasWord('chuong trinh', 'in')).toBe(false);
    expect(hasWord('print va in ra', 'in')).toBe(true);
    expect(hasWord('a // b', '//')).toBe(true);
  });

  it('gõ tên lệnh, tên lỗi hay khái niệm thì ra ngay mục đó', () => {
    expect(top('append', 'command')).toBe('a.append(x)');
    expect(top('%', 'command')).toBe('%');
    expect(top('IndexError', 'error')).toBe('Chỉ số vượt quá danh sách');
    expect(top('vong lap', 'video')).toBe('Vòng lặp for và range()');
    expect(top('dijkstra', 'lesson')).toBe('Thuật toán Dijkstra');
    expect(top('huy hieu', 'page')).toBe('Tiến bộ');
    expect(top('concatenate', 'word')).toBe('concatenate');
    expect(top('chia het', 'word')).toBe('divisible');
    expect(top('TLE', 'word')).toBe('time limit exceeded');
  });

  it('gõ tên lệnh thì lệnh đứng trước nghĩa tiếng Anh của từ đó', () => {
    for (const query of ['print', 'input', 'range', 'len']) {
      const kinds = searchCatalog(catalog, query).map((g) => g.kind);
      expect(kinds).toContain('word');
      expect(kinds.indexOf('command')).toBeLessThan(kinds.indexOf('word'));
    }
  });

  it('nói rõ còn bao nhiêu kết quả chưa hiện', () => {
    const [few] = searchCatalog(catalog, 'tin học trẻ', 3);
    const [all] = searchCatalog(catalog, 'tin học trẻ', 1000);
    expect(few.kind).toBe('exam');
    expect(few.entries).toEqual(all.entries.slice(0, 3));
    expect(few.hidden).toBe(all.entries.length - 3);
    expect(all.hidden).toBe(0);
  });

  it('không gõ gì hoặc gõ thứ không có thì không ra gì', () => {
    expect(searchCatalog(catalog, '   ')).toEqual([]);
    expect(searchCatalog(catalog, 'zzzkhongco')).toEqual([]);
  });

  it('mỗi vai chỉ thấy trang mình vào được', () => {
    const found = (role: Parameters<typeof rolePages>[0]) =>
      searchCatalog([...rolePages(role), ...catalog], 'hoi thay co').some((g) => g.entries.some((e) => e.to === '/classroom#questions'));
    expect([found('class_student'), found('self_study'), found('teacher')]).toEqual([true, false, false]);
    expect(rolePages('teacher').map((e) => e.to)).toEqual(['/teacher']);
  });

  it('tìm được ghi chú của mình', () => {
    const notes = putNote({}, 'n-a', draft('Mẹo nhỏ', { text: 'Nhớ kiểm tra danh sách rỗng' }), at(1));
    const [group] = searchCatalog([...noteEntries(notes), ...catalog], 'danh sach rong');
    expect(group).toMatchObject({ kind: 'note', entries: [{ title: 'Mẹo nhỏ', to: '/handbook?tab=notes&open=n-a' }] });
  });

  it('mọi đường dẫn đều tới một trang có thật', async () => {
    const routes = [...readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8').matchAll(/<Route path="([^"*]+)"/g)].map(
      (m) => new RegExp(`^${m[1].replace(/:\w+/g, '[^/]+')}$`),
    );
    const entries = [...catalog, ...(await loadItemEntries())];
    expect(new Set(entries.map((e) => e.id)).size).toBe(entries.length);
    const lost = entries.filter((e) => !routes.some((r) => r.test(e.to.split(/[?#]/)[0])));
    expect(lost.map((e) => e.to)).toEqual([]);
    for (const e of entries) if (e.nodeId) expect(getNodeById(e.nodeId)).toBeTruthy();
  });

  it('ô tìm trong sổ tay dùng cùng một cách khớp', () => {
    expect(COMMANDS.filter((c) => matchCommand(c, 'chia lay du')).map((c) => c.name)).toContain('%');
    expect(COMMON_ERRORS.filter((e) => matchError(e, 'lap vo han')).every((e) => e.type === 'hang')).toBe(true);
    expect(WORDS.filter((w) => matchWord(w, 'noi lai')).map((w) => w.word)).toEqual(['join', 'concatenate']);
  });
});
