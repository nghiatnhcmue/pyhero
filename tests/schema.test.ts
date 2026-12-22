import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ensureContestSchema } from '../server/contestRoutes.ts';
import type { D1DatabaseLike } from '../server/d1Types.ts';
import { ensureSchema } from '../server/lib.ts';
import { createSqliteD1 } from '../server/sqliteAdapter.ts';

/** Bảng, cột (kiểu, bắt buộc, giá trị mặc định, khóa chính) và chỉ mục, sắp theo tên để so sánh được */
async function structure(db: D1DatabaseLike) {
  const objects = await db
    .prepare("SELECT type, name, tbl_name FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' ORDER BY name")
    .all<{ type: string; name: string; tbl_name: string }>();
  const out: Record<string, unknown> = {};
  for (const o of objects.results) {
    if (o.type === 'table') {
      const cols = await db
        .prepare(`SELECT name, type, "notnull" AS required, dflt_value AS preset, pk FROM pragma_table_info('${o.name}') ORDER BY name`)
        .all();
      out[o.name] = cols.results.map((c) => ({ ...(c as object) }));
    } else {
      out[o.name] = o.tbl_name;
    }
  }
  return out;
}

describe('cấu trúc cơ sở dữ liệu', () => {
  it('tệp migrations khớp với cấu trúc máy chủ tự tạo', async () => {
    const runtime = createSqliteD1(':memory:');
    await ensureSchema(runtime);
    await ensureContestSchema(runtime);

    const fromFile = createSqliteD1(':memory:');
    const statements = readFileSync(new URL('../migrations/0001_init.sql', import.meta.url), 'utf8')
      .replace(/^\s*--.*$/gm, '')
      .split(';')
      .map((sql) => sql.trim())
      .filter(Boolean);
    for (const sql of statements) await fromFile.prepare(sql).run();

    const expected = await structure(runtime);
    expect(Object.keys(expected)).toContain('contest_results');
    expect(await structure(fromFile)).toEqual(expected);
  });
});
