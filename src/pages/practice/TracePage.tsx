import React, { useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Check, ListOrdered } from 'lucide-react';
import { CURRICULUM_UNITS } from '../../data/curriculum/index.ts';
import tableTraces from '../../data/practice/tableTraces.json';
import { TRACE_TABLES, type TraceTable } from '../../data/practice/traceTables.ts';
import { finishTrace, TRACE_XP } from '../../lib/engine/activity.ts';
import { practiceInfo } from '../../lib/practice/catalog.ts';
import { cellMistake, traceRows, type TraceRow } from '../../lib/practice/traceTable.ts';
import { playCorrectSound, playVictorySound, playWrongSound } from '../../lib/sound.ts';
import { valueText, type Trace } from '../../lib/trace.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { GameFrame, PANEL, StatChip } from '../../components/games/GameFrame.tsx';
import { CodePane } from '../../components/trace/CodePane.tsx';
import { TracePlayer } from '../../components/trace/TracePlayer.tsx';
import { DuoButton } from '../../components/ui/DuoButton.tsx';

const INFO = practiceInfo('trace');
const TRACES = tableTraces as unknown as Record<string, Trace>;
/** Kiểm tra chừng này lần chưa xong thì được xem code chạy từng bước */
const CHECKS_BEFORE_PLAYER = 2;

const rowName = (row: TraceRow): string =>
  [`Dòng ${row.line}`, row.hit > 0 && `lần ${row.hit}`].filter(Boolean).join(', ');
const columnName = (name: string): string => (name === 'return' ? 'trả về' : name);
const cellKey = (row: number, col: number): string => `${row}:${col}`;

const TableList: React.FC = () => {
  const navigate = useNavigate();
  const { state } = useAppStore();
  const done = state.activity.traces;
  return (
    <div className="space-y-5">
      <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
        Đọc code như máy: sau mỗi dòng, ghi lại giá trị của từng biến. Đúng hết một bảng được {TRACE_XP} XP.
      </p>
      <ol className="space-y-3">
        {CURRICULUM_UNITS.map((unit) => (
          <li key={unit.id} className={`p-4 sm:flex sm:items-center sm:gap-5 space-y-3 sm:space-y-0 ${PANEL}`}>
            <h2 className="sm:w-52 shrink-0 text-sm font-black">
              <span className="block text-xs font-extrabold text-slate-500 dark:text-slate-400">Unit {unit.number}</span>
              {unit.title}
            </h2>
            <div className="grid flex-1 gap-2.5 sm:grid-cols-2">
              {TRACE_TABLES.filter((t) => t.unitId === unit.id).map((table) => (
                <button
                  key={table.id}
                  type="button"
                  onClick={() => navigate(`/practice/trace?id=${table.id}`)}
                  className="flex items-center gap-2.5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0E1726] px-3.5 py-3 text-left text-sm font-bold cursor-pointer hover:border-teal-500"
                >
                  <span
                    className={`h-6 w-6 shrink-0 rounded-full border-2 flex items-center justify-center ${
                      done[table.id] ? 'border-emerald-600 bg-emerald-500 text-white' : 'border-slate-300 dark:border-slate-600'
                    }`}
                  >
                    {done[table.id] && <Check className="h-4 w-4" strokeWidth={3.5} aria-label="Đã xong" />}
                  </span>
                  {table.title}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
};

const TablePlay: React.FC<{ table: TraceTable; onNext?: () => void }> = ({ table, onNext }) => {
  const navigate = useNavigate();
  const { state, changeActivity } = useAppStore();
  const trace = TRACES[table.id];
  const rows = useMemo(() => traceRows(table, trace), [table, trace]);
  const [typed, setTyped] = useState<Record<string, string>>({});
  /** Lời nhắc của các ô sai ở lần kiểm tra gần nhất; ô không có ở đây mà đã kiểm tra thì là đúng */
  const [mistakes, setMistakes] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, string>>({});
  const [checks, setChecks] = useState(0);
  const [xp, setXp] = useState<number | null>(null);
  const [activeRow, setActiveRow] = useState(1);
  const [showPlayer, setShowPlayer] = useState(false);
  const form = useRef<HTMLFormElement | null>(null);
  const finished = xp !== null;

  const asked = rows.flatMap((row, r) =>
    r === 0 ? [] : row.cells.flatMap((cell, c) => (cell.value === null ? [] : [{ key: cellKey(r, c), value: cell.value }])),
  );
  const isRight = (key: string) => checked[key] !== undefined && checked[key] === typed[key] && !mistakes[key];

  const check = () => {
    const wrong = Object.fromEntries(
      asked.flatMap(({ key, value }) => {
        const mistake = cellMistake(value, typed[key] ?? '');
        return mistake ? [[key, mistake]] : [];
      }),
    );
    setMistakes(wrong);
    setChecked({ ...typed });
    setChecks(checks + 1);
    const count = Object.keys(wrong).length;
    if (count > 0) {
      playWrongSound(state.soundEnabled);
      form.current?.querySelector<HTMLInputElement>(`[data-cell="${Object.keys(wrong)[0]}"]`)?.focus();
      return;
    }
    (checks === 0 ? playVictorySound : playCorrectSound)(state.soundEnabled);
    setXp(changeActivity((activity, today) => finishTrace(activity, table.id, today)));
  };

  /** Enter sang ô trống kế tiếp, hết ô trống thì kiểm tra */
  const onEnter = (from: string) => {
    const at = asked.findIndex((a) => a.key === from);
    const next = [...asked.slice(at + 1), ...asked.slice(0, at)].find((a) => !(typed[a.key] ?? '').trim());
    if (next) form.current?.querySelector<HTMLInputElement>(`[data-cell="${next.key}"]`)?.focus();
    else check();
  };

  const wrongCount = Object.keys(mistakes).length;
  const filled = asked.filter((a) => (typed[a.key] ?? '').trim()).length;
  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h2 className="text-xl font-black">{table.title}</h2>
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">{table.note}</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-start">
        <CodePane code={table.code} line={rows[activeRow]?.line} className="lg:sticky lg:top-20" />
        <form
          ref={form}
          className="min-w-0 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            check();
          }}
        >
          <div className={`overflow-x-auto p-3 sm:p-4 ${PANEL}`}>
            <table className="w-full border-separate border-spacing-x-1.5 border-spacing-y-2 text-sm">
              <thead>
                <tr>
                  <th className="px-1 text-left text-xs font-extrabold text-slate-500 dark:text-slate-400">Vừa chạy xong</th>
                  {table.watch.map((name) => (
                    <th key={name} className="px-1 text-left font-mono font-bold text-sky-700 dark:text-sky-300">
                      {columnName(name)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, r) => (
                  <tr key={r}>
                    <th scope="row" className="whitespace-nowrap px-1 text-left text-xs font-bold align-middle">
                      {rowName(row)}
                      {row.inFunction && (
                        <span className="block font-mono text-2xs text-violet-700 dark:text-violet-300">trong {row.inFunction}</span>
                      )}
                    </th>
                    {row.cells.map((cell, c) => {
                      const key = cellKey(r, c);
                      if (cell.value === null) {
                        return (
                          <td key={key} className="px-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                            chưa có
                          </td>
                        );
                      }
                      if (r === 0) {
                        return (
                          <td key={key}>
                            <span className="block rounded-xl border-2 border-transparent bg-slate-100 dark:bg-slate-800 px-2.5 py-1.5 font-mono font-bold">
                              {valueText(cell.value)}
                            </span>
                          </td>
                        );
                      }
                      const right = finished || isRight(key);
                      return (
                        <td key={key}>
                          <input
                            data-cell={key}
                            value={typed[key] ?? ''}
                            readOnly={right}
                            onChange={(e) => {
                              setTyped({ ...typed, [key]: e.target.value });
                              if (mistakes[key]) {
                                const rest = { ...mistakes };
                                delete rest[key];
                                setMistakes(rest);
                              }
                            }}
                            onFocus={() => setActiveRow(r)}
                            onKeyDown={(e) => {
                              if (e.key !== 'Enter') return;
                              e.preventDefault();
                              onEnter(key);
                            }}
                            aria-label={`${rowName(row)}${row.inFunction ? ` trong ${row.inFunction}` : ''}, ${columnName(cell.name)}`}
                            aria-invalid={Boolean(mistakes[key])}
                            title={mistakes[key]}
                            autoComplete="off"
                            autoCapitalize="off"
                            autoCorrect="off"
                            spellCheck={false}
                            size={Math.max(5, valueText(cell.value).length + 1)}
                            className={`w-full min-w-14 rounded-xl border-2 px-2.5 py-1.5 font-mono font-bold focus:outline-none ${
                              right
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                                : mistakes[key]
                                  ? 'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/50 dark:text-rose-200'
                                  : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-[#0E1726] focus:border-sky-500'
                            }`}
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {wrongCount > 0 && (
            <ul role="status" className="space-y-1 text-sm font-bold text-rose-700 dark:text-rose-300">
              {asked
                .filter((a) => mistakes[a.key])
                .slice(0, 3)
                .map(({ key }) => {
                  const [r, c] = key.split(':').map(Number);
                  return (
                    <li key={key}>
                      {rowName(rows[r])}, {columnName(table.watch[c])}: {mistakes[key]}
                    </li>
                  );
                })}
              {wrongCount > 3 && <li>Và {wrongCount - 3} ô nữa.</li>}
            </ul>
          )}

          {finished ? (
            <div
              role="status"
              className="rounded-2xl border-2 border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 p-4 space-y-3 animate-pop"
            >
              <p className="text-base font-black">
                Đúng hết {asked.length} ô{checks === 1 ? ' ngay lần đầu' : ''}!{xp > 0 && ` +${xp} XP`}
              </p>
              <div className="flex flex-wrap gap-3">
                {onNext && (
                  <DuoButton type="button" variant="green" onClick={onNext}>
                    BẢNG TIẾP THEO
                  </DuoButton>
                )}
                <DuoButton type="button" variant="outline" onClick={() => navigate('/practice/trace')}>
                  Danh sách bảng
                </DuoButton>
              </div>
            </div>
          ) : (
            <DuoButton type="submit" variant="green" size="lg" fullWidth disabled={filled === 0}>
              KIỂM TRA
            </DuoButton>
          )}
        </form>
      </div>

      {(finished || checks >= CHECKS_BEFORE_PLAYER) &&
        (showPlayer ? (
          <section className={`p-4 sm:p-5 space-y-4 ${PANEL}`} aria-label="Code chạy từng bước">
            <TracePlayer code={table.code} trace={trace} />
          </section>
        ) : (
          <DuoButton variant="blue" onClick={() => setShowPlayer(true)}>
            <ListOrdered className="h-4 w-4" /> Xem code chạy từng bước
          </DuoButton>
        ))}
    </div>
  );
};

export const TracePage: React.FC = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { state } = useAppStore();
  const at = TRACE_TABLES.findIndex((t) => t.id === params.get('id'));
  const table = TRACE_TABLES[at];
  const next = TRACE_TABLES[at + 1];
  const done = Object.keys(state.activity.traces).length;

  if (!table) {
    return (
      <GameFrame
        title={INFO.title}
        backTo="/practice"
        stats={
          <StatChip tone="emerald" label="Số bảng đã xong">
            {done}/{TRACE_TABLES.length}
          </StatChip>
        }
      >
        <TableList />
      </GameFrame>
    );
  }
  return (
    <GameFrame title={INFO.title} backTo="/practice/trace" width="wide">
      <TablePlay
        key={table.id}
        table={table}
        onNext={next ? () => navigate(`/practice/trace?id=${next.id}`) : undefined}
      />
    </GameFrame>
  );
};
