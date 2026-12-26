import React from 'react';
import { useLocation, useNavigationType, type Location, type NavigationType } from 'react-router-dom';
import { moveTo, pageOf, type PageMark } from '../../lib/pageTrail.ts';

const WAIT_MS = 3000;

/** Cuộn tới y. Trang chưa tải đủ dài thì chờ nó dài ra, trừ khi người dùng đã tự cuộn. */
function scrollWhenTall(y: number): () => void {
  const arrived = () => {
    window.scrollTo({ top: y, behavior: 'instant' });
    return window.scrollY >= y - 1;
  };
  if (arrived()) return () => {};
  const stop = () => {
    observer.disconnect();
    window.clearTimeout(timer);
    window.removeEventListener('wheel', stop);
    window.removeEventListener('touchstart', stop);
    window.removeEventListener('keydown', stop);
  };
  const observer = new ResizeObserver(() => {
    if (arrived()) stop();
  });
  const timer = window.setTimeout(stop, WAIT_MS);
  observer.observe(document.body);
  window.addEventListener('wheel', stop, { passive: true });
  window.addEventListener('touchstart', stop, { passive: true });
  window.addEventListener('keydown', stop);
  return stop;
}

interface KeeperProps {
  location: Location;
  action: NavigationType;
}

/** Dùng class vì chỉ getSnapshotBeforeUpdate đọc được vị trí cuộn trước khi trang cũ bị thay */
class ScrollKeeper extends React.Component<KeeperProps> {
  private trail: PageMark[] = [];
  /** Chỗ đang xem lúc rời từng mục trong lịch sử trình duyệt */
  private visited = new Map<string, number>();
  private stopWaiting = () => {};

  /** Tải lại trang thì để trình duyệt tự về chỗ cũ */
  private handBack = () => {
    window.history.scrollRestoration = 'auto';
  };
  private takeOver = () => {
    window.history.scrollRestoration = 'manual';
  };

  componentDidMount() {
    this.takeOver();
    window.addEventListener('pagehide', this.handBack);
    window.addEventListener('pageshow', this.takeOver);
  }

  componentWillUnmount() {
    this.stopWaiting();
    this.handBack();
    window.removeEventListener('pagehide', this.handBack);
    window.removeEventListener('pageshow', this.takeOver);
  }

  getSnapshotBeforeUpdate(prev: KeeperProps): number | null {
    return prev.location === this.props.location ? null : window.scrollY;
  }

  componentDidUpdate(prev: KeeperProps, _state: unknown, leftAt: number | null) {
    if (leftAt === null) return;
    const { location, action } = this.props;
    this.visited.set(prev.location.key, leftAt);
    const from = pageOf(prev.location);
    const to = pageOf(location);
    if (to === from) return;
    const next = moveTo(this.trail, { page: from, y: leftAt }, to);
    this.trail = next.trail;
    // Đường dẫn có #phần-nào thì trang đó tự cuộn tới
    const target = location.hash ? 0 : action === 'POP' ? (this.visited.get(location.key) ?? 0) : next.y;
    this.stopWaiting();
    this.stopWaiting = scrollWhenTall(target);
  }

  render() {
    return null;
  }
}

/**
 * Sang trang mới thì xem từ đầu trang; làm bài xong hoặc bấm Quay lại thì về đúng chỗ đang xem dở.
 * Phải đặt trước các trang: trang nào tự cuộn tới một thẻ, một Unit thì việc đó chạy sau và được ưu tiên.
 */
export const PageScroll: React.FC = () => <ScrollKeeper location={useLocation()} action={useNavigationType()} />;
