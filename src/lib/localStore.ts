/** Đọc ghi localStorage mà không bao giờ ném lỗi: trình duyệt có thể chặn lưu, hoặc bộ nhớ đã đầy. */
function storage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export function readLocal(key: string): string | null {
  try {
    return storage()?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

/** null nếu chưa lưu gì hoặc dữ liệu đã hỏng */
export function readLocalJson(key: string): unknown {
  try {
    return JSON.parse(readLocal(key) ?? 'null');
  } catch {
    return null;
  }
}

/** Trả về false nếu không lưu được */
export function writeLocal(key: string, value: string): boolean {
  try {
    const store = storage();
    store?.setItem(key, value);
    return store !== null;
  } catch {
    return false;
  }
}

export function removeLocal(key: string): void {
  try {
    storage()?.removeItem(key);
  } catch {
    // Không truy cập được bộ nhớ thì cũng không có gì để xóa
  }
}
