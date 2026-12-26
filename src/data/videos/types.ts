import type { MemoryLook } from '../../components/trace/MemoryView.tsx';

/**
 * Chạy tiếp tới đâu, tính từ chỗ đang đứng:
 * số dòng: lần tới dòng đó chạy xong; call: tới lúc vào một hàm; return: tới lúc một hàm trả kết quả;
 * [chỗ, n]: lần thứ n tới chỗ đó; end: chạy hết.
 */
export type RunTo = Stop | readonly [stop: Stop, times: number] | 'end';
type Stop = number | 'call' | 'return';

/** Một câu nói kèm việc xảy ra trên màn hình */
export interface CodeBeat {
  say: string;
  /** Gõ code tới hết dòng này */
  type?: number;
  /** Làm nổi một dòng hoặc một khoảng dòng */
  focus?: number | readonly [number, number];
  run?: RunTo;
}

export interface VideoPoint {
  text: string;
  /** Đoạn code ngắn minh họa cho ý này */
  code?: string;
  say: string;
}

export type VideoScene =
  | { kind: 'intro'; say: string }
  | { kind: 'points'; title: string; points: VideoPoint[] }
  | {
      kind: 'code';
      title: string;
      code: string;
      stdin?: string;
      /** Tên bài khi code đọc ghi tệp: stdin là nội dung tệp vào */
      ioFile?: string;
      look?: MemoryLook;
      beats: CodeBeat[];
    }
  /** mono: các phương án là code. Có đoạn code kèm theo thì mặc định là vậy. */
  | { kind: 'quiz'; question: string; code?: string; options: string[]; correct: number; why: string; mono?: boolean }
  | { kind: 'recap'; points: string[]; say: string };

export interface VideoLesson {
  /** v<unit>-<thứ tự>; video hướng dẫn dùng web là v0-1 */
  id: string;
  /** Để trống với video hướng dẫn dùng web */
  unitId: string | null;
  title: string;
  summary: string;
  scenes: VideoScene[];
}
