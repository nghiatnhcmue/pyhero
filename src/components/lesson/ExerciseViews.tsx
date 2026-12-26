import React from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw } from 'lucide-react';
import type {
  FillBlankChoiceExercise,
  FixBugExercise,
  MultipleChoiceExercise,
  ParsonsOrderExercise,
  ParsonsSolutionLine,
  PredictOutputExercise,
  TokenBuildExercise,
} from '../../types/curriculum.ts';
import { MacCodeWindow } from '../ui/MacCodeWindow.tsx';

const hasEdgeSpaces = (text: string) => /^ | $/m.test(text);

/** Phím tắt để trả lời, màn hình cảm ứng không có bàn phím nên không hiện */
const KeyHint: React.FC<{ count: number }> = ({ count }) => (
  <span className="pointer-coarse:hidden"> (phím 1–{count})</span>
);

/** Khoảng trắng đầu/cuối là một phần của đáp án nên phải nhìn thấy được */
export const CodeOptionText: React.FC<{ text: string }> = ({ text }) => {
  const dots = (n: number) =>
    n > 0 && (
      <span aria-hidden="true" className="text-slate-400 dark:text-slate-500">
        {'·'.repeat(n)}
      </span>
    );
  return (
    <pre className="whitespace-pre-wrap break-words leading-6 pt-0.5">
      {text.split('\n').map((line, i) => {
        const body = line.trim();
        const lead = body ? line.length - line.trimStart().length : line.length;
        const trail = body ? line.length - line.trimEnd().length : 0;
        return (
          <React.Fragment key={i}>
            {i > 0 && '\n'}
            {lead > 0 && <span className="sr-only">{`(${lead} dấu cách) `}</span>}
            {dots(lead)}
            {body}
            {dots(trail)}
          </React.Fragment>
        );
      })}
    </pre>
  );
};

export const SpaceLegend: React.FC<{ options: string[] }> = ({ options }) =>
  options.some(hasEdgeSpaces) ? (
    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
      Mỗi dấu chấm mờ <span className="font-mono">·</span> là một dấu cách.
    </p>
  ) : null;

export const FillBlankView: React.FC<{
  exercise: FillBlankChoiceExercise;
  selected: string[];
  activeSlot: number;
  locked: boolean;
  onSelectSlot: (slotIdx: number) => void;
  onChooseOption: (opt: string) => void;
}> = ({ exercise, selected, activeSlot, locked, onSelectSlot, onChooseOption }) => {
  return (
    <div className="space-y-4">
      <MacCodeWindow
        filename={exercise.codeFilename || 'main.py'}
        code={exercise.codeTemplate}
        blankValues={selected}
        activeBlankIndex={activeSlot}
        onBlankClick={(idx) => !locked && onSelectSlot(idx)}
      />

      <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        <span>
          Chọn từ khóa điền vào ô trống
          <KeyHint count={exercise.options.length} />
        </span>
        {exercise.blanksCount > 1 && (
          <span className="rounded-lg bg-sky-100 dark:bg-sky-950 px-2.5 py-0.5 text-sky-700 dark:text-sky-300">
            Đang chọn ô #{activeSlot + 1}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {exercise.options.map((opt, idx) => {
          const isPicked = selected.includes(opt);
          return (
            <button
              key={opt}
              type="button"
              disabled={locked}
              onClick={() => onChooseOption(opt)}
              className={`flex items-center gap-3.5 px-4 py-3.5 rounded-2xl border-2 text-left font-mono text-sm font-bold transition-all duration-100 ${
                isPicked
                  ? 'bg-sky-50 border-sky-500 text-sky-900 shadow-[0_4px_0_#0284C7] dark:bg-sky-950/60 dark:border-sky-400 dark:text-sky-100 dark:shadow-[0_4px_0_#0369A1]'
                  : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800 shadow-[0_4px_0_#CBD5E1] dark:bg-[#131F2E] dark:hover:bg-slate-800 dark:border-slate-700 dark:text-slate-100 dark:shadow-[0_4px_0_#090F1A]'
              } ${
                locked
                  ? 'cursor-default opacity-90'
                  : 'cursor-pointer hover:-translate-y-[1px] active:translate-y-[3px] active:shadow-[0_1px_0_#CBD5E1]'
              }`}
            >
              <span
                className={`h-8 w-8 shrink-0 rounded-xl border-2 flex items-center justify-center text-xs font-black ${
                  isPicked
                    ? 'bg-sky-700 border-sky-800 text-white shadow-[0_2px_0_#075985]'
                    : 'bg-slate-50 border-slate-300 text-slate-500 shadow-[0_2px_0_#CBD5E1] dark:bg-slate-800 dark:border-slate-600 dark:text-slate-300 dark:shadow-[0_2px_0_#090F1A]'
                }`}
              >
                {idx + 1}
              </span>
              <span className="min-w-0 break-words">{opt}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/** Chọn một trong các phương án: dự đoán kết quả in ra, hoặc câu hỏi khái niệm */
export const ChoiceView: React.FC<{
  exercise: PredictOutputExercise | MultipleChoiceExercise;
  selectedIndex: number | null;
  locked: boolean;
  onSelectIndex: (idx: number) => void;
}> = ({ exercise, selectedIndex, locked, onSelectIndex }) => {
  const isOutput = exercise.type === 'predict_output';
  return (
    <div className="space-y-4">
      {exercise.code && <MacCodeWindow filename={exercise.codeFilename || 'main.py'} code={exercise.code} />}

      <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {isOutput ? 'Chọn kết quả sẽ in ra màn hình' : 'Chọn một đáp án'}
        <KeyHint count={exercise.options.length} />
      </div>
      {isOutput && <SpaceLegend options={exercise.options} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {exercise.options.map((opt, idx) => {
          const active = selectedIndex === idx;
          return (
            <button
              key={idx}
              type="button"
              disabled={locked}
              onClick={() => onSelectIndex(idx)}
              className={`flex items-start gap-3.5 px-4 py-3.5 rounded-2xl border-2 text-left text-sm font-bold transition-all duration-100 ${isOutput ? 'font-mono' : ''} ${
                active
                  ? 'bg-sky-50 border-sky-500 text-sky-900 shadow-[0_4px_0_#0284C7] dark:bg-sky-950/60 dark:border-sky-400 dark:text-sky-100 dark:shadow-[0_4px_0_#0369A1]'
                  : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800 shadow-[0_4px_0_#CBD5E1] dark:bg-[#131F2E] dark:hover:bg-slate-800 dark:border-slate-700 dark:text-slate-100 dark:shadow-[0_4px_0_#090F1A]'
              } ${
                locked
                  ? 'cursor-default'
                  : 'cursor-pointer hover:-translate-y-[1px] active:translate-y-[3px] active:shadow-[0_1px_0_#CBD5E1]'
              }`}
            >
              <span
                className={`h-8 w-8 shrink-0 rounded-xl border-2 flex items-center justify-center text-xs font-black ${
                  active
                    ? 'bg-sky-700 border-sky-800 text-white shadow-[0_2px_0_#075985]'
                    : 'bg-slate-50 border-slate-300 text-slate-500 shadow-[0_2px_0_#CBD5E1] dark:bg-slate-800 dark:border-slate-600 dark:text-slate-300 dark:shadow-[0_2px_0_#090F1A]'
                }`}
              >
                {idx + 1}
              </span>
              {isOutput ? (
                <CodeOptionText text={opt} />
              ) : (
                <span className="min-w-0 break-words leading-6 pt-0.5">{opt}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const ParsonsView: React.FC<{
  exercise: ParsonsOrderExercise;
  lines: ParsonsSolutionLine[];
  locked: boolean;
  onChange: (next: ParsonsSolutionLine[]) => void;
}> = ({ exercise, lines, locked, onChange }) => {
  const textMap = new Map(exercise.linesPool.map((l) => [l.id, l.text]));
  const usedIds = new Set(lines.map((l) => l.id));
  const remaining = exercise.linesPool.filter((l) => !usedIds.has(l.id));

  const addLine = (id: string) => {
    if (locked) return;
    onChange([...lines, { id, indent: 0 }]);
  };

  const removeLine = (idx: number) => {
    if (locked) return;
    onChange(lines.filter((_, i) => i !== idx));
  };

  const moveLine = (idx: number, delta: -1 | 1) => {
    if (locked) return;
    const target = idx + delta;
    if (target < 0 || target >= lines.length) return;
    const copy = [...lines];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    onChange(copy);
  };

  const changeIndent = (idx: number, delta: -1 | 1) => {
    if (locked || !exercise.enableIndent) return;
    const copy = [...lines];
    const nextIndent = Math.max(0, Math.min(2, copy[idx].indent + delta)) as 0 | 1 | 2;
    copy[idx] = { ...copy[idx], indent: nextIndent };
    onChange(copy);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-slate-700 bg-[#0F172A] p-4 space-y-2.5 min-h-[168px] shadow-lg">
        <div className="flex items-center justify-between text-xs font-bold text-slate-400 mb-1">
          <span>Khung ghép lệnh ({lines.length}/{exercise.linesPool.length} dòng)</span>
          {!locked && lines.length > 0 && (
            <button
              type="button"
              onClick={() => onChange([])}
              className="inline-flex items-center gap-1 text-slate-300 hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Xếp lại
            </button>
          )}
        </div>

        {lines.length === 0 && (
          <div className="py-8 text-center text-sm font-semibold text-slate-500 dark:text-slate-400 border-2 border-dashed border-slate-700 rounded-xl">
            Bấm các dòng code bên dưới theo đúng thứ tự chạy
          </div>
        )}

        {lines.map((item, idx) => (
          <div key={item.id} className="flex items-center gap-2">
            {exercise.enableIndent && item.indent > 0 && (
              <div
                style={{ width: `${item.indent * 26}px` }}
                className="shrink-0 h-8 border-l-2 border-dashed border-emerald-400/60 ml-1"
                title={`Thụt vào ${item.indent * 4} dấu cách`}
              />
            )}
            <div className="flex-1 flex items-center justify-between gap-2 rounded-xl bg-slate-800 border-2 border-slate-600 shadow-[0_3px_0_#020617] px-3.5 py-2 text-slate-100">
              <button
                type="button"
                disabled={locked}
                onClick={() => removeLine(idx)}
                className="text-left font-mono text-xs sm:text-sm font-semibold flex-1 cursor-pointer hover:text-rose-300"
                title="Bấm để gỡ dòng này"
              >
                {textMap.get(item.id)}
              </button>
              {!locked && (
                <div className="flex items-center gap-1 shrink-0">
                  {exercise.enableIndent && (
                    <>
                      <button
                        type="button"
                        onClick={() => changeIndent(idx, -1)}
                        disabled={item.indent === 0}
                        title="Giảm thụt lề (-4 dấu cách)"
                        className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => changeIndent(idx, 1)}
                        disabled={item.indent === 2}
                        title="Tăng thụt lề (+4 dấu cách)"
                        className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => moveLine(idx, -1)}
                    disabled={idx === 0}
                    title="Đẩy lên"
                    className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveLine(idx, 1)}
                    disabled={idx === lines.length - 1}
                    title="Đẩy xuống"
                    className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {remaining.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Kho dòng lệnh (bấm để đưa vào khung):
          </div>
          <div className="flex flex-col gap-2.5">
            {remaining.map((l) => (
              <button
                key={l.id}
                type="button"
                disabled={locked}
                onClick={() => addLine(l.id)}
                className="px-4 py-3 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] shadow-[0_4px_0_#CBD5E1] dark:shadow-[0_4px_0_#090F1A] hover:bg-slate-50 dark:hover:bg-slate-800 text-left font-mono text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 active:translate-y-[3px] active:shadow-[0_1px_0_#CBD5E1] cursor-pointer transition-all"
              >
                {l.text}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const FixBugView: React.FC<{
  exercise: FixBugExercise;
  selectedFixIndex: number | null;
  locked: boolean;
  onSelectFix: (idx: number) => void;
}> = ({ exercise, selectedFixIndex, locked, onSelectFix }) => {
  return (
    <div className="space-y-4">
      <MacCodeWindow
        filename={exercise.codeFilename || 'buggy.py'}
        code={exercise.buggyLines.join('\n')}
        highlightedLine={exercise.buggyLineNumber}
      />

      <div className="rounded-2xl border-2 border-rose-200 dark:border-rose-800/80 bg-rose-50 dark:bg-rose-950/40 p-4 space-y-1.5">
        <div className="font-mono text-xs font-bold text-rose-700 dark:text-rose-300 whitespace-pre-wrap break-words">
          {exercise.tracebackRaw}
        </div>
        <div className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200">
          Chẩn đoán lỗi (dòng {exercise.buggyLineNumber}): {exercise.tracebackVi}
        </div>
      </div>

      <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        Chọn phương án sửa đúng
        <KeyHint count={exercise.fixOptions.length} />
      </div>
      <SpaceLegend options={exercise.fixOptions} />

      <div className="space-y-3">
        {exercise.fixOptions.map((opt, idx) => {
          const active = selectedFixIndex === idx;
          return (
            <button
              key={idx}
              type="button"
              disabled={locked}
              onClick={() => onSelectFix(idx)}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl border-2 text-left font-mono text-xs sm:text-sm font-bold transition-all duration-100 ${
                active
                  ? 'bg-sky-50 border-sky-500 text-sky-900 shadow-[0_4px_0_#0284C7] dark:bg-sky-950/60 dark:border-sky-400 dark:text-sky-100 dark:shadow-[0_4px_0_#0369A1]'
                  : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800 shadow-[0_4px_0_#CBD5E1] dark:bg-[#131F2E] dark:hover:bg-slate-800 dark:border-slate-700 dark:text-slate-100 dark:shadow-[0_4px_0_#090F1A]'
              } ${
                locked
                  ? 'cursor-default'
                  : 'cursor-pointer hover:-translate-y-[1px] active:translate-y-[3px]'
              }`}
            >
              <span
                className={`h-8 w-8 shrink-0 rounded-xl border-2 flex items-center justify-center text-xs font-black ${
                  active
                    ? 'bg-sky-700 border-sky-800 text-white shadow-[0_2px_0_#075985]'
                    : 'bg-slate-50 border-slate-300 text-slate-500 shadow-[0_2px_0_#CBD5E1] dark:bg-slate-800 dark:border-slate-600 dark:text-slate-300 dark:shadow-[0_2px_0_#090F1A]'
                }`}
              >
                {idx + 1}
              </span>
              <CodeOptionText text={opt} />
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const TokenBuildView: React.FC<{
  exercise: TokenBuildExercise;
  selectedIndices: number[];
  locked: boolean;
  onChangeIndices: (next: number[]) => void;
}> = ({ exercise, selectedIndices, locked, onChangeIndices }) => {
  const usedSet = new Set(selectedIndices);

  return (
    <div className="space-y-5">
      <div className="min-h-[82px] rounded-2xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131F2E] p-4 flex flex-wrap items-center gap-2.5 shadow-inner">
        {selectedIndices.length === 0 && (
          <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
            Bấm các thẻ từ khóa bên dưới để ghép thành lệnh Python hoàn chỉnh...
          </span>
        )}
        {selectedIndices.map((bankIdx, pos) => (
          <button
            key={`${bankIdx}-${pos}`}
            type="button"
            disabled={locked}
            onClick={() => onChangeIndices(selectedIndices.filter((_, i) => i !== pos))}
            className="px-3.5 py-2 rounded-xl border-2 border-sky-400 bg-sky-50 dark:bg-sky-950/60 shadow-[0_3px_0_#0284C7] font-mono text-sm font-bold text-sky-900 dark:text-sky-100 cursor-pointer"
          >
            {exercise.tokenBank[bankIdx]}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2.5 justify-center">
        {exercise.tokenBank.map((tok, bankIdx) => {
          const used = usedSet.has(bankIdx);
          return (
            <button
              key={`${tok}-${bankIdx}`}
              type="button"
              disabled={locked || used}
              onClick={() => onChangeIndices([...selectedIndices, bankIdx])}
              className={`px-4 py-2.5 rounded-xl border-2 font-mono text-sm font-bold transition-all ${
                used
                  ? 'bg-slate-200 border-slate-200 text-transparent dark:bg-slate-800 dark:border-slate-800 select-none cursor-default'
                  : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800 shadow-[0_4px_0_#CBD5E1] dark:bg-[#131F2E] dark:hover:bg-slate-800 dark:border-slate-700 dark:text-slate-100 dark:shadow-[0_4px_0_#090F1A] active:translate-y-[3px] active:shadow-[0_1px_0_#CBD5E1] cursor-pointer'
              }`}
            >
              {tok}
            </button>
          );
        })}
      </div>
    </div>
  );
};
