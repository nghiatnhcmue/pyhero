import React, { useRef, useState } from 'react';
import { gameInfo } from '../../lib/games/catalog.ts';
import { loadRunPool, useDelay, useUnitScope } from '../../lib/games/hooks.ts';
import { freshFirst, rememberSeen } from '../../lib/games/questions.ts';
import {
  MAX_PENDING_ERRORS,
  TYPING_SNIPPETS,
  deleteBack,
  pendingErrors,
  typingAccuracy,
  typingScore,
  typingSnippets,
  typingXp,
  withAutoIndent,
  wordsPerMinute,
} from '../../lib/games/typing.ts';
import { tokenizePython, TOKEN_CLASSES } from '../../lib/editor/pythonHighlight.ts';
import { playCorrectSound } from '../../lib/sound.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { Typing3DIcon } from '../../components/icons/GameIcons.tsx';
import { GameFrame, StatChip } from '../../components/games/GameFrame.tsx';
import { GameOver } from '../../components/games/GameOver.tsx';
import { GameStart, ScopeSelect } from '../../components/games/GameStart.tsx';
import { DuoButton } from '../../components/ui/DuoButton.tsx';

const GAME = gameInfo('typing');

/** Đoạn mẫu: chữ đã gõ đúng sáng lên, chữ gõ sai có nền đỏ, vạch nhấp nháy ở chỗ đang gõ */
const Target: React.FC<{ code: string; typed: string; focused: boolean }> = ({ code, typed, focused }) => {
  let at = 0;
  return (
    <pre className="whitespace-pre font-mono text-[0.9375rem] sm:text-lg leading-9">
      {tokenizePython(code).map((line, i, all) => {
        const row = (
          <React.Fragment key={i}>
            {line.map((token, k) => (
              <React.Fragment key={k}>
                {[...token.text].map((ch) => {
                  const pos = at++;
                  const done = pos < typed.length;
                  const bad = done && typed[pos] !== ch;
                  return (
                    <span
                      key={pos}
                      className={`${done ? (bad ? 'bg-rose-600 text-white rounded-sm' : TOKEN_CLASSES[token.kind]) : 'text-slate-400'} ${
                        pos === typed.length && focused ? 'typing-caret' : ''
                      }`}
                    >
                      {ch}
                    </span>
                  );
                })}
              </React.Fragment>
            ))}
            {i < all.length - 1 &&
              (() => {
                const pos = at++;
                const bad = pos < typed.length && typed[pos] !== '\n';
                return (
                  <span
                    className={`${bad ? 'bg-rose-600 text-white rounded-sm' : pos === typed.length ? 'text-slate-400' : 'text-transparent'} ${
                      pos === typed.length && focused ? 'typing-caret' : ''
                    }`}
                  >
                    ↵{'\n'}
                  </span>
                );
              })()}
          </React.Fragment>
        );
        return row;
      })}
    </pre>
  );
};

export const TypingPage: React.FC = () => {
  const { state, finishGame } = useAppStore();
  const { scope, setScope, unitIds, learned } = useUnitScope();
  const [phase, setPhase] = useState<'start' | 'play' | 'over'>('start');
  const [loading, setLoading] = useState(false);
  const [snippets, setSnippets] = useState<ReturnType<typeof typingSnippets>>([]);
  const [at, setAt] = useState(0);
  const [typed, setTyped] = useState('');
  const [mistakes, setMistakes] = useState(0);
  const [focused, setFocused] = useState(false);
  const [usesIme, setUsesIme] = useState(false);
  const [spent, setSpent] = useState(0);
  const [result, setResult] = useState<ReturnType<typeof finishGame> | null>(null);
  /** Thời điểm bấm phím đầu tiên của đoạn này */
  const startedAt = useRef(0);
  const box = useRef<HTMLTextAreaElement | null>(null);
  const delay = useDelay();

  const code = snippets[at]?.code ?? '';
  const chars = snippets.reduce((sum, s) => sum + s.code.length, 0);
  const wpm = wordsPerMinute(chars, spent);
  const accuracy = typingAccuracy(chars, mistakes);

  const start = async () => {
    setLoading(true);
    const all = freshFirst(typingSnippets(await loadRunPool(unitIds))).slice(0, TYPING_SNIPPETS);
    // Đoạn ngắn trước để quen tay
    setSnippets(all.sort((a, b) => a.code.length - b.code.length));
    setAt(0);
    setTyped('');
    setMistakes(0);
    setSpent(0);
    setUsesIme(false);
    setLoading(false);
    setPhase('play');
  };

  const onType = (raw: string) => {
    if (raw === typed || typed === code) return;
    if (raw.length < typed.length) {
      // Xóa một ký tự thì tính cả phần thụt lề đã tự thêm, xóa nhiều thì theo đúng ô nhập
      setTyped(raw.length === typed.length - 1 ? deleteBack(code, typed) : code.startsWith(raw) ? raw : typed.slice(0, raw.length));
      return;
    }
    if (/[^\x00-\x7f]/.test(raw)) {
      setUsesIme(true);
      return;
    }
    if (pendingErrors(code, typed) >= MAX_PENDING_ERRORS) return;
    if (typed === '') startedAt.current = performance.now();
    const plain = raw.slice(0, code.length);
    let wrong = 0;
    for (let i = typed.length; i < plain.length; i++) if (plain[i] !== code[i]) wrong += 1;
    setMistakes((n) => n + wrong);
    const next = withAutoIndent(code, plain);
    setTyped(next);
    if (next !== code) return;

    const total = spent + (performance.now() - startedAt.current);
    setSpent(total);
    playCorrectSound(state.soundEnabled);
    delay(() => {
      if (at + 1 < snippets.length) {
        setAt(at + 1);
        setTyped('');
        return;
      }
      const finalAccuracy = typingAccuracy(chars, mistakes + wrong);
      rememberSeen(snippets.map((s) => s.id));
      setResult(
        finishGame({
          key: 'typing',
          score: typingScore(wordsPerMinute(chars, total), finalAccuracy),
          xp: typingXp(finalAccuracy),
        }),
      );
      setPhase('over');
    }, 700);
  };

  const best = state.activity.games.typing?.best;
  return (
    <GameFrame
      title={GAME.title}
      stats={
        phase === 'play' && (
          <>
            <StatChip tone={mistakes > 0 ? 'rose' : 'emerald'} label="Số lần gõ sai">
              {mistakes} lỗi
            </StatChip>
            <StatChip label="Đoạn code">
              {at + 1}/{snippets.length}
            </StatChip>
          </>
        )
      }
    >
      {phase === 'start' && (
        <GameStart
          {...GAME}
          icon={<Typing3DIcon size={48} />}
          best={best === undefined ? undefined : `Kỷ lục của bạn: ${best} điểm`}
          loading={loading}
          onStart={() => void start()}
        >
          <ScopeSelect scope={scope} learnedCount={learned.length} onChange={setScope} label="Đoạn code lấy từ" />
        </GameStart>
      )}

      {phase === 'play' && snippets.length === 0 && (
        <div className="py-10 text-center space-y-4">
          <p className="text-sm font-bold">Unit này chưa có đoạn code nào hợp để luyện gõ.</p>
          <DuoButton variant="outline" onClick={() => setPhase('start')}>
            Chọn Unit khác
          </DuoButton>
        </div>
      )}

      {phase === 'play' && code && (
        <div className="space-y-4">
          <label className="relative block cursor-text overflow-hidden rounded-2xl border border-slate-700/80 bg-[#0F172A] shadow-lg">
            <span className="flex items-center justify-between px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 font-mono text-xs text-slate-400">
              <span>go_theo.py</span>
              <span>
                {typed.length}/{code.length}
              </span>
            </span>
            <span className="block overflow-x-auto px-5 py-5">
              <Target code={code} typed={typed} focused={focused} />
            </span>
            <textarea
              ref={(el) => {
                box.current = el;
                if (el && document.activeElement !== el) el.focus();
              }}
              value={typed}
              onChange={(e) => onType(e.target.value)}
              onKeyDown={(e) => {
                // Con trỏ luôn ở cuối, nên các phím di chuyển không có tác dụng
                if (/^(Arrow|Home|End|Page)/.test(e.key)) e.preventDefault();
                if (e.key === 'Tab') e.preventDefault();
              }}
              onSelect={(e) => {
                const el = e.currentTarget;
                if (el.selectionEnd !== el.value.length || el.selectionStart !== el.value.length) {
                  el.setSelectionRange(el.value.length, el.value.length);
                }
              }}
              onPaste={(e) => e.preventDefault()}
              onDrop={(e) => e.preventDefault()}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              aria-label="Gõ lại đoạn code phía trên"
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              className="absolute inset-0 h-full w-full resize-none opacity-0"
            />
          </label>
          <p role="status" className="min-h-5 text-sm font-bold text-slate-600 dark:text-slate-300">
            {usesIme
              ? 'Máy đang bật bộ gõ tiếng Việt. Chuyển sang gõ tiếng Anh rồi gõ tiếp nhé.'
              : pendingErrors(code, typed) >= MAX_PENDING_ERRORS
                ? 'Đang sai mấy ký tự liền nhau. Xóa lùi tới chỗ đỏ đầu tiên rồi gõ lại.'
                : !focused
                  ? 'Bấm vào đoạn code để gõ tiếp.'
                  : typed === ''
                    ? 'Đồng hồ chạy từ phím đầu tiên.'
                    : ''}
          </p>
        </div>
      )}

      {phase === 'over' && result && (
        <GameOver
          title={`${typingScore(wpm, accuracy)} điểm`}
          mood="cheering"
          celebrate
          isRecord={result.isRecord}
          stats={[
            { label: 'Từ mỗi phút', value: String(wpm) },
            { label: 'Chính xác', value: `${accuracy}%` },
            { label: 'Thời gian', value: `${Math.round(spent / 1000)}s` },
          ]}
          xp={result.xp}
          onReplay={() => void start()}
        />
      )}
    </GameFrame>
  );
};
