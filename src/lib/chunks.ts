/**
 * Các trang nặng và kho bài nằm ở tệp riêng, cần tới mới tải. Khi web có bản mới, tệp của bản cũ không còn trên máy chủ,
 * nên trang mở từ trước đó sẽ tải hụt và chỉ có cách tải lại cả trang.
 */

const LAST_RELOAD_KEY = 'pyhero_chunk_reload';
const RELOAD_GAP_MS = 60_000;

let sawMissingChunk = false;

/** Mỗi trình duyệt báo lỗi tải tệp mã theo một câu khác nhau */
export function isMissingChunk(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err);
  return /dynamically imported module|importing a module script failed|unable to preload css/i.test(message);
}

/** Gọi quanh import() để nút "Thử lại" biết có cần tải lại cả trang không */
export async function loadChunk<T>(load: () => Promise<T>): Promise<T> {
  try {
    return await load();
  } catch (err) {
    if (isMissingChunk(err)) sawMissingChunk = true;
    throw err;
  }
}

/** Dùng cho nút "Thử lại" ở những chỗ có tải kho bài */
export function retryOrReload(retry: () => void): void {
  if (sawMissingChunk && navigator.onLine) window.location.reload();
  else retry();
}

/** Tự tải lại trang để lấy bản mới. Vừa làm vậy xong mà vẫn hụt thì trả về false, không lặp mãi. */
export function reloadOnce(): boolean {
  try {
    const last = Number(window.sessionStorage.getItem(LAST_RELOAD_KEY) || 0);
    if (Date.now() - last < RELOAD_GAP_MS) return false;
    window.sessionStorage.setItem(LAST_RELOAD_KEY, String(Date.now()));
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}
