import { useEffect } from 'react';

/** Tên chung của web, lấy trước khi có trang nào đổi */
const APP_TITLE = document.title;

/**
 * Mở nhiều thẻ trình duyệt thì nhìn tên là biết thẻ nào. Trang không có tên riêng thì dùng tên chung.
 * null nghĩa là để trang bên trong tự đặt tên.
 */
export function usePageTitle(name?: string | null): void {
  useEffect(() => {
    if (name !== null) document.title = name ? `${name} — PyHero` : APP_TITLE;
  }, [name]);
}
