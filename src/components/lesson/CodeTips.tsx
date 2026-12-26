import React, { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { getCodeTips, type CodeTip } from '../../lib/pyodide/pythonRunner.ts';

/** Chờ chừng này sau lần gõ cuối rồi mới đọc lại code */
const TYPING_PAUSE_MS = 700;

interface CodeTipsProps {
  code: string;
  unit: number;
  sample?: string;
}

/** Trả về null khi còn đang xem code */
function useCodeTips({ code, unit, sample }: CodeTipsProps, waitMs = 0): CodeTip[] | null {
  const [tips, setTips] = useState<CodeTip[] | null>(null);
  useEffect(() => {
    let alive = true;
    const id = window.setTimeout(() => {
      void getCodeTips(code, unit, sample).then((found) => alive && setTips(found));
    }, waitMs);
    return () => {
      alive = false;
      window.clearTimeout(id);
    };
  }, [code, unit, sample, waitMs]);
  return tips;
}

const TipList: React.FC<{ tips: readonly CodeTip[] }> = ({ tips }) => (
  <ol className="space-y-3">
    {tips.map((tip) => (
      <li key={tip.id} className="space-y-1.5 text-sm font-semibold text-slate-800 dark:text-slate-100">
        <p>
          <span className="font-black">Dòng {tip.line}:</span> {tip.note}
        </p>
        {tip.better && (
          <pre className="overflow-x-auto rounded-xl bg-[#0F172A] px-3 py-2 font-mono text-xs leading-6 text-emerald-300">
            {tip.better}
          </pre>
        )}
      </li>
    ))}
  </ol>
);

/** Vài góp ý để bài đã đúng còn gọn và chắc hơn. Không ảnh hưởng tới điểm. */
export const CodeTips: React.FC<CodeTipsProps> = (props) => {
  const tips = useCodeTips(props);
  const box = useRef<HTMLElement>(null);
  // Khung "Tiếp tục" vừa mở ra che phần dưới trang, cuộn tới đây để không bị bỏ sót
  useEffect(() => {
    if (tips?.length) box.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [tips]);

  if (!tips) return null;
  return (
    <section
      ref={box}
      className="rounded-2xl border-2 border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 p-4 space-y-3"
    >
      <h4 className="flex items-center gap-2 text-sm font-black text-sky-900 dark:text-sky-100">
        <Sparkles className="h-4 w-4 shrink-0 text-sky-500" />
        {tips.length > 0 ? 'Bài đã đúng. Viết thế này còn tốt hơn:' : 'Bài đúng và viết gọn gàng, không có gì phải sửa thêm.'}
      </h4>
      <TipList tips={tips} />
    </section>
  );
};

/** Góp ý cho đoạn code đang gõ ở trang Viết code */
export const LiveCodeTips: React.FC<{ code: string }> = ({ code }) => {
  const tips = useCodeTips({ code, unit: 23 }, TYPING_PAUSE_MS);
  return (
    <section className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-4 space-y-3 shadow-[0_3px_0_#E2E8F0] dark:shadow-[0_3px_0_#090F1A]">
      <div className="space-y-1">
        <h2 className="flex items-center gap-2 text-sm font-black">
          <Sparkles className="h-4 w-4 shrink-0 text-sky-500" /> Góp ý cách viết
        </h2>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Chỉ ra chỗ dễ gây lỗi, chỗ thừa và chỗ viết gọn hơn được. Sửa code xong thì phần này tự xem lại.
        </p>
      </div>
      {!tips ? (
        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Đang xem code…</p>
      ) : tips.length > 0 ? (
        <TipList tips={tips} />
      ) : (
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          Không thấy chỗ nào cần góp ý. Nếu code còn lỗi thì bấm Chạy Python để biết lỗi ở dòng nào.
        </p>
      )}
    </section>
  );
};
