import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = path.resolve(import.meta.dirname, '../src');
const files = readdirSync(SRC, { recursive: true, encoding: 'utf8' }).filter((f) => /\.tsx?$/.test(f));

/** Lệnh trình duyệt có thể trả về Promise. TypeScript không báo vì khai báo kiểu vẫn ghi là không trả về gì. */
const RETURNS_PROMISE = /use(?:Layout)?Effect\(\s*\(\)\s*=>(?!\s*\{)[^;]{0,160}?\b(?:scroll\w*|play|requestFullscreen|exitFullscreen)\(/g;

const findAll = (pattern: RegExp): string[] =>
  files.flatMap((f) => [...readFileSync(path.join(SRC, f), 'utf8').matchAll(pattern)].map((m) => `${f}: ${m[0]}`));

describe('quy tắc chung của mã giao diện', () => {
  it('useEffect không trả thẳng kết quả của lệnh cuộn trang, phát âm thanh, toàn màn hình', () => {
    expect('useEffect(() => window.scrollTo({ top: 0 }), [index]);').toMatch(RETURNS_PROMISE);
    expect('useEffect(() => {\n    window.scrollTo({ top: 0 });\n  }, [index]);').not.toMatch(RETURNS_PROMISE);
    expect(files.length).toBeGreaterThan(80);
    expect(findAll(RETURNS_PROMISE)).toEqual([]);
  });

  it('không ghi cứng cỡ chữ bằng px, để mục Cỡ chữ phóng to được mọi chỗ', () => {
    // Chữ trong hình vẽ đồ thị đã phóng to theo cả hình
    const found = findAll(/\btext-\[[\d.]+px\]/g).filter((place) => !/GraphView/.test(place));
    expect(found).toEqual([]);
  });
});
