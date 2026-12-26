import type { LabAlgorithm, LabData, LabField, LabValue } from '../../data/lab/types.ts';
import type { MemoryLook } from '../../components/trace/MemoryView.tsx';

/** Viết giá trị theo cú pháp Python. Chuỗi ở đây chỉ có chữ, số và dấu ngoặc nên không cần thoát ký tự. */
export const py = (value: LabValue): string =>
  Array.isArray(value) ? `[${value.join(', ')}]` : typeof value === 'string' ? `"${value}"` : String(value);

/** "AB AC" thành [['A', 'B'], ['A', 'C']], bỏ cạnh trùng */
export const edgesOf = (text: string): Array<[string, string]> =>
  [...new Set(text.toUpperCase().split(/\s+/).filter(Boolean).map((e) => [...e].sort().join('')))].map((e) => [e[0], e[1]]);

export const fieldText = (value: LabValue): string => (Array.isArray(value) ? value.join(' ') : String(value));

export const textsOf = (algorithm: LabAlgorithm, data: LabData): Record<string, string> =>
  Object.fromEntries(algorithm.fields.map((f) => [f.key, fieldText(data[f.key])]));

const wholeNumber = (word: string): number | null => (/^-?\d{1,9}$/.test(word) ? Number(word) : null);

function readField(field: LabField, text: string): { value: LabValue } | { error: string } {
  const clean = text.trim();
  if (field.kind === 'text') {
    const value = clean.replace(/\s+/g, ' ');
    if (!field.allowed.test(value)) return { error: `chỉ nhận ${field.allowedNote}.` };
    if (value.length < field.size[0] || value.length > field.size[1]) return { error: `dài từ ${field.size[0]} đến ${field.size[1]} ký tự.` };
    return { value };
  }
  const range = `từ ${field.min} đến ${field.max}`;
  if (field.kind === 'int') {
    const value = wholeNumber(clean);
    return value !== null && value >= field.min && value <= field.max ? { value } : { error: `phải là số nguyên ${range}.` };
  }
  const values = clean.split(/[\s,;]+/).filter(Boolean).map(wholeNumber);
  if (values.length < field.size[0] || values.length > field.size[1]) return { error: `cần từ ${field.size[0]} đến ${field.size[1]} số.` };
  if (values.some((v) => v === null || v < field.min || v > field.max)) return { error: `mỗi số phải là số nguyên ${range}.` };
  const list = values as number[];
  return { value: field.sorted ? [...list].sort((a, b) => a - b) : list };
}

/** Đọc các ô người học vừa gõ */
export function readData(algorithm: LabAlgorithm, texts: Record<string, string>): { data: LabData } | { error: string } {
  const data: LabData = {};
  for (const field of algorithm.fields) {
    const result = readField(field, texts[field.key] ?? '');
    if ('error' in result) return { error: `${field.label.replace(/ \(.*\)$/, '')}: ${result.error}` };
    data[field.key] = result.value;
  }
  const error = algorithm.check?.(data) ?? null;
  return error ? { error } : { data };
}

export const lookOf = (algorithm: LabAlgorithm, data: LabData): MemoryLook =>
  typeof algorithm.look === 'function' ? algorithm.look(data) : algorithm.look;

/** Các dòng cần đếm trong một chương trình đã điền dữ liệu */
export const counterLines = (algorithm: LabAlgorithm, code: string): Array<{ label: string; line: number }> => {
  const lines = code.split('\n').map((l) => l.trim());
  return algorithm.counters.map((c) => ({ label: c.label, line: lines.findIndex((l) => l.startsWith(c.line)) + 1 }));
};

/** Đã chạy qua dòng đó mấy lần, tính tới bước thứ upTo */
export const countLine = (steps: ReadonlyArray<{ line: number }>, line: number, upTo = steps.length): number =>
  steps.slice(0, upTo).reduce((n, s) => n + (s.line === line ? 1 : 0), 0);
