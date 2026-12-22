import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const CHROME = new TypeError('Failed to fetch dynamically imported module: https://pyhero.vn/assets/TeamPage-r2-cu.js');

describe('tải tệp mã của bản web cũ', () => {
  const reload = vi.fn();
  let store: Map<string, string>;
  let online = true;

  beforeEach(() => {
    vi.resetModules();
    reload.mockReset();
    store = new Map();
    online = true;
    vi.stubGlobal('navigator', { get onLine() { return online; } });
    vi.stubGlobal('window', {
      location: { reload },
      sessionStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) },
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('nhận ra lỗi thiếu tệp ở cả Chrome, Firefox, Safari, không nhầm với lỗi khác', async () => {
    const { isMissingChunk } = await import('../src/lib/chunks.ts');
    for (const err of [
      CHROME,
      new TypeError('error loading dynamically imported module: https://pyhero.vn/assets/a.js'),
      new TypeError('Importing a module script failed.'),
      new Error('Unable to preload CSS for /assets/a.css'),
    ]) {
      expect(isMissingChunk(err), err.message).toBe(true);
    }
    expect(isMissingChunk(new Error('Failed to fetch'))).toBe(false);
    expect(isMissingChunk(new TypeError("Cannot read properties of undefined (reading 'x')"))).toBe(false);
  });

  it('nút Thử lại: thiếu tệp thì tải lại cả trang, còn lại thì gọi lại như thường', async () => {
    const { loadChunk, retryOrReload } = await import('../src/lib/chunks.ts');
    const retry = vi.fn();
    await expect(loadChunk(() => Promise.reject(new Error('Lỗi khác')))).rejects.toThrow('Lỗi khác');
    retryOrReload(retry);
    expect([retry.mock.calls.length, reload.mock.calls.length]).toEqual([1, 0]);

    await expect(loadChunk(() => Promise.reject(CHROME))).rejects.toThrow();
    online = false;
    retryOrReload(retry);
    expect([retry.mock.calls.length, reload.mock.calls.length]).toEqual([2, 0]);
    online = true;
    retryOrReload(retry);
    expect([retry.mock.calls.length, reload.mock.calls.length]).toEqual([2, 1]);
  });

  it('tự tải lại trang nhiều nhất một lần mỗi phút', async () => {
    vi.useFakeTimers();
    const { reloadOnce } = await import('../src/lib/chunks.ts');
    expect([reloadOnce(), reloadOnce()]).toEqual([true, false]);
    vi.advanceTimersByTime(61_000);
    expect(reloadOnce()).toBe(true);
    expect(reload).toHaveBeenCalledTimes(2);
  });
});
