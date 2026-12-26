import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Check, ChevronRight, Play, Shuffle } from 'lucide-react';
import { LAB_ALGORITHMS, LAB_GROUPS } from '../../data/lab/algorithms.ts';
import { LAB_RACES } from '../../data/lab/races.ts';
import type { LabAlgorithm, LabData, LabRace } from '../../data/lab/types.ts';
import { finishLab, LAB_XP } from '../../lib/engine/activity.ts';
import { formatCount } from '../../lib/lab/chart.ts';
import { countLine, counterLines, lookOf, readData, textsOf } from '../../lib/lab/input.ts';
import { practiceInfo } from '../../lib/practice/catalog.ts';
import { runPythonCode } from '../../lib/pyodide/pythonRunner.ts';
import { playVictorySound } from '../../lib/sound.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { GameFrame, PANEL, StatChip } from '../../components/games/GameFrame.tsx';
import { RaceChart } from '../../components/lab/RaceChart.tsx';
import { STEP_LINK } from '../../components/trace/StepButton.tsx';
import { TracePlayer } from '../../components/trace/TracePlayer.tsx';
import { useProgramSteps } from '../../components/trace/useProgramSteps.ts';
import { BibiMascot } from '../../components/ui/BibiMascot.tsx';
import { DuoButton } from '../../components/ui/DuoButton.tsx';
import { MacCodeWindow } from '../../components/ui/MacCodeWindow.tsx';

const INFO = practiceInfo('lab');
const HOME = '/practice/lab';

const FIELD =
  'mt-1 w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3.5 py-2.5 font-mono text-sm font-bold';

const TILE =
  'flex items-center gap-2.5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0E1726] px-3.5 py-3 text-left text-sm font-bold cursor-pointer hover:border-fuchsia-500';

const DoneMark: React.FC<{ done: boolean }> = ({ done }) => (
  <span
    className={`h-6 w-6 shrink-0 rounded-full border-2 flex items-center justify-center ${
      done ? 'border-emerald-600 bg-emerald-500 text-white' : 'border-slate-300 dark:border-slate-600'
    }`}
  >
    {done && <Check className="h-4 w-4" strokeWidth={3.5} aria-label="Đã giải thử thách" />}
  </span>
);

const LabList: React.FC = () => {
  const navigate = useNavigate();
  const { state } = useAppStore();
  const done = state.activity.labs;
  return (
    <div className="space-y-6">
      <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
        Nhập dữ liệu của bạn rồi xem thuật toán chạy từng bước. Mỗi thuật toán có một thử thách, giải được nhận {LAB_XP} XP.
      </p>
      {LAB_GROUPS.map((group) => (
        <section key={group.title} className={`p-4 sm:p-5 space-y-3 ${PANEL}`}>
          <h2 className="font-black">{group.title}</h2>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {group.algorithms.map((a) => (
              <button key={a.id} type="button" onClick={() => navigate(`${HOME}?id=${a.id}`)} className={TILE}>
                <DoneMark done={Boolean(done[a.id])} />
                <span className="min-w-0">
                  <span className="block">{a.title}</span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">Unit {a.unit}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      ))}
      <section className={`p-4 sm:p-5 space-y-3 ${PANEL}`}>
        <div>
          <h2 className="font-black">So tài</h2>
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            Cùng một việc, cách nào phải làm ít hơn khi dữ liệu lớn dần? Đoán trước rồi xem biểu đồ.
          </p>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {LAB_RACES.map((race) => (
            <button key={race.id} type="button" onClick={() => navigate(`${HOME}?race=${race.id}`)} className={TILE}>
              <span className="min-w-0 flex-1">
                <span className="block">{race.title}</span>
                <span className="block text-xs text-slate-500 dark:text-slate-400">{race.runners.map((r) => r.name).join(', ')}</span>
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 text-slate-500 dark:text-slate-400" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};

const AlgorithmPlay: React.FC<{ algorithm: LabAlgorithm }> = ({ algorithm }) => {
  const navigate = useNavigate();
  const { state, changeActivity } = useAppStore();
  const [texts, setTexts] = useState(() => textsOf(algorithm, algorithm.start));
  const [error, setError] = useState<string | null>(null);
  const programOf = (data: LabData, turn: number) => ({ data, turn, code: algorithm.code(data) });
  const [program, setProgram] = useState(() => programOf(algorithm.start, 0));
  const { result, retry, waitingText } = useProgramSteps(program);
  const [solved, setSolved] = useState(Boolean(state.activity.labs[algorithm.id]));
  const [xp, setXp] = useState(0);

  const run = (data: LabData) => {
    setError(null);
    setTexts(textsOf(algorithm, data));
    setProgram((old) => programOf(data, old.turn + 1));
  };
  const runTyped = () => {
    const read = readData(algorithm, texts);
    if ('error' in read) setError(read.error);
    else run(read.data);
  };

  const ran = result && !result.steps.problem ? result : null;
  const lines = useMemo(() => (ran ? counterLines(algorithm, ran.program.code) : []), [algorithm, ran]);
  const counts = useMemo(() => {
    const steps = ran?.steps.steps.map((s) => ({ line: s.l })) ?? [];
    return lines.map((c) => countLine(steps, c.line));
  }, [ran, lines]);
  // Bộ dữ liệu có sẵn lúc mới mở không tính là đã thử
  const tried = ran !== null && ran.program.turn > 0;
  const passed = tried && algorithm.challenge.done(ran.program.data, counts, ran.steps.out);

  useEffect(() => {
    if (!passed || solved) return;
    setSolved(true);
    playVictorySound(state.soundEnabled);
    setXp(changeActivity((activity, today) => finishLab(activity, algorithm.id, today)));
  }, [passed, solved, algorithm.id, changeActivity, state.soundEnabled]);

  const next = LAB_ALGORITHMS[(LAB_ALGORITHMS.indexOf(algorithm) + 1) % LAB_ALGORITHMS.length];

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <h2 className="text-xl font-black">{algorithm.title}</h2>
        <p className="max-w-3xl text-sm font-semibold leading-relaxed text-slate-700 dark:text-slate-200">{algorithm.idea}</p>
      </div>

      <form
        className={`p-4 sm:p-5 space-y-3 ${PANEL}`}
        onSubmit={(e) => {
          e.preventDefault();
          runTyped();
        }}
      >
        <div className="flex flex-wrap items-end gap-3">
          {algorithm.fields.map((field) => (
            <label
              key={field.key}
              className={`block text-xs font-bold text-slate-600 dark:text-slate-300 ${field.kind === 'int' ? 'w-36' : 'min-w-56 flex-1'}`}
            >
              {field.label}
              <input
                value={texts[field.key]}
                onChange={(e) => setTexts({ ...texts, [field.key]: e.target.value })}
                inputMode={field.kind === 'text' ? 'text' : 'numeric'}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                className={FIELD}
              />
            </label>
          ))}
          <DuoButton type="submit" variant="green">
            <Play className="h-4 w-4 fill-current" /> Chạy
          </DuoButton>
        </div>
        {error && (
          <p role="alert" className="text-sm font-bold text-rose-700 dark:text-rose-300">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <DuoButton
            type="button"
            size="sm"
            variant="outline"
            onClick={() => run(algorithm.random((min, max) => min + Math.floor(Math.random() * (max - min + 1))))}
          >
            <Shuffle className="h-3.5 w-3.5" /> Dữ liệu ngẫu nhiên
          </DuoButton>
          {algorithm.presets?.map((p) => (
            <DuoButton key={p.label} type="button" size="sm" variant="outline" onClick={() => run(p.data)}>
              {p.label}
            </DuoButton>
          ))}
        </div>
      </form>

      <section className={`p-4 sm:p-5 ${PANEL}`} aria-label="Thuật toán chạy từng bước">
        {!result && <BibiMascot mood="thinking" size={72} bubbleText={waitingText} />}
        {result?.steps.problem && (
          <div role="alert" className="space-y-3">
            <p className="text-sm font-bold">{result.steps.problem}</p>
            <DuoButton type="button" variant="outline" size="sm" onClick={retry}>
              Thử lại
            </DuoButton>
          </div>
        )}
        {ran && (
          <TracePlayer
            key={ran.program.turn}
            code={ran.program.code}
            trace={ran.steps}
            look={lookOf(algorithm, ran.program.data)}
            counters={lines}
            autoPlay={tried}
          />
        )}
      </section>

      <section
        className={`rounded-3xl border-2 p-4 sm:p-5 space-y-2 ${
          solved
            ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40'
            : 'border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40'
        }`}
      >
        <h3 className="flex items-center gap-2 font-black">
          Thử thách
          {solved && <DoneMark done />}
          {xp > 0 && <span className="text-sm text-emerald-800 dark:text-emerald-200">+{xp} XP</span>}
        </h3>
        <p className="text-sm font-bold">{algorithm.challenge.ask}</p>
        <div role="status" className="text-sm font-semibold leading-relaxed">
          {solved && <p>{algorithm.challenge.learn}</p>}
          {tried && !passed && (
            <p>
              Lần chạy vừa rồi: {lines.map((c, i) => `${c.label.toLowerCase()} ${counts[i]}`).join(', ')}.{!solved && ' Chưa đạt, thử bộ dữ liệu khác nhé.'}
            </p>
          )}
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {algorithm.video && (
            <button type="button" onClick={() => navigate(`/videos/${algorithm.video}`)} className={STEP_LINK}>
              Xem video giảng
            </button>
          )}
          <button type="button" onClick={() => navigate(`/handbook?unit=unit-${algorithm.unit}`)} className={STEP_LINK}>
            Lý thuyết Unit {algorithm.unit}
          </button>
        </div>
        <DuoButton variant="outline" size="sm" onClick={() => navigate(`${HOME}?id=${next.id}`)}>
          {next.title} <ChevronRight className="h-4 w-4" />
        </DuoButton>
      </div>
    </div>
  );
};

const RacePlay: React.FC<{ race: LabRace }> = ({ race }) => {
  const navigate = useNavigate();
  const [rows, setRows] = useState<number[][] | 'failed' | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [guess, setGuess] = useState<number | null>(null);
  const [zoom, setZoom] = useState(race.zooms[race.zooms.length - 1]);

  useEffect(() => {
    let alive = true;
    setRows(null);
    void runPythonCode(race.code, { stdin: `${race.sizes.join(' ')}\n` }).then((r) => {
      if (alive) setRows(r.ok ? r.stdout.trim().split('\n').map((line) => line.split(' ').map(Number)) : 'failed');
    });
    return () => {
      alive = false;
    };
  }, [race, attempt]);

  const names = race.runners.map((r) => r.name);
  const biggest = race.sizes[race.sizes.length - 1];
  const last = Array.isArray(rows) ? rows[rows.length - 1].slice(1) : null;
  const best = last ? last.indexOf(Math.min(...last)) : 0;

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <h2 className="text-xl font-black">{race.title}</h2>
        <p className="max-w-3xl text-sm font-semibold leading-relaxed text-slate-700 dark:text-slate-200">{race.about}</p>
      </div>

      {guess === null ? (
        <section className={`p-5 space-y-4 ${PANEL}`}>
          <p className="font-black">
            Đoán xem: khi n = {formatCount(biggest)}, bên nào phải làm ít nhất?
          </p>
          <div className="flex flex-wrap gap-3">
            {names.map((name, i) => (
              <DuoButton key={name} variant="outline" onClick={() => setGuess(i)}>
                {name}
              </DuoButton>
            ))}
          </div>
        </section>
      ) : rows === 'failed' ? (
        <section role="alert" className={`p-5 space-y-3 ${PANEL}`}>
          <p className="text-sm font-bold">Chưa chạy được phần đo. Bạn kiểm tra mạng rồi thử lại nhé.</p>
          <DuoButton variant="outline" size="sm" onClick={() => setAttempt(attempt + 1)}>
            Thử lại
          </DuoButton>
        </section>
      ) : !rows || !last ? (
        <BibiMascot mood="thinking" size={72} bubbleText="Đang cho các bên chạy thật..." />
      ) : (
        <>
          <p role="status" className="text-sm font-bold">
            {guess === best ? 'Bạn đoán đúng. ' : `Không phải ${names[guess]}. `}
            {names[best]} làm ít nhất: {formatCount(last[best])} so với {last.filter((_, i) => i !== best).map(formatCount).join(' và ')}.
          </p>
          <section className={`p-4 sm:p-5 space-y-4 ${PANEL}`}>
            <div className="flex flex-wrap gap-2">
              {race.zooms.map((z) => (
                <button
                  key={z}
                  type="button"
                  aria-pressed={zoom === z}
                  onClick={() => setZoom(z)}
                  className={`rounded-xl border-2 px-3 py-1.5 text-sm font-extrabold cursor-pointer ${
                    zoom === z
                      ? 'border-sky-500 bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-100'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  n tới {formatCount(z)}
                </button>
              ))}
            </div>
            <RaceChart key={zoom} names={names} rows={rows.filter((r) => r[0] <= zoom)} measure={race.measure} size={race.size} />
          </section>
          <p className={`p-4 sm:p-5 text-sm font-semibold leading-relaxed ${PANEL}`}>{race.learn}</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {race.runners.map(
              (r) =>
                r.algorithm && (
                  <button key={r.name} type="button" onClick={() => navigate(`${HOME}?id=${r.algorithm}`)} className={STEP_LINK}>
                    Xem từng bước: {r.name}
                  </button>
                ),
            )}
          </div>
          <details className={`p-4 sm:p-5 ${PANEL}`}>
            <summary className="cursor-pointer text-sm font-black">Code dùng để đếm</summary>
            <MacCodeWindow filename="so_tai.py" code={race.code} className="mt-3" />
          </details>
        </>
      )}
    </div>
  );
};

export const LabPage: React.FC = () => {
  const [params] = useSearchParams();
  const { state } = useAppStore();
  const algorithm = LAB_ALGORITHMS.find((a) => a.id === params.get('id'));
  const race = LAB_RACES.find((r) => r.id === params.get('race'));
  const done = LAB_ALGORITHMS.filter((a) => state.activity.labs[a.id]).length;
  return (
    <GameFrame
      title={INFO.title}
      width="wide"
      backTo={algorithm || race ? HOME : '/practice'}
      stats={
        <StatChip tone="emerald" label="Thử thách đã giải">
          <Check className="h-4 w-4" strokeWidth={3} /> {done}/{LAB_ALGORITHMS.length}
        </StatChip>
      }
    >
      {algorithm ? <AlgorithmPlay key={algorithm.id} algorithm={algorithm} /> : race ? <RacePlay key={race.id} race={race} /> : <LabList />}
    </GameFrame>
  );
};
