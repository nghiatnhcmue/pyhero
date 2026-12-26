import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CURRICULUM_UNITS, getUnitById } from '../../data/curriculum/index.ts';
import { nextNode } from '../../lib/engine/today.ts';
import { useKeyDown } from '../../lib/games/hooks.ts';
import { rememberSeen, type GameQuestion } from '../../lib/games/questions.ts';
import { practiceInfo } from '../../lib/practice/catalog.ts';
import { MAX_ASKS, placementQuestion, placementStep, type PlacementAnswer } from '../../lib/practice/placement.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { Start3DIcon } from '../../components/icons/GameIcons.tsx';
import { GameFrame, PANEL, StatChip } from '../../components/games/GameFrame.tsx';
import { GameOver, MissedList } from '../../components/games/GameOver.tsx';
import { GameStart } from '../../components/games/GameStart.tsx';
import { AnswerGrid, QuestionBody } from '../../components/games/QuestionCard.tsx';
import { DuoButton } from '../../components/ui/DuoButton.tsx';

const INFO = practiceInfo('start');

interface Reply {
  question: GameQuestion;
  answer: PlacementAnswer;
  picked: number | null;
}

const unitOf = (question: GameQuestion) => getUnitById(question.unitId)!;

export const PlacementPage: React.FC = () => {
  const navigate = useNavigate();
  const { state, allUnlockedUnitIds, unlockUnits } = useAppStore();
  const [replies, setReplies] = useState<Reply[]>([]);
  const [question, setQuestion] = useState<GameQuestion | null>(null);
  const [chosen, setChosen] = useState<number | null>(null);
  /** Unit nên bắt đầu, có khi đã trả lời đủ câu */
  const [startAt, setStartAt] = useState<number | null>(null);

  const proceed = (done: Reply[]) => {
    const step = placementStep(done.map((r) => ({ unit: unitOf(r.question).number, answer: r.answer })));
    const finished = 'startAt' in step;
    setReplies(done);
    setChosen(null);
    setQuestion(finished ? null : placementQuestion(step.ask, done.map((r) => r.question.id)));
    setStartAt(finished ? step.startAt : null);
    if (finished) rememberSeen(done.map((r) => r.question.id));
    window.scrollTo({ top: 0 });
  };

  const reply = (picked: number | null) => {
    if (!question) return;
    const answer = picked === null ? 'unknown' : picked === question.correctIndex ? 'right' : 'wrong';
    proceed([...replies, { question, answer, picked }]);
  };

  useKeyDown((e) => {
    if (!question) return;
    if (/^[1-4]$/.test(e.key) && Number(e.key) <= question.options.length) setChosen(Number(e.key) - 1);
    if (e.key === 'Enter' && chosen !== null && (e.target as HTMLElement | null)?.tagName !== 'BUTTON') reply(chosen);
  });

  const missed = replies.filter((r) => r.answer !== 'right');
  const knowsAll = startAt !== null && startAt > CURRICULUM_UNITS.length;
  const target = CURRICULUM_UNITS[Math.min(startAt ?? 1, CURRICULUM_UNITS.length) - 1];
  const learningAt = nextNode(state, allUnlockedUnitIds)?.unit.number ?? CURRICULUM_UNITS.length;
  const shaky = [...new Set(missed.map((r) => unitOf(r.question)))]
    .filter((unit) => startAt !== null && unit.number < startAt)
    .sort((a, b) => a.number - b.number);

  const startLearning = () => {
    unlockUnits(CURRICULUM_UNITS.slice(1, target.number).map((unit) => unit.id));
    navigate(knowsAll ? '/team?tab=topic' : `/#${target.id}`);
  };

  return (
    <GameFrame
      title={INFO.title}
      backTo="/practice"
      stats={question && <StatChip label={`Nhiều nhất ${MAX_ASKS} câu`}>Câu {replies.length + 1}</StatChip>}
    >
      {!question && startAt === null && (
        <GameStart {...INFO} icon={<Start3DIcon size={48} />} showXpNote={false} onStart={() => proceed([])} />
      )}

      {question && (
        <div key={question.id} className="space-y-5">
          <p className="text-sm font-black text-slate-600 dark:text-slate-300">
            Unit {unitOf(question).number}: {unitOf(question).title}
          </p>
          <QuestionBody question={question} fill={chosen === null ? undefined : question.options[chosen]} />
          <AnswerGrid options={question.options} mono={question.mono} picked={null} chosen={chosen} onPick={setChosen} />
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <DuoButton variant="outline" onClick={() => reply(null)}>
              Mình chưa học phần này
            </DuoButton>
            <DuoButton variant="green" disabled={chosen === null} onClick={() => reply(chosen)}>
              TRẢ LỜI
            </DuoButton>
          </div>
        </div>
      )}

      {startAt !== null && (
        <GameOver
          title={knowsAll ? 'Bạn đã nắm gần hết lộ trình' : `Nên học từ Unit ${target.number}: ${target.title}`}
          mood="cheering"
          celebrate={false}
          stats={[
            { label: 'Câu đúng', value: `${replies.length - missed.length}/${replies.length}` },
            { label: 'Unit đã nắm', value: `${startAt - 1}/${CURRICULUM_UNITS.length}` },
          ]}
          next={{ label: knowsAll ? 'LUYỆN ĐỀ THEO CHỦ ĐỀ' : `HỌC TỪ UNIT ${target.number}`, onClick: startLearning }}
          replayLabel="Làm lại"
          onReplay={() => proceed([])}
          backTo="/practice"
          backLabel="Để sau"
        >
          <div className={`p-5 space-y-2 text-sm font-semibold leading-relaxed ${PANEL}`}>
            {!knowsAll && learningAt > target.number && (
              <p>Bạn đang học tới Unit {learningAt}, nhưng ở phần trước còn chỗ chưa chắc.</p>
            )}
            {!knowsAll && target.number > 1 && <p>Các Unit đứng trước cũng được mở, để xem lại lúc nào cũng được.</p>}
            {!knowsAll && target.number === 1 && <p>Học lần lượt từ đầu, mỗi chặng chỉ vài câu.</p>}
            {knowsAll && <p>Mọi Unit đều được mở. Bạn có thể làm đề tổng ôn, hoặc luyện đề trong mục Đội tuyển.</p>}
            {shaky.length > 0 && <p>Nên xem lại thêm: {shaky.map((unit) => `Unit ${unit.number} (${unit.title})`).join(', ')}.</p>}
          </div>
          <MissedList missed={missed.filter((r) => r.answer === 'wrong')} />
        </GameOver>
      )}
    </GameFrame>
  );
};
