import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DRAFT_LIMITS, loadDraft, saveDraft } from '../src/lib/drafts.ts';
import { playgroundKeys } from '../src/lib/playground/storageKeys.ts';

let store: Map<string, string>;
/** Tổng số ký tự bộ nhớ giả cho phép lưu */
let room: number;

beforeEach(() => {
  store = new Map();
  room = Infinity;
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (value.length > room) throw new Error('QuotaExceededError');
      store.set(key, value);
    },
    removeItem: (key: string) => void store.delete(key),
  });
});
afterEach(() => vi.unstubAllGlobals());

describe('code đang viết dở', () => {
  it('mở lại đúng bài, đúng tài khoản', () => {
    saveDraft('an', 'b1-01', 'print(1)');
    saveDraft('an', 'b1-02', 'print(2)');
    saveDraft('binh', 'b1-01', 'print("bình")');
    expect(loadDraft('an', 'b1-01')).toBe('print(1)');
    expect(loadDraft('an', 'b1-02')).toBe('print(2)');
    expect(loadDraft('binh', 'b1-01')).toBe('print("bình")');
    expect(loadDraft('binh', 'b1-02')).toBeUndefined();
  });

  it('làm đạt thì bỏ bản nháp của bài đó, bài khác còn nguyên', () => {
    saveDraft('an', 'b1-01', 'print(1)');
    saveDraft('an', 'b1-02', 'print(2)');
    saveDraft('an', 'b1-01', null);
    expect(loadDraft('an', 'b1-01')).toBeUndefined();
    expect(loadDraft('an', 'b1-02')).toBe('print(2)');
  });

  it('xóa hết code trong khung cũng được nhớ', () => {
    saveDraft('an', 'b1-01', '');
    expect(loadDraft('an', 'b1-01')).toBe('');
  });

  it('nhiều bài quá thì bỏ bài lâu nhất không đụng tới', () => {
    for (let i = 0; i <= DRAFT_LIMITS.count; i++) saveDraft('an', `bai-${i}`, `print(${i})`, i);
    expect(loadDraft('an', 'bai-0')).toBeUndefined();
    expect(loadDraft('an', 'bai-1')).toBe('print(1)');
    expect(loadDraft('an', `bai-${DRAFT_LIMITS.count}`)).toBe(`print(${DRAFT_LIMITS.count})`);
  });

  it('dán nhầm thứ quá dài thì giữ bản đã lưu trước đó', () => {
    saveDraft('an', 'b1-01', 'print(1)');
    saveDraft('an', 'b1-01', 'x'.repeat(DRAFT_LIMITS.chars + 1));
    expect(loadDraft('an', 'b1-01')).toBe('print(1)');
  });

  it('bộ nhớ trình duyệt đầy thì vẫn giữ được bài đang viết', () => {
    for (let i = 0; i < 20; i++) saveDraft('an', `bai-${i}`, 'x'.repeat(1000), i);
    room = 8000;
    saveDraft('an', 'moi', 'print("mới")', 99);
    expect(loadDraft('an', 'moi')).toBe('print("mới")');
    expect(loadDraft('an', 'bai-19')).toHaveLength(1000);
  });

  it('dữ liệu hỏng hoặc trình duyệt chặn lưu thì không báo lỗi', () => {
    store.set('pyhero_drafts_v1:an', '{hỏng');
    expect(loadDraft('an', 'b1-01')).toBeUndefined();
    store.set('pyhero_drafts_v1:an', JSON.stringify({ 'b1-01': 'sai kiểu', 'b1-02': { code: 'print(2)', at: 1 } }));
    expect(loadDraft('an', 'b1-01')).toBeUndefined();
    expect(loadDraft('an', 'b1-02')).toBe('print(2)');
    const blocked = () => {
      throw new Error('SecurityError');
    };
    vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked, removeItem: blocked });
    expect(loadDraft('an', 'b1-02')).toBeUndefined();
    expect(() => saveDraft('an', 'b1-02', 'print(3)')).not.toThrow();
  });
});

describe('nơi lưu của trang Viết code', () => {
  it('mỗi tài khoản một chỗ, phần lưu chung trước đây thuộc về người mở đầu tiên', () => {
    store.set('pyhero_playground_ws_v1', 'bài cũ');
    store.set('pyhero_playground_history_v1', 'lịch sử cũ');
    const an = playgroundKeys('an');
    const binh = playgroundKeys('binh');
    expect(store.get(an.workspace)).toBe('bài cũ');
    expect(store.get(an.history)).toBe('lịch sử cũ');
    expect(store.has(an.beforeShare)).toBe(false);
    expect(store.has(binh.workspace)).toBe(false);
    expect(store.has('pyhero_playground_ws_v1')).toBe(false);
  });

  it('đã có bài riêng thì phần lưu chung không ghi đè', () => {
    const { workspace } = playgroundKeys('an');
    store.set(workspace, 'bài của An');
    store.set('pyhero_playground_ws_v1', 'bài của người khác');
    expect(store.get(playgroundKeys('an').workspace)).toBe('bài của An');
  });
});
