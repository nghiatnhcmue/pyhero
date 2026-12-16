import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import type { D1DatabaseLike, D1PreparedStatementLike } from './d1Types.ts';

interface InternalStatement extends D1PreparedStatementLike {
  _exec(): unknown;
}

function normalizeParam(value: unknown): SQLInputValue {
  if (value === undefined) return null;
  if (value === null || typeof value === 'string' || typeof value === 'number' || typeof value === 'bigint') {
    return value;
  }
  if (value instanceof Uint8Array) return value;
  if (typeof value === 'boolean') return value ? 1 : 0;
  return JSON.stringify(value);
}

/**
 * Tạo adapter tương thích Cloudflare D1 trên SQLite cục bộ của Node (node:sqlite).
 * Dùng cho môi trường Vite dev và bộ test tích hợp Vitest.
 */
export function createSqliteD1(filePath = ':memory:'): D1DatabaseLike {
  if (filePath !== ':memory:') {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
  }
  const db = new DatabaseSync(filePath);
  if (filePath !== ':memory:') {
    db.exec('PRAGMA journal_mode = WAL;');
  }
  db.exec('PRAGMA foreign_keys = ON;');

  const wrap = (sql: string, params: SQLInputValue[] = []): InternalStatement => ({
    bind: (...values: unknown[]) => wrap(sql, values.map(normalizeParam)),
    first: async <T = Record<string, unknown>>(colName?: string): Promise<T | null> => {
      const row = (db.prepare(sql).get(...params) as Record<string, unknown> | undefined) ?? null;
      if (!row) return null;
      if (colName) return (row[colName] as T) ?? null;
      return row as T;
    },
    all: async <T = Record<string, unknown>>() => ({
      results: db.prepare(sql).all(...params) as T[],
    }),
    run: async () => {
      const r = db.prepare(sql).run(...params);
      return { success: true, meta: { changes: Number(r.changes ?? 0) } };
    },
    _exec: () => db.prepare(sql).run(...params),
  });

  return {
    prepare: (sql: string) => wrap(sql),
    batch: async (statements: D1PreparedStatementLike[]) => {
      db.exec('BEGIN');
      try {
        const out = statements.map((stmt) => (stmt as InternalStatement)._exec());
        db.exec('COMMIT');
        return out;
      } catch (err) {
        db.exec('ROLLBACK');
        throw err;
      }
    },
  };
}
