import { useEffect } from 'react';
import { flushSync } from 'react-dom';

/** Cất phần chưa lưu khi trang bị ẩn (đổi thẻ, khóa máy, đóng trang) và khi rời màn hình này. save phải là hàm cố định. */
export function useSaveOnLeave(save: () => void): void {
  useEffect(() => {
    // Vẽ lại ngay để lần gửi tiến độ lúc trang bị ẩn có kèm phần vừa cất
    const onHide = () => {
      if (document.visibilityState === 'hidden') flushSync(save);
    };
    document.addEventListener('visibilitychange', onHide, true);
    return () => {
      document.removeEventListener('visibilitychange', onHide, true);
      save();
    };
  }, [save]);
}
