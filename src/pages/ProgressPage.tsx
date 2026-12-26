import React, { useState } from 'react';
import { Printer } from 'lucide-react';
import { badgeViews } from '../lib/engine/badges.ts';
import { toDateStr } from '../lib/engine/progress.ts';
import { planView } from '../lib/engine/today.ts';
import { COURSE_PARTS } from '../lib/practice/parts.ts';
import { useScrollToHash } from '../lib/useScrollToHash.ts';
import { useAppStore } from '../store/useAppStore.tsx';
import { FocusPanel } from '../components/focus/FocusPanel.tsx';
import { PANEL } from '../components/games/GameFrame.tsx';
import { BadgeShelf } from '../components/progress/Badges.tsx';
import { MyCode } from '../components/progress/MyCode.tsx';
import { PartReview } from '../components/progress/PartReview.tsx';
import { PlanDialog } from '../components/progress/PlanDialog.tsx';
import { PlanLine } from '../components/progress/PlanLine.tsx';
import { ProgressOverview } from '../components/progress/ProgressOverview.tsx';
import { ReportSheet } from '../components/progress/ReportSheet.tsx';
import { DuoButton } from '../components/ui/DuoButton.tsx';

export const ProgressPage: React.FC = () => {
  const { state, streakToday } = useAppStore();
  const [planning, setPlanning] = useState(false);
  const today = toDateStr(new Date());
  const badges = badgeViews(state);
  const earned = badges.reduce((sum, b) => sum + b.tier, 0);
  const { plan } = state.activity;
  const view = planView(plan, state, today);
  const session = state.studentSession;

  useScrollToHash();

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-black">Tiến bộ</h1>
        {session && (
          <DuoButton variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> In báo cáo
          </DuoButton>
        )}
      </header>

      <section className={`flex flex-col sm:flex-row sm:items-center gap-4 p-5 sm:p-6 ${PANEL}`}>
        <div className="min-w-0 flex-1 space-y-1">
          <h2 className="text-lg font-black">Kế hoạch học</h2>
          {view ? (
            <PlanLine plan={plan} view={view} />
          ) : (
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              Chọn đích và ngày muốn học xong, PyHero sẽ chia ra mỗi ngày cần học bao nhiêu chặng.
            </p>
          )}
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">Mục tiêu mỗi ngày: {plan.goalXp} XP.</p>
        </div>
        <DuoButton variant={view ? 'outline' : 'blue'} className="shrink-0" onClick={() => setPlanning(true)}>
          {view ? 'Đổi kế hoạch' : 'Đặt kế hoạch'}
        </DuoButton>
      </section>

      <section id="focus" className={`scroll-mt-20 p-5 sm:p-6 space-y-3 ${PANEL}`}>
        <h2 className="text-lg font-black">Đồng hồ tập trung</h2>
        <FocusPanel />
      </section>

      <ProgressOverview progress={state} today={today} withLinks />

      <section id="review" className={`scroll-mt-20 p-5 sm:p-6 space-y-4 ${PANEL}`}>
        <h2 className="text-lg font-black">Tổng ôn</h2>
        {COURSE_PARTS.map((part) => (
          <PartReview key={part.id} part={part} backTo="/progress" />
        ))}
      </section>

      <section id="code" className={`scroll-mt-20 p-5 sm:p-6 space-y-3 ${PANEL}`}>
        <h2 className="text-lg font-black">Code tôi đã viết</h2>
        <MyCode />
      </section>

      <section id="badges" className={`scroll-mt-20 p-5 sm:p-6 space-y-4 ${PANEL}`}>
        <div className="space-y-1">
          <h2 className="text-lg font-black">
            Huy hiệu
            <span className="ml-2 text-sm font-bold text-slate-500 dark:text-slate-400">
              {earned}/{badges.length * 3} bậc
            </span>
          </h2>
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            Mỗi huy hiệu có ba bậc Đồng, Bạc, Vàng. Đã nhận rồi thì không mất.
          </p>
        </div>
        <BadgeShelf badges={badges} />
      </section>

      {planning && <PlanDialog onClose={() => setPlanning(false)} />}
      {session && (
        <ReportSheet
          progress={state}
          student={session.student}
          className={session.classroom.name}
          streak={streakToday}
          today={today}
        />
      )}
    </div>
  );
};
