import { readLocalJson, writeLocal } from './localStore.ts';

/**
 * Code đang viết dở, lưu trên máy và tách theo tài khoản vì máy phòng học dùng chung.
 * Code đã nộp thì nằm trên đám mây, máy nào cũng mở lại được.
 */
const KEY_PREFIX = 'pyhero_drafts_v1:';
export const DRAFT_LIMITS = { count: 100, chars: 32 * 1024, totalChars: 400 * 1024 };
/** Bộ nhớ trình duyệt đầy thì chỉ cố giữ chừng này */
const TIGHT_LIMITS = { count: 5, totalChars: DRAFT_LIMITS.chars };

interface Draft {
  code: string;
  at: number;
}

const isDraft = (value: unknown): value is Draft => {
  const draft = value as Draft | null;
  return typeof draft?.code === 'string' && typeof draft.at === 'number';
};

function readDrafts(owner: string): Record<string, Draft> {
  const saved = readLocalJson(KEY_PREFIX + owner);
  const entries = saved && typeof saved === 'object' ? Object.entries(saved) : [];
  return Object.fromEntries(entries.filter((entry): entry is [string, Draft] => isDraft(entry[1])));
}

/** Giữ các bài viết gần đây nhất vừa với giới hạn */
function newest(drafts: Record<string, Draft>, { count, totalChars }: { count: number; totalChars: number }) {
  let room = totalChars;
  const recent = Object.entries(drafts)
    .sort(([, a], [, b]) => b.at - a.at)
    .slice(0, count);
  return Object.fromEntries(recent.filter(([, draft]) => (room -= draft.code.length) >= 0));
}

export function loadDraft(owner: string, id: string): string | undefined {
  return readDrafts(owner)[id]?.code;
}

/** code null là bỏ bản nháp của bài này */
export function saveDraft(owner: string, id: string, code: string | null, now = Date.now()): void {
  const { [id]: old, ...others } = readDrafts(owner);
  if (code === null && !old) return;
  // Dài bất thường (dán nhầm cả tệp dữ liệu) thì giữ bản lưu trước đó
  if (code !== null && code.length > DRAFT_LIMITS.chars) return;
  const drafts = code === null ? others : { ...others, [id]: { code, at: now } };
  const write = (kept: Record<string, Draft>) => writeLocal(KEY_PREFIX + owner, JSON.stringify(kept));
  if (!write(newest(drafts, DRAFT_LIMITS))) write(newest(drafts, TIGHT_LIMITS));
}
