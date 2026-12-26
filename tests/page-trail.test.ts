import { describe, expect, it } from 'vitest';
import { moveTo, pageOf, type PageMark } from '../src/lib/pageTrail.ts';

const page = (path: string): string => {
  const url = new URL(path, 'http://pyhero.test');
  return pageOf(url);
};

/** Đi lần lượt qua các trang; số đi kèm là chỗ đang cuộn tới khi rời trang đó. Trả về chỗ được đưa tới ở từng trang. */
function walk(...stops: Array<[path: string, y: number]>): number[] {
  let trail: PageMark[] = [];
  return stops.slice(1).map(([path], i) => {
    const next = moveTo(trail, { page: page(stops[i][0]), y: stops[i][1] }, page(path));
    trail = next.trail;
    return next.y;
  });
}

describe('chuyển trang thì cuộn tới đâu', () => {
  it('đổi bộ lọc hay đổi thẻ vẫn là trang cũ, mở mục khác là sang trang khác', () => {
    expect(page('/bank?unit=unit-5')).toBe(page('/bank'));
    expect(page('/handbook?tab=commands&open=sorted')).toBe(page('/handbook'));
    expect(page('/team?tab=real&set=a')).not.toBe(page('/team?tab=real'));
    expect(page('/team?tab=real&set=a')).toBe(page('/team?tab=pyhero&set=a'));
    expect(page('/practice/trace?id=a')).not.toBe(page('/practice/trace?id=b'));
    expect(page('/games/robot?level=3')).not.toBe(page('/games/robot'));
  });

  it('bấm sang mục khác trên thanh điều hướng thì xem từ đầu trang', () => {
    expect(walk(['/', 3000], ['/bank', 900], ['/', 200], ['/practice', 0])).toEqual([0, 0, 0]);
  });

  it('làm bài xong thì về đúng chỗ vừa rời trong danh sách', () => {
    expect(walk(['/', 3000], ['/lesson/unit-5-node-1', 40], ['/', 0])).toEqual([0, 3000]);
    expect(walk(['/', 3000], ['/lesson/unit-5-node-1', 0], ['/practice/hearts', 0], ['/', 0])).toEqual([0, 0, 3000]);
    expect(walk(['/bank', 1500], ['/play?items=b4-05', 60], ['/bank?unit=unit-4', 0])).toEqual([0, 1500]);
    expect(walk(['/practice/mistakes', 700], ['/practice/mistakes/drill?only=x', 0], ['/practice/mistakes', 0])).toEqual([0, 700]);
  });

  it('mở nhiều lớp thì lùi ra từng lớp', () => {
    expect(
      walk(['/practice', 900], ['/practice/project', 400], ['/practice/project?id=quiz', 50], ['/practice/project', 400], ['/practice', 0]),
    ).toEqual([0, 0, 400, 900]);
    expect(walk(['/team?tab=real', 2000], ['/team?set=a', 100], ['/team?review=r1', 300], ['/team?tab=real', 0])).toEqual([0, 0, 2000]);
  });

  it('sang mục kế tiếp rồi mới quay lại thì vẫn nhớ danh sách', () => {
    expect(walk(['/videos', 800], ['/videos/v1-1', 500], ['/videos/v1-2', 500], ['/videos?unit=unit-1', 0])).toEqual([0, 0, 800]);
    expect(walk(['/games/robot', 600], ['/games/robot?level=1', 0], ['/games/robot?level=2', 0], ['/games/robot', 0])).toEqual([0, 0, 600]);
  });

  it('đã rẽ sang mục khác thì chỗ cũ không còn dùng nữa', () => {
    expect(walk(['/practice', 900], ['/practice/daily', 0], ['/bank', 0], ['/practice', 0])).toEqual([0, 0, 0]);
    expect(walk(['/', 3000], ['/practice/daily', 0], ['/practice', 100], ['/', 0])).toEqual([0, 0, 0]);
  });
});
