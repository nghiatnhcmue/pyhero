import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = path.resolve(import.meta.dirname, '../src');
const files = readdirSync(SRC, { recursive: true, encoding: 'utf8' }).filter((f) => /\.tsx?$/.test(f));

/** Lệnh trình duyệt có thể trả về Promise. TypeScript không báo vì khai báo kiểu vẫn ghi là không trả về gì. */
const RETURNS_PROMISE = /use(?:Layout)?Effect\(\s*\(\)\s*=>(?!\s*\{)[^;]{0,160}?\b(?:scroll\w*|play|requestFullscreen|exitFullscreen)\(/g;

describe('chạy được trên trình duyệt mới', () => {
  it('useEffect không trả thẳng kết quả của lệnh cuộn trang, phát âm thanh, toàn màn hình', () => {
    expect('useEffect(() => window.scrollTo({ top: 0 }), [index]);').toMatch(RETURNS_PROMISE);
    expect('useEffect(() => {\n    window.scrollTo({ top: 0 });\n  }, [index]);').not.toMatch(RETURNS_PROMISE);
    expect(files.length).toBeGreaterThan(80);
    const found = files.flatMap((f) =>
      [...readFileSync(path.join(SRC, f), 'utf8').matchAll(RETURNS_PROMISE)].map((m) => `${f}: ${m[0]}`),
    );
    expect(found).toEqual([]);
  });
});
