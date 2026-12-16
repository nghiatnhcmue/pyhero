import React, { useState } from 'react';
import { Lightbulb, Play, X } from 'lucide-react';
import type { CurriculumUnit } from '../../types/curriculum.ts';
import { runPythonCode } from '../../lib/pyodide/pythonRunner.ts';
import { Book3DIcon } from '../icons/PyHeroIcons.tsx';
import { BibiMascot } from '../ui/BibiMascot.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';
import { MacCodeWindow } from '../ui/MacCodeWindow.tsx';

interface HandbookModalProps {
  unit: CurriculumUnit;
  onClose: () => void;
}

export const HandbookModal: React.FC<HandbookModalProps> = ({ unit, onClose }) => {
  const [runningId, setRunningId] = useState<string | null>(null);
  const [outputs, setOutputs] = useState<Record<string, { text: string; error?: string }>>({});

  const handleRunExample = async (cardId: string, code: string) => {
    setRunningId(cardId);
    const res = await runPythonCode(code);
    setRunningId(null);
    if (res.ok) {
      setOutputs((prev) => ({
        ...prev,
        [cardId]: { text: res.stdout.trimEnd() || '(Chạy thành công, không có dữ liệu in ra)' },
      }));
    } else {
      setOutputs((prev) => ({
        ...prev,
        [cardId]: {
          text: res.translatedError?.titleVi || 'Lỗi khi chạy thử',
          error: res.errorRaw,
        },
      }));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/65 backdrop-blur-sm p-0 sm:p-4">
      <div className="relative flex flex-col w-full max-w-2xl max-h-[92vh] overflow-hidden rounded-t-3xl sm:rounded-3xl bg-slate-50 dark:bg-[#0E1726] border-2 border-slate-200 dark:border-slate-700 shadow-2xl animate-pop">
        {/* Header gradient 3D */}
        <div className={`flex items-center justify-between px-5 py-4 bg-gradient-to-r ${unit.theme.bgClass} text-white`}>
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center shadow-inner">
              <Book3DIcon size={26} />
            </div>
            <div>
              <div className="text-[11px] font-black uppercase tracking-wider opacity-90">
                Sổ tay kiến thức nhanh
              </div>
              <h2 className="text-lg font-black">
                Unit {unit.number}: {unit.title}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng sổ tay"
            className="h-9 w-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nội dung cuộn */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          <div className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-[#131F2E] border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-extrabold text-slate-600 dark:text-slate-300">
            <Book3DIcon size={16} />
            <span>{unit.tinHoc10Ref}</span>
          </div>

          <BibiMascot
            mood="happy"
            size={76}
            bubbleText={`Xem nhanh ${unit.handbook.length} khái niệm cốt lõi của Unit ${unit.number} trước khi làm bài để ghi điểm 100% chính xác nhé! Bấm "Chạy thử ví dụ" ngay trên từng thẻ.`}
          />

          {unit.handbook.map((card) => {
            const out = outputs[card.id];
            const isRunning = runningId === card.id;
            return (
              <div
                key={card.id}
                className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-4 space-y-3 shadow-[0_3px_0_#E2E8F0] dark:shadow-[0_3px_0_#090F1A]"
              >
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <h3 className="text-base font-black text-slate-900 dark:text-white">{card.title}</h3>
                  <span className={`rounded-xl px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ${unit.theme.badgeClass}`}>
                    {card.badge}
                  </span>
                </div>

                <p className="text-sm font-medium text-slate-600 dark:text-slate-300 leading-relaxed">
                  {card.explanation}
                </p>

                <MacCodeWindow filename={card.codeFilename} code={card.code} />

                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <DuoButton
                    type="button"
                    size="sm"
                    variant="blue"
                    disabled={isRunning}
                    onClick={() => handleRunExample(card.id, card.code)}
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    {isRunning ? 'Đang khởi động Python...' : 'Chạy thử ví dụ'}
                  </DuoButton>
                  <span className="text-xs font-mono text-slate-400">
                    Kết quả mẫu:{' '}
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      {card.expectedOutput.replace(/\n/g, ' ↵ ')}
                    </span>
                  </span>
                </div>

                {out && (
                  <div
                    className={`rounded-xl px-3.5 py-2.5 font-mono text-xs border ${
                      out.error
                        ? 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/50 dark:border-rose-800 dark:text-rose-200'
                        : 'bg-slate-900 border-slate-700 text-emerald-300'
                    }`}
                  >
                    <div className="text-[10px] uppercase tracking-wider opacity-70 mb-1">
                      Output Python thực tế:
                    </div>
                    <pre className="whitespace-pre-wrap">{out.text}</pre>
                  </div>
                )}

                <div className="flex items-start gap-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-200 dark:border-amber-800/70 px-3.5 py-2.5 text-xs font-bold text-amber-900 dark:text-amber-200">
                  <Lightbulb className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
                  <span>{card.tip}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer sticky */}
        <div className="p-4 border-t-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E]">
          <DuoButton variant="green" size="lg" fullWidth onClick={onClose}>
            ĐÃ HIỂU, QUAY LẠI BẢN ĐỒ HỌC!
          </DuoButton>
        </div>
      </div>
    </div>
  );
};
