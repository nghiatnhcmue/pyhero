/** Đang chơi hay đang thi có bấm giờ: thông báo để dành, ra khỏi đó mới hiện */
export const isBusyRoute = (pathname: string): boolean => /^\/(games\/.|practice\/exam)/.test(pathname);
