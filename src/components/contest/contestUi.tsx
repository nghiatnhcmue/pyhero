// Phần giao diện dùng chung của mục Đội tuyển: thông tin bài, đề bài, ví dụ, nhãn kết quả từng test.
import React from 'react';
import { ExternalLink, FileCode2 } from 'lucide-react';
import type { ContestProblemRef, ContestSet } from '../../data/contest/types.ts';
import { vnoiUrl } from '../../data/vnoi/links.ts';
import { acceptedFileKeysForSet, fileKey, type TestVerdict } from '../../lib/contest/scoring.ts';
import type { BossTestCase, CodeBossExercise } from '../../types/curriculum.ts';

export interface ProblemView {
  index: number;
  ref: ContestProblemRef;
  /** Không có nghĩa là PyHero chưa có test: làm và nộp trên VNOI */
  item?: CodeBossExercise;
  ioFile?: string;
  /** Tên tệp gợi ý khi lưu bài làm, cũng là tên hiện trên trình soạn code */
  fileName: string;
  /** Các tên tệp (đã chuẩn hóa) được nhận khi nộp tệp */
  keys: string[];
}

export function buildProblemViews(set: ContestSet, items: Map<string, CodeBossExercise>): ProblemView[] {
  const found = set.problems.map((p) => (p.itemId ? items.get(p.itemId) : undefined));
  const keys = acceptedFileKeysForSet(
    set.problems,
    found.map((it) => it?.ioFile),
  );
  return set.problems.map((ref, index) => {
    const item = found[index];
    const base = item?.ioFile ?? (fileKey(ref.label) || String.fromCharCode(65 + index));
    return { index, ref, item, ioFile: item?.ioFile, fileName: `${base}.py`, keys: keys[index] };
  });
}

export function formatDateTime(iso: string | number): string {
  return new Date(iso).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
}

/** Tên hiện cho học sinh: "Bài 1. Rút tiền" hoặc "A. App Versioning"; bỏ phần lặp khi tên trùng nhãn */
export function problemTitle(ref: ContestProblemRef): string {
  return ref.name && ref.name !== ref.label ? `${ref.label}. ${ref.name}` : ref.label;
}

/** Ví dụ trong đề: các test không ẩn, không phải dữ liệu lớn */
export function exampleTests(item?: CodeBossExercise): BossTestCase[] {
  return (item?.testCases ?? []).filter((t) => !t.isHidden && !t.isLarge).slice(0, 3);
}

const VERDICT_STYLE: Record<TestVerdict, string> = {
  AC: 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-700',
  WA: 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-700',
  TLE: 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-700',
  RE: 'bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-950/60 dark:text-purple-200 dark:border-purple-700',
  SKIP: 'bg-slate-100 text-slate-600 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-600',
};

export const VERDICT_LABEL: Record<TestVerdict, string> = {
  AC: 'Đúng',
  WA: 'Sai kết quả',
  TLE: 'Quá thời gian',
  RE: 'Lỗi khi chạy',
  SKIP: 'Không chấm',
};

export const VerdictChip: React.FC<{ verdict: TestVerdict; n: number }> = ({ verdict, n }) => (
  <span
    title={`Test ${n}: ${VERDICT_LABEL[verdict]}`}
    className={`inline-flex items-center gap-1 rounded-lg border px-1.5 py-0.5 text-[11px] font-black tabular-nums ${VERDICT_STYLE[verdict]}`}
  >
    {n}
    <span className="opacity-80">{verdict}</span>
  </span>
);

export const VerdictLegend: React.FC = () => (
  <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-bold text-slate-500 dark:text-slate-400">
    {(Object.keys(VERDICT_LABEL) as TestVerdict[]).map((v) => (
      <span key={v}>
        <b>{v}</b>: {VERDICT_LABEL[v].toLowerCase()}
      </span>
    ))}
  </div>
);

export const VnoiLink: React.FC<{ code: string; children?: React.ReactNode; className?: string }> = ({ code, children, className = '' }) => (
  <a
    href={vnoiUrl(code)}
    target="_blank"
    rel="noopener noreferrer"
    className={`inline-flex items-center gap-1 font-extrabold text-sky-600 dark:text-sky-400 hover:underline ${className}`}
  >
    {children ?? 'Đọc đề trên VNOI'} <ExternalLink className="h-3.5 w-3.5" />
  </a>
);

const IoBlock: React.FC<{ title: string; text: string }> = ({ title, text }) => (
  <div className="min-w-0">
    <div className="text-[11px] font-black uppercase text-slate-500 dark:text-slate-400 mb-1">{title}</div>
    <pre className="font-mono text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 whitespace-pre-wrap break-words max-h-48 overflow-auto">
      {text.length > 1500 ? `${text.slice(0, 1500)}…` : text || '(trống)'}
    </pre>
  </div>
);

/** Đề bài trong phòng thi. Bài tự soạn có đủ đề; bài thật chỉ có tóm tắt vào ra, đề đọc trên VNOI. */
export const ProblemStatement: React.FC<{ view: ProblemView }> = ({ view }) => {
  const { item, ref, ioFile } = view;
  // Bài có mã VNOI là bài của đề thật: đề đọc trên VNOI. Đề giáo viên ghép có thể lẫn cả hai loại.
  const onVnoi = Boolean(ref.vnoiCode);
  const examples = exampleTests(item);
  const inName = ioFile ? `${ioFile}.INP` : 'bàn phím';
  const outName = ioFile ? `${ioFile}.OUT` : 'màn hình';

  return (
    <div className="space-y-3 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-lg font-black">{problemTitle(ref)}</h2>
        <span className="text-xs font-black rounded-lg bg-slate-100 dark:bg-slate-800 px-2 py-0.5">{ref.points} điểm</span>
        {ioFile && (
          <span className="inline-flex items-center gap-1 text-xs font-black rounded-lg bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200 px-2 py-0.5">
            <FileCode2 className="h-3.5 w-3.5" /> {ioFile}.py • {ioFile}.INP → {ioFile}.OUT
          </span>
        )}
      </div>

      {!item && ref.vnoiCode && (
        <div className="rounded-2xl border-2 border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-3 font-bold text-amber-900 dark:text-amber-100">
          PyHero chưa có bộ test cho bài này. Bạn đọc đề, làm và nộp trên VNOI; ở đây vẫn viết và chạy thử được với dữ liệu tự nhập.
          <div className="mt-1.5">
            <VnoiLink code={ref.vnoiCode} />
          </div>
        </div>
      )}

      {item && !onVnoi && <p className="whitespace-pre-line leading-relaxed">{item.prompt}</p>}
      {item && onVnoi && (
        <div className="rounded-2xl border-2 border-sky-200 dark:border-sky-900 bg-sky-50 dark:bg-sky-950/30 p-3 space-y-1.5">
          <p className="font-bold">Đề bài nằm trên VNOI. PyHero chấm bằng bộ test riêng, dữ liệu nhỏ hơn đề gốc.</p>
          {ref.vnoiCode && <VnoiLink code={ref.vnoiCode} />}
        </div>
      )}

      {item && item.requirements.length > 0 && (
        <ul className="list-disc pl-5 space-y-1 font-semibold text-slate-700 dark:text-slate-200">
          {item.requirements.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      )}

      {examples.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-black uppercase text-slate-500">Ví dụ</div>
          {examples.map((t) => (
            <div key={t.id} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <IoBlock title={`Vào (${inName})`} text={t.stdin ?? ''} />
              <IoBlock title={`Ra (${outName})`} text={t.expectedStdout ?? ''} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export { IoBlock };
