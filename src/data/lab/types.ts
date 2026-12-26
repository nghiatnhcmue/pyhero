import type { MemoryLook } from '../../components/trace/MemoryView.tsx';

export type LabValue = number | string | number[];
export type LabData = Record<string, LabValue>;

/** Một ô nhập dữ liệu */
export type LabField = { key: string; label: string } & (
  | { kind: 'list'; /** Giá trị mỗi số */ min: number; max: number; /** Bao nhiêu số */ size: readonly [number, number]; sorted?: true }
  | { kind: 'int'; min: number; max: number }
  | { kind: 'text'; size: readonly [number, number]; /** Các ký tự được dùng */ allowed: RegExp; allowedNote: string }
);

export interface LabAlgorithm<V extends LabData = LabData> {
  id: string;
  unit: number;
  /** Mã video giảng cùng thuật toán */
  video?: string;
  title: string;
  /** Cách làm, nói bằng lời thường */
  idea: string;
  fields: LabField[];
  start: V;
  random: (pick: (min: number, max: number) => number) => V;
  /** Các bộ dữ liệu đáng xem khác */
  presets?: Array<{ label: string; data: V }>;
  /** Điều kiện giữa nhiều ô với nhau. Trả về lời nhắc nếu chưa hợp lệ. */
  check?: (data: V) => string | null;
  code: (data: V) => string;
  look: MemoryLook | ((data: V) => MemoryLook);
  /** Đếm số lần chạy qua một dòng; line là phần đầu của dòng đó */
  counters: Array<{ label: string; line: string }>;
  challenge: {
    ask: string;
    /** Dữ liệu vừa chạy đã đạt yêu cầu chưa */
    done: (data: V, counts: number[], out: string) => boolean;
    /** Điều rút ra, hiện khi đã làm được */
    learn: string;
  };
}

export interface LabGroup {
  title: string;
  algorithms: LabAlgorithm[];
}

export interface LabRace {
  id: string;
  unit: number;
  title: string;
  /** Thứ được đếm */
  measure: string;
  /** Đo trên dữ liệu nào */
  about: string;
  /** n nghĩa là gì */
  size: string;
  sizes: number[];
  /** Các mức phóng to của trục n */
  zooms: number[];
  /** algorithm: xem được từng bước ở mục nào */
  runners: Array<{ name: string; algorithm?: string }>;
  /** Đọc các giá trị n trên một dòng, mỗi n in một dòng gồm n và số đếm của từng bên */
  code: string;
  learn: string;
}
