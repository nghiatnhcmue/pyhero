/** Một trang đã rời đi và chỗ đang cuộn tới trên trang đó */
export interface PageMark {
  page: string;
  y: number;
}

/** Trang chiếm cả màn hình để làm bài, chơi, luyện. Thoát ra là quay về trang đã mở nó. */
const isTaskPage = (page: string): boolean =>
  /^\/(lesson|jump|play|assignment|games\/.|practice\/(?!mistakes(\?|$)).)/.test(page);

/** Tên trang. Mở một đề, một chủ đề khác là sang trang khác, còn đổi bộ lọc hay đổi thẻ thì vẫn là trang cũ. */
export function pageOf({ pathname, search }: { pathname: string; search: string }): string {
  if (isTaskPage(pathname)) return pathname + search;
  const params = new URLSearchParams(search);
  const item = params.get('set') ?? params.get('review') ?? params.get('asg') ?? params.get('topic');
  return item ? `${pathname}?${item}` : pathname;
}

const opensFrom = (page: string, parent: string): boolean =>
  isTaskPage(page) || page.startsWith(`${parent}/`) || page.startsWith(`${parent}?`);

/**
 * Đi từ `from` sang trang `to`. `trail` là các trang đã mở nối nhau để tới `from`.
 * Quay lại một trang trong đó thì về đúng chỗ cũ, sang trang mới thì xem từ đầu trang.
 */
export function moveTo(trail: readonly PageMark[], from: PageMark, to: string): { trail: PageMark[]; y: number } {
  const at = trail.findIndex((mark) => mark.page === to);
  if (at >= 0) return { trail: trail.slice(0, at), y: trail[at].y };
  if (opensFrom(to, from.page)) return { trail: [...trail, from], y: 0 };
  return { trail: trail.filter((mark) => opensFrom(to, mark.page)), y: 0 };
}
