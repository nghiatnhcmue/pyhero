import React, { useState } from 'react';
import { loadRunPool, useAnswerLog, useUnitScope } from '../../lib/games/hooks.ts';
import { freshFirst, rememberSeen } from '../../lib/games/questions.ts';
import { practiceInfo } from '../../lib/practice/catalog.ts';
import { OUTPUT_TASKS_PER_RUN, OUTPUT_XP, outputMistake, outputTasks, type OutputTask } from '../../lib/practice/output.ts';
import { playCorrectSound, playWrongSound } from '../../lib/sound.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { Output3DIcon } from '../../components/icons/GameIcons.tsx';
import { GameFrame, PANEL, StatChip } from '../../components/games/GameFrame.tsx';
import { GameOver } from '../../components/games/GameOver.tsx';
import { GameStart, ScopeSelect } from '../../components/games/GameStart.tsx';
import { StepButton } from '../../components/trace/StepButton.tsx';
import { DuoButton } from '../../components/ui/DuoButton.tsx';
import { MacCodeWindow } from '../../components/ui/MacCodeWindow.tsx';

const INFO = practiceInfo('output');
const TRIES = 2;

const Task: React.FC<{ task: OutputTask; isLast: boolean; onDone: (right: boolean) => void }> = ({ task, isLast, onDone }) => {
  const { state } = useAppStore();
  const [typed, setTyped] = useState('');
  const [mistakes, setMistakes] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  const over = right || mistakes.length >= TRIES;

  const check = () => {
    if (over) {
      onDone(right);
      return;
    }
    const mistake = outputMistake(task.answer, typed);
    (mistake ? playWrongSound : playCorrectSound)(state.soundEnabled);
    if (mistake) setMistakes([...mistakes, mistake]);
    else setRight(true);
  };

  return (
    <form
      className="space-y-4 animate-pop"
      onSubmit={(e) => {
        e.preventDefault();
        check();
      }}
    >
      <MacCodeWindow code={task.code} />
      <label className="block space-y-2">
        <span className="text-sm font-black">Chương trình in ra gì?</span>
        <textarea
          autoFocus
          value={typed}
          readOnly={over}
          onChange={(e) => setTyped(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              check();
            }
          }}
          rows={Math.max(3, typed.split('\n').length + 1)}
          placeholder="Gõ từng dòng đúng như trên màn hình"
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          className={`w-full resize-none rounded-2xl border-2 bg-[#0F172A] px-4 py-3 font-mono text-base leading-7 text-emerald-300 placeholder:text-slate-500 focus:outline-none ${
            right ? 'border-emerald-500' : over ? 'border-rose-500' : 'border-slate-700 focus:border-sky-400'
          }`}
        />
      </label>

      {mistakes.length > 0 && !over && (
        <p role="status" className="text-sm font-bold text-rose-700 dark:text-rose-300">
          {mistakes[mistakes.length - 1]} Còn {TRIES - mistakes.length} lần thử.
        </p>
      )}
      {over && (
        <div
          role="status"
          className={`rounded-2xl border-2 p-4 space-y-3 ${
            right
              ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50'
              : 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50'
          }`}
        >
          <p className="text-sm font-black">{right ? 'Đúng từng ký tự!' : 'Chưa đúng. Chương trình in ra:'}</p>
          {!right && (
            <pre className="overflow-x-auto rounded-xl bg-[#0F172A] px-4 py-3 font-mono text-sm leading-6 text-emerald-300">
              {task.answer}
            </pre>
          )}
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{task.why}</p>
          <StepButton programs={() => [{ label: 'Đoạn code', code: task.code }]} />
        </div>
      )}
      <DuoButton type="submit" variant={over ? 'green' : 'blue'} size="lg" fullWidth disabled={!over && !typed.trim()}>
        {over ? (isLast ? 'XEM KẾT QUẢ' : 'CÂU TIẾP THEO') : 'KIỂM TRA'}
      </DuoButton>
    </form>
  );
};

export const OutputPage: React.FC = () => {
  const { finishGame } = useAppStore();
  const { scope, setScope, unitIds, learned } = useUnitScope();
  const [phase, setPhase] = useState<'start' | 'play' | 'over'>('start');
  const [loading, setLoading] = useState(false);
  const [tasks, setTasks] = useState<OutputTask[]>([]);
  const [results, setResults] = useState<boolean[]>([]);
  const [xp, setXp] = useState(0);
  const answers = useAnswerLog();

  const start = async () => {
    setLoading(true);
    const picked = freshFirst(outputTasks(await loadRunPool(unitIds))).slice(0, OUTPUT_TASKS_PER_RUN);
    setTasks(picked.sort((a, b) => a.level - b.level));
    setResults([]);
    setLoading(false);
    setPhase('play');
  };

  const done = (right: boolean) => {
    const all = [...results, right];
    setResults(all);
    answers.note(tasks[results.length].exercise, right);
    window.scrollTo({ top: 0 });
    if (all.length < tasks.length) return;
    const score = all.filter(Boolean).length;
    answers.flush();
    rememberSeen(tasks.map((t) => t.id));
    setXp(finishGame({ key: 'output', score, xp: score * OUTPUT_XP }).xp);
    setPhase('over');
  };

  const right = results.filter(Boolean).length;
  const task = tasks[results.length];
  const missed = tasks.filter((_, i) => results[i] === false);
  return (
    <GameFrame
      title={INFO.title}
      backTo="/practice"
      stats={
        phase === 'play' && (
          <>
            <StatChip tone="emerald" label="Số câu đúng">
              {right} đúng
            </StatChip>
            <StatChip label="Câu đang làm">
              {Math.min(results.length + 1, tasks.length)}/{tasks.length}
            </StatChip>
          </>
        )
      }
    >
      {phase === 'start' && (
        <GameStart {...INFO} icon={<Output3DIcon size={48} />} loading={loading} onStart={() => void start()}>
          <ScopeSelect scope={scope} learnedCount={learned.length} onChange={setScope} label="Đoạn code lấy từ" />
        </GameStart>
      )}
      {phase === 'play' && task && (
        <Task key={task.id} task={task} isLast={results.length === tasks.length - 1} onDone={done} />
      )}
      {phase === 'over' && (
        <GameOver
          title={`Đúng ${right}/${tasks.length} câu`}
          mood={right >= tasks.length / 2 ? 'cheering' : 'encouraging'}
          celebrate={right >= tasks.length * 0.75}
          stats={[{ label: 'Câu đúng', value: `${right}/${tasks.length}` }]}
          xp={xp}
          replayLabel="LÀM TIẾP"
          onReplay={() => void start()}
          backTo="/practice"
          backLabel="Cách luyện khác"
        >
          {missed.length > 0 && (
            <div className={`p-5 space-y-4 ${PANEL}`}>
              <h2 className="text-base font-black">Xem lại {missed.length} câu chưa đúng</h2>
              {missed.map((t) => (
                <div key={t.id} className="space-y-2.5">
                  <MacCodeWindow code={t.code} />
                  <p className="text-sm font-bold">In ra:</p>
                  <pre className="overflow-x-auto rounded-xl bg-[#0F172A] px-4 py-3 font-mono text-sm leading-6 text-emerald-300">
                    {t.answer}
                  </pre>
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">{t.why}</p>
                  <StepButton programs={() => [{ label: 'Đoạn code', code: t.code }]} />
                </div>
              ))}
            </div>
          )}
        </GameOver>
      )}
    </GameFrame>
  );
};
