import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MAX_HEARTS } from '../lib/engine/grader.ts';
import { orderUnresolvedMistakes } from '../lib/engine/practice.ts';
import { toDateStr } from '../lib/engine/progress.ts';
import { dailyChallengeStreak, type ActivityState } from '../lib/engine/activity.ts';
import { finishedProjects, openProjects } from '../lib/engine/projectWork.ts';
import { learnedUnitIds } from '../lib/games/questions.ts';
import { cardCounts } from '../lib/practice/cards.ts';
import { PRACTICES, type PracticeId } from '../lib/practice/catalog.ts';
import { EXAM_FORMS, formatPoints } from '../lib/practice/exam.ts';
import { FLASHCARDS } from '../data/cards/index.ts';
import { useAppStore } from '../store/useAppStore.tsx';
import { PANEL } from '../components/games/GameFrame.tsx';
import {
  Cards3DIcon,
  Custom3DIcon,
  Daily3DIcon,
  Exam3DIcon,
  Lab3DIcon,
  Output3DIcon,
  Project3DIcon,
  Start3DIcon,
  Trace3DIcon,
} from '../components/icons/GameIcons.tsx';
import { Book3DIcon, Heart3DIcon, NavPractice3DIcon } from '../components/icons/PyHeroIcons.tsx';
import { DuoButton } from '../components/ui/DuoButton.tsx';

const PRACTICE_ICONS: Record<PracticeId, React.FC<{ size?: number; className?: string }>> = {
  daily: Daily3DIcon,
  custom: Custom3DIcon,
  cards: Cards3DIcon,
  exam: Exam3DIcon,
  trace: Trace3DIcon,
  output: Output3DIcon,
  lab: Lab3DIcon,
  project: Project3DIcon,
  start: Start3DIcon,
};

/** Dòng nhắc dưới mỗi cách luyện. Không có gì để nhắc thì trả về null. */
function practiceNote(id: PracticeId, activity: ActivityState, learned: readonly string[], today: string): string | null {
  switch (id) {
    case 'daily': {
      if (activity.daily[today] !== undefined) return 'Hôm nay đã xong';
      const streak = dailyChallengeStreak(activity, today);
      return streak > 0 ? `Giữ chuỗi ${streak} ngày` : 'Hôm nay chưa làm';
    }
    case 'cards': {
      const { due } = cardCounts(FLASHCARDS.filter((c) => learned.includes(c.unitId)), activity.cards, today);
      return due > 0 ? `${due} thẻ tới hạn ôn` : null;
    }
    case 'exam': {
      const best = Math.max(...EXAM_FORMS.map((f) => activity.games[`exam:${f.id}`]?.best ?? -1));
      return best >= 0 ? `Điểm cao nhất: ${formatPoints(best / 10)}` : null;
    }
    case 'trace': {
      const done = Object.keys(activity.traces).length;
      return done > 0 ? `Đã xong ${done} bảng` : null;
    }
    case 'lab': {
      const done = Object.keys(activity.labs).length;
      return done > 0 ? `Đã giải ${done} thử thách` : null;
    }
    case 'project': {
      const [open] = openProjects(activity.projects);
      if (open) return `Đang làm: ${open.title}, bước ${open.work.step + 1}/${open.steps}`;
      const done = finishedProjects(activity.projects);
      return done > 0 ? `Đã xong ${done} dự án` : null;
    }
    default:
      return null;
  }
}

const PracticeKinds: React.FC = () => {
  const navigate = useNavigate();
  const { state } = useAppStore();
  const today = toDateStr(new Date());
  const learned = learnedUnitIds(state.completedNodes);
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      {PRACTICES.map((practice) => {
        const Icon = PRACTICE_ICONS[practice.id];
        const note = practiceNote(practice.id, state.activity, learned, today);
        return (
          <button
            key={practice.id}
            type="button"
            onClick={() => navigate(`/practice/${practice.id}`)}
            className={`flex items-center gap-4 p-4 text-left cursor-pointer transition-transform hover:-translate-y-0.5 active:translate-y-0.5 ${PANEL}`}
          >
            <span
              className={`h-16 w-16 shrink-0 rounded-2xl bg-gradient-to-br ${practice.tile} flex items-center justify-center`}
            >
              <Icon size={38} />
            </span>
            <span className="min-w-0 space-y-0.5">
              <span className="block text-base font-black">{practice.title}</span>
              <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">{practice.tagline}</span>
              {note && <span className="block text-xs font-black text-amber-700 dark:text-amber-300">{note}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
};

/** Thẻ dẫn sang sổ lỗi sai, chỉ nói hôm nay cần ôn bao nhiêu câu */
const NotebookCard: React.FC = () => {
  const navigate = useNavigate();
  const { state } = useAppStore();
  const { due, notDue } = orderUnresolvedMistakes(state.mistakes, toDateStr(new Date()));
  const open = due.length + notDue.length;
  const known = Object.keys(state.mistakes).length - open;
  return (
    <div className={`flex flex-col sm:flex-row sm:items-center gap-4 p-5 sm:p-6 ${PANEL}`}>
      <span className="h-16 w-16 shrink-0 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
        <Book3DIcon size={38} />
      </span>
      <div className="min-w-0 flex-1 space-y-1">
        <h2 className="text-lg font-black">Sổ lỗi sai</h2>
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
          {open === 0
            ? 'Chưa có câu nào cần ôn. Câu nào làm sai sẽ được ghi vào đây.'
            : `${due.length > 0 ? `${due.length} câu đến hạn ôn hôm nay` : 'Hôm nay đã ôn xong'}, còn ${open} câu chưa nhớ${known > 0 ? `, đã nhớ ${known} câu` : ''}.`}
        </p>
      </div>
      <div className="flex flex-wrap gap-3 shrink-0">
        {due.length > 0 && (
          <DuoButton variant="blue" onClick={() => navigate('/practice/mistakes/drill')}>
            Ôn ngay
          </DuoButton>
        )}
        <DuoButton variant="outline" onClick={() => navigate('/practice/mistakes')}>
          Mở sổ
        </DuoButton>
      </div>
    </div>
  );
};

export const PracticePage: React.FC = () => {
  const navigate = useNavigate();
  const { state } = useAppStore();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Thẻ Hồi Tim 3D */}
      <div className="rounded-3xl border-2 border-rose-200 dark:border-rose-900 bg-white dark:bg-[#131F2E] p-6 shadow-[0_4px_0_#FECDD3] dark:shadow-[0_4px_0_#4C0519] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-rose-600 dark:text-rose-400 font-black text-xs uppercase tracking-wider">
              <NavPractice3DIcon size={24} />
              <span>Phòng luyện Hồi tim</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              Hiện có {state.hearts}/{MAX_HEARTS} Tim năng lượng
            </h1>
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              Hoàn thành phiên luyện nhanh 5 câu để nhận ngay <strong>+1 Tim</strong> và ôn lại những chặng đã học.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border-2 border-rose-200 dark:border-rose-800 px-4 py-3">
            {Array.from({ length: MAX_HEARTS }, (_, i) => (
              <Heart3DIcon key={i} size={32} filled={i < state.hearts} />
            ))}
          </div>
        </div>

        <DuoButton variant="green" size="lg" onClick={() => navigate('/practice/hearts')}>
          <NavPractice3DIcon size={22} /> LUYỆN 5 CÂU HỒI +1 TIM
        </DuoButton>
      </div>

      <NotebookCard />

      <PracticeKinds />
    </div>
  );
};
