import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Check, ChevronRight, ClipboardList, Cloud, FastForward, RefreshCw } from 'lucide-react';
import {
  CURRICULUM_PARTS,
  CURRICULUM_UNITS,
  TOTAL_NODES_COUNT,
  isNodeUnlocked,
  isUnitUnlocked,
} from '../data/curriculum/index.ts';
import { PROJECT_LIST, type ProjectInfo } from '../data/projects/list.ts';
import { getHeroRank } from '../lib/engine/grader.ts';
import { toDateStr } from '../lib/engine/progress.ts';
import { practiceInfo } from '../lib/practice/catalog.ts';
import { COURSE_PARTS } from '../lib/practice/parts.ts';
import { useAppStore } from '../store/useAppStore.tsx';
import type { CurriculumUnit, LessonNode } from '../types/curriculum.ts';
import { AssignmentCard, useOrderedAssignments } from '../components/classroom/AssignmentCard.tsx';
import { HandbookModal } from '../components/handbook/HandbookModal.tsx';
import { PANEL } from '../components/games/GameFrame.tsx';
import { Boss3DIcon, NavVideo3DIcon, Project3DIcon } from '../components/icons/GameIcons.tsx';
import { RankCrestIcon } from '../components/icons/HeroAvatars.tsx';
import {
  BoltGem3DIcon,
  Book3DIcon,
  Chest3DIcon,
  Lock3DIcon,
  NavBank3DIcon,
  NodeBoltReview3DIcon,
  NodeBugRadar3DIcon,
  NodeCodeBlocks3DIcon,
  NodeCrownSword3DIcon,
  NodeStar3DIcon,
  QuestTarget3DIcon,
} from '../components/icons/PyHeroIcons.tsx';
import { PartReview } from '../components/progress/PartReview.tsx';
import { TodayCard } from '../components/progress/TodayCard.tsx';
import { BibiMascot, type BibiMood } from '../components/ui/BibiMascot.tsx';
import { DuoButton } from '../components/ui/DuoButton.tsx';

/** Số bài giao hiện ngay trên bản đồ, phần còn lại xem ở trang Lớp học */
const MAP_ASSIGNMENTS = 2;
const TRAIL_STAGE_W = 360;
const NODE_STEP_Y = 122;
const FIRST_NODE_Y = 62;

function getNodeOffsetX(unitIdx: number, nodeIdx: number): number {
  const base = [0, -48, -78, -40, 38, 66, 0][nodeIdx] ?? 0;
  return unitIdx % 2 === 0 ? base : -base;
}

function renderNodeIcon(node: LessonNode, unlocked: boolean, done: boolean) {
  if (!unlocked) return <Lock3DIcon size={28} />;
  if (node.kind === 'boss') return <NodeCrownSword3DIcon size={36} />;
  if (done) return <Check className="h-8 w-8 stroke-[3.4] text-amber-950" />;
  switch (node.kind) {
    case 'concept':
      return <NodeStar3DIcon size={34} />;
    case 'practice':
      return <NodeCodeBlocks3DIcon size={32} />;
    case 'bug_hunter':
      return <NodeBugRadar3DIcon size={32} />;
    case 'review':
      return <NodeBoltReview3DIcon size={32} />;
    case 'lab':
      return <NodeCodeBlocks3DIcon size={32} />;
    case 'extra':
      return <NodeStar3DIcon size={32} />;
  }
}

/** Cuối Unit: dự án dùng đúng những gì vừa học */
const UnitProject: React.FC<{ project: ProjectInfo }> = ({ project }) => {
  const navigate = useNavigate();
  const { state } = useAppStore();
  const work = state.activity.projects[project.id];
  const done = (work?.best ?? 0) >= project.steps;
  return (
    <button
      type="button"
      onClick={() => navigate(`/practice/project?id=${project.id}`)}
      className={`flex w-full items-center gap-3.5 p-3.5 sm:p-4 text-left cursor-pointer transition-transform hover:-translate-y-0.5 ${PANEL}`}
    >
      <span
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${practiceInfo('project').tile}`}
      >
        <Project3DIcon size={30} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm sm:text-base font-black">Dự án nhỏ: {project.title}</span>
        <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
          {done
            ? 'Bạn đã làm xong dự án này'
            : work && work.step > 0
              ? `Đang ở bước ${work.step + 1}/${project.steps}`
              : `Tự làm trọn một chương trình qua ${project.steps} bước`}
        </span>
      </span>
      {done ? (
        <Check aria-hidden="true" className="h-6 w-6 shrink-0 stroke-[3.4] text-emerald-700 dark:text-emerald-400" />
      ) : (
        <ChevronRight aria-hidden="true" className="h-6 w-6 shrink-0 text-slate-400" />
      )}
    </button>
  );
};

export const LearnMapPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { state, syncStatus, allUnlockedUnitIds, syncClassroomNow } = useAppStore();
  const assignments = useOrderedAssignments();
  const [handbookUnit, setHandbookUnit] = useState<CurriculumUnit | null>(null);
  const [syncingNow, setSyncingNow] = useState(false);

  const onMap = useRef(false);
  useEffect(() => {
    const id = location.hash.replace(/^#/, '');
    const timer = window.setTimeout(() => {
      // Vừa từ trang khác sang thì tới thẳng nơi, đang ở bản đồ thì cuộn từ từ để thấy mình đi đâu
      if (id) document.getElementById(id)?.scrollIntoView({ behavior: onMap.current ? 'smooth' : 'instant', block: 'start' });
      onMap.current = true;
    }, 60);
    return () => window.clearTimeout(timer);
    // key đổi cả khi bấm lại đúng đường dẫn cũ, để nút "Học Unit" lần nào cũng cuộn tới nơi
  }, [location.hash, location.key]);

  const completedCount = Object.keys(state.completedNodes).length;
  const rank = getHeroRank(state.xp);
  // App có thể mở qua nửa đêm: số liệu của ngày cũ không được tính cho hôm nay
  const activeToday = state.lastActiveDate === toDateStr(new Date());
  const todayXp = activeToday ? state.todayXp : 0;
  const todayPerfectNodes = activeToday ? state.todayPerfectNodes : 0;
  const todayNodesDone = activeToday ? state.todayNodesDone : 0;
  const todayBossPassed = activeToday ? state.todayBossPassed : 0;
  const { goalXp } = state.activity.plan;
  const dailyPct = Math.min(100, Math.round((todayXp / goalXp) * 100));

  const dailyQuests = [
    {
      id: 'q1',
      label: `Kiếm ${goalXp} XP hôm nay`,
      current: Math.min(todayXp, goalXp),
      target: goalXp,
      done: todayXp >= goalXp,
      Icon: BoltGem3DIcon,
    },
    {
      id: 'q2',
      label: 'Hoàn thành 1 chặng chính xác ≥ 90%',
      current: Math.min(todayPerfectNodes, 1),
      target: 1,
      done: todayPerfectNodes >= 1,
      Icon: QuestTarget3DIcon,
    },
    {
      id: 'q3',
      label: 'Chinh phục 2 chặng hoặc 1 Ải Boss',
      current: todayBossPassed >= 1 ? 2 : Math.min(todayNodesDone, 2),
      target: 2,
      done: todayNodesDone >= 2 || todayBossPassed >= 1,
      Icon: Chest3DIcon,
    },
  ];

  const handleCloudSyncNow = async () => {
    setSyncingNow(true);
    await syncClassroomNow();
    setSyncingNow(false);
  };

  const ringRadius = 24;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc - (dailyPct / 100) * ringCirc;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
      {/* Cột Bản đồ chính */}
      <div className="lg:col-span-8 space-y-8">
        {/* Banner giới thiệu / Nhiệm vụ lớp học */}
        {state.studentSession && assignments.length > 0 ? (
          <div className="rounded-3xl border-2 border-sky-300 dark:border-sky-800 bg-sky-50/90 dark:bg-sky-950/40 p-5 space-y-3 shadow-[0_4px_0_#BAE6FD] dark:shadow-[0_4px_0_#0C4A6E]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-black text-sky-800 dark:text-sky-200 text-sm">
                <ClipboardList className="h-5 w-5 shrink-0" />
                Nhiệm vụ được giao • {state.studentSession.classroom.name}
              </div>
              <button
                type="button"
                onClick={() => navigate('/classroom')}
                className="shrink-0 py-2 -my-2 text-xs font-extrabold text-sky-700 dark:text-sky-300 hover:underline cursor-pointer"
              >
                {assignments.length > MAP_ASSIGNMENTS ? `Xem cả ${assignments.length} bài →` : 'Vào lớp học →'}
              </button>
            </div>
            <div className="space-y-2.5">
              {assignments.slice(0, MAP_ASSIGNMENTS).map((asg) => (
                <AssignmentCard key={asg.id} assignment={asg} />
              ))}
            </div>
          </div>
        ) : (
          completedCount === 0 && (
            <div className="rounded-3xl border-2 border-emerald-200/90 dark:border-emerald-900/70 bg-white dark:bg-[#131F2E] p-4 sm:p-5 shadow-[0_4px_0_#DCFCE7] dark:shadow-[0_4px_0_#064E3B]">
              <BibiMascot
                mood="happy"
                size={84}
                bubbleText={`Chào mừng đến với PyHero! Hiệp sĩ Rắn Bibi sẽ đồng hành cùng bạn chinh phục ${CURRICULUM_UNITS.length} chuyên đề Python. Bắt đầu từ chặng đầu tiên bên dưới nhé!`}
              />
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Đã học Python rồi?</span>
                <DuoButton variant="outline" size="sm" onClick={() => navigate('/practice/start')}>
                  Tìm chỗ bắt đầu
                </DuoButton>
              </div>
            </div>
          )
        )}

        <TodayCard />

        {/* Thanh nhảy nhanh 3 Phần của lộ trình 23 Unit */}
        <div className="flex flex-wrap items-center gap-2">
          {CURRICULUM_PARTS.map((part, pIdx) => (
            <button
              key={part.firstUnit}
              type="button"
              onClick={() =>
                document.getElementById(`unit-${part.firstUnit}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
              className="rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] px-3.5 py-2 text-xs font-black text-slate-700 dark:text-slate-200 shadow-[0_2px_0_#CBD5E1] dark:shadow-[0_2px_0_#090F1A] hover:border-emerald-400 cursor-pointer"
            >
              Phần {pIdx + 1}: {part.title}
            </button>
          ))}
        </div>

        {/* Danh sách 23 Unit chia 3 Phần */}
        {CURRICULUM_UNITS.map((unit, uIdx) => {
          const partHeader = CURRICULUM_PARTS.find((p) => p.firstUnit === unit.number);
          const partIndex = CURRICULUM_PARTS.findIndex((p) => p.firstUnit === unit.number);
          const unitUnlocked = isUnitUnlocked(uIdx, state.completedNodes, allUnlockedUnitIds);
          const completedInUnit = unit.nodes.filter((n) => Boolean(state.completedNodes[n.id])).length;
          const stageHeight = FIRST_NODE_Y + (unit.nodes.length - 1) * NODE_STEP_Y + 72;
          const trailPoints = unit.nodes.map((_, nIdx) => ({
            cx: TRAIL_STAGE_W / 2 + getNodeOffsetX(uIdx, nIdx),
            cy: FIRST_NODE_Y + nIdx * NODE_STEP_Y,
          }));
          const mascotMoods: BibiMood[] = ['happy', 'thinking', 'cheering', 'boss'];
          const stageMascotMood = mascotMoods[uIdx % mascotMoods.length];
          const mascotOnRight = uIdx % 2 === 0;
          const project = PROJECT_LIST.find((p) => p.unit === unit.number);
          const finishedPart = COURSE_PARTS.find((part) => part.units.at(-1)!.id === unit.id);

          return (
            <section id={unit.id} key={unit.id} className="scroll-mt-20 space-y-3">
              {partHeader && (
                <div className="pt-2 pb-1 flex items-center gap-3">
                  <span className="shrink-0 whitespace-nowrap rounded-xl bg-slate-900 dark:bg-emerald-500 text-white dark:text-slate-950 px-3 py-1 text-xs font-black uppercase tracking-wider">
                    Phần {partIndex + 1}
                  </span>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">{partHeader.title}</h2>
                  <div className="h-0.5 flex-1 bg-slate-200 dark:bg-slate-800 rounded-full" />
                </div>
              )}

              {/* Unit Header Banner 3D nổi khối */}
              <div
                className={`relative overflow-hidden rounded-3xl bg-gradient-to-r ${unit.theme.bgClass} text-white p-5 sm:p-6 shadow-[0_6px_0_rgba(15,23,42,0.22)]`}
              >
                {/* Họa tiết code chìm trang trí */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute -right-4 -bottom-4 font-mono text-7xl font-black text-white/10"
                >
                  {'{py}'}
                </div>

                <div className="relative space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider">
                      <span className="rounded-lg bg-black/20 px-2.5 py-0.5">UNIT {unit.number}</span>
                      <span>
                        {completedInUnit}/{unit.nodes.length} chặng
                      </span>
                      {!unitUnlocked && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-black/30 px-2 py-0.5 text-2xs">
                          <Lock3DIcon size={14} /> Đang khóa
                        </span>
                      )}
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black tracking-tight">{unit.title}</h2>
                    <p className="text-xs sm:text-sm font-bold">{unit.subtitle}</p>
                    <div className="inline-flex items-center gap-1.5 rounded-xl bg-black/20 px-2.5 py-1 text-2xs font-extrabold">
                      <Book3DIcon size={15} />
                      <span>{unit.tinHoc10Ref}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setHandbookUnit(unit)}
                      className="inline-flex items-center gap-2 rounded-2xl bg-white text-slate-900 border-2 border-white/80 shadow-[0_4px_0_rgba(15,23,42,0.22)] hover:-translate-y-[1px] active:translate-y-[2px] active:shadow-[0_1px_0_rgba(15,23,42,0.22)] px-4 py-2.5 text-xs font-black transition cursor-pointer"
                    >
                      <Book3DIcon size={18} />
                      <span>SỔ TAY</span>
                    </button>
                    {[
                      { label: 'KHO BÀI', to: '/bank', Icon: NavBank3DIcon },
                      { label: 'VIDEO', to: '/videos', Icon: NavVideo3DIcon },
                      ...(unitUnlocked ? [{ label: 'ĐẤU TRÙM', to: '/games/boss', Icon: Boss3DIcon }] : []),
                    ].map(({ label, to, Icon }) => (
                      <button
                        key={to}
                        type="button"
                        onClick={() => navigate(`${to}?unit=${unit.id}`)}
                        className="inline-flex items-center gap-2 rounded-2xl bg-black/25 hover:bg-black/35 text-white border-2 border-white/30 px-3.5 py-2.5 text-xs font-black transition cursor-pointer"
                      >
                        <Icon size={18} />
                        <span>{label}</span>
                      </button>
                    ))}
                    {!unitUnlocked && (
                      <DuoButton
                        type="button"
                        size="sm"
                        variant="amber"
                        onClick={() => navigate(`/jump/${unit.id}`)}
                        title="Làm bài kiểm tra ngắn để mở khóa ngay Unit này"
                      >
                        <FastForward className="h-4 w-4" /> Học vượt
                      </DuoButton>
                    )}
                  </div>
                </div>
              </div>

              {/* Đường lượn sóng mở với SVG Path & 3D Cylindrical Stepping Stones */}
              <div className="map-canvas-bg rounded-3xl py-4 px-2 flex justify-center">
                <div
                  className="relative w-full"
                  style={{ maxWidth: TRAIL_STAGE_W, height: stageHeight }}
                >
                  {/* Đường cong nối tâm 7 chặng */}
                  <svg
                    width="100%"
                    height={stageHeight}
                    viewBox={`0 0 ${TRAIL_STAGE_W} ${stageHeight}`}
                    preserveAspectRatio="none"
                    className="absolute inset-0 pointer-events-none"
                    aria-hidden="true"
                  >
                    {trailPoints.slice(0, -1).map((p1, idx) => {
                      const p2 = trailPoints[idx + 1];
                      const midY = (p1.cy + p2.cy) / 2;
                      const d = `M ${p1.cx} ${p1.cy} C ${p1.cx} ${midY}, ${p2.cx} ${midY}, ${p2.cx} ${p2.cy}`;
                      const segCompleted = Boolean(state.completedNodes[unit.nodes[idx].id]);
                      return (
                        <path
                          key={idx}
                          d={d}
                          fill="none"
                          stroke={segCompleted ? '#58CC02' : '#CBD5E1'}
                          strokeWidth={segCompleted ? 8 : 6}
                          strokeLinecap="round"
                          vectorEffect="non-scaling-stroke"
                          strokeDasharray={segCompleted ? undefined : '10 12'}
                          className={segCompleted ? 'opacity-90' : 'opacity-65 dark:opacity-25'}
                        />
                      );
                    })}
                  </svg>

                  {/* Nhân vật Hiệp sĩ Trăn Bibi đứng cổ vũ bên đường */}
                  <div
                    className={`hidden sm:flex flex-col items-center absolute pointer-events-none ${
                      mascotOnRight ? 'right-0' : 'left-0'
                    }`}
                    style={{ top: FIRST_NODE_Y + NODE_STEP_Y * 2.1 }}
                  >
                    <BibiMascot mood={stageMascotMood} size={92} />
                  </div>

                  {/* 7 Trụ Nút Chặng 3D */}
                  {unit.nodes.map((node, nIdx) => {
                    const doneInfo = state.completedNodes[node.id];
                    const unlocked = isNodeUnlocked(unit, nIdx, unitUnlocked, state.completedNodes);
                    const isBoss = node.kind === 'boss';
                    const isLab = node.kind === 'lab';
                    const isExtra = node.kind === 'extra';
                    const isCurrent = unlocked && !doneInfo;
                    const pt = trailPoints[nIdx];

                    const pedestalColors = doneInfo
                      ? isBoss
                        ? 'bg-gradient-to-b from-purple-500 to-purple-600 shadow-[0_7px_0_#6B21A8,0_12px_18px_rgba(126,34,206,0.28)] active:shadow-[0_2px_0_#6B21A8]'
                        : 'bg-gradient-to-b from-amber-300 to-amber-400 shadow-[0_7px_0_#D97706,0_12px_18px_rgba(217,119,6,0.25)] active:shadow-[0_2px_0_#D97706]'
                      : unlocked
                        ? isBoss
                          ? 'bg-gradient-to-b from-purple-500 to-purple-700 shadow-[0_8px_0_#581C87,0_14px_20px_rgba(126,34,206,0.32)] active:shadow-[0_2px_0_#581C87]'
                          : isLab
                            ? 'bg-gradient-to-b from-teal-400 to-teal-600 shadow-[0_8px_0_#0F766E,0_14px_20px_rgba(13,148,136,0.28)] active:shadow-[0_2px_0_#0F766E]'
                            : isExtra
                              ? 'bg-gradient-to-b from-sky-400 to-indigo-500 shadow-[0_8px_0_#3730A3,0_14px_20px_rgba(59,130,246,0.28)] active:shadow-[0_2px_0_#3730A3]'
                              : 'bg-gradient-to-b from-[#65E00A] to-[#58CC02] shadow-[0_8px_0_#46A302,0_14px_20px_rgba(70,163,2,0.28)] active:shadow-[0_2px_0_#46A302]'
                        : 'bg-slate-200 dark:bg-slate-800 shadow-[0_7px_0_#CBD5E1] dark:shadow-[0_7px_0_#090F1A] cursor-not-allowed';

                    return (
                      <div
                        key={node.id}
                        style={{
                          left: `${(pt.cx / TRAIL_STAGE_W) * 100}%`,
                          top: pt.cy,
                          transform: 'translate(-50%, -50%)',
                        }}
                        className="absolute flex flex-col items-center text-center"
                      >
                        {isCurrent && (
                          <div className="absolute -top-11 z-10 whitespace-nowrap rounded-xl bg-white dark:bg-[#131F2E] border-2 border-[#58CC02] px-3 py-1 text-2xs font-black text-lime-700 dark:text-[#58CC02] shadow-[0_3px_0_#A7F3D0] dark:shadow-[0_3px_0_#064E3B] animate-bounce">
                            BẮT ĐẦU!
                          </div>
                        )}

                        <div className="relative flex items-center justify-center">
                          {isCurrent && (
                            <span className="absolute -inset-2.5 rounded-full border-4 border-[#58CC02]/50 animate-halo pointer-events-none" />
                          )}
                          <button
                            type="button"
                            disabled={!unlocked}
                            onClick={() => navigate(`/lesson/${node.id}`)}
                            aria-label={`Mở chặng ${node.title}`}
                            className={`relative flex items-center justify-center transition-all duration-100 select-none ${
                              isBoss ? 'w-[86px] h-[76px] rounded-[46%]' : 'w-[76px] h-[68px] rounded-[48%]'
                            } ${pedestalColors} ${
                              unlocked ? 'cursor-pointer hover:-translate-y-[2px] active:translate-y-[5px]' : ''
                            }`}
                          >
                            {/* Ánh phản quang mặt trụ 3D */}
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute top-1.5 left-4 right-4 h-3 rounded-full bg-white/30"
                            />
                            {renderNodeIcon(node, unlocked, Boolean(doneInfo))}
                          </button>
                        </div>

                        <div className="mt-3 w-44 pointer-events-none">
                          <div
                            className={`text-xs sm:text-[0.8125rem] font-black leading-tight ${
                              unlocked ? 'text-slate-800 dark:text-slate-100' : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {node.title}
                          </div>
                          <div className="text-2xs font-bold text-slate-500 dark:text-slate-400 mt-0.5">
                            {doneInfo
                              ? `Chính xác ${doneInfo.bestAccuracy}% • +${doneInfo.xpEarned} XP`
                              : `${isLab ? 'Thực hành • ' : isExtra ? 'Luyện thêm • ' : ''}+${node.xpReward} XP`}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {project && <UnitProject project={project} />}
              {finishedPart && (
                <div className={`p-4 sm:p-5 ${PANEL}`}>
                  <PartReview part={finishedPart} backTo="/" />
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Cột phụ bên phải */}
      <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
        {/* Thẻ Cấp bậc & Vòng tròn Mục tiêu XP */}
        <div className="rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-5 space-y-4 shadow-[0_4px_0_#E2E8F0] dark:shadow-[0_4px_0_#090F1A]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Cấp bậc Anh hùng
            </span>
            <span className="rounded-lg bg-emerald-100 dark:bg-emerald-950/60 px-2.5 py-0.5 text-xs font-black text-emerald-700 dark:text-emerald-300">
              {completedCount}/{TOTAL_NODES_COUNT} chặng
            </span>
          </div>

          <div className="flex items-center gap-3.5">
            <RankCrestIcon xp={state.xp} size={56} />
            <div>
              <div className="font-black text-lg text-slate-900 dark:text-white leading-tight">{rank.title}</div>
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mt-0.5">
                {rank.nextAt ? `Còn ${rank.nextAt - state.xp} XP lên hạng tiếp` : 'Đạt cấp bậc cao nhất!'}
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-black text-slate-700 dark:text-slate-200">Mục tiêu hôm nay</div>
              <div className="text-sm font-black text-sky-700 dark:text-sky-400">
                {todayXp} / {goalXp} XP
              </div>
            </div>
            <div className="relative h-16 w-16 shrink-0 flex items-center justify-center">
              <svg width="64" height="64" viewBox="0 0 64 64" className="-rotate-90">
                <circle
                  cx="32"
                  cy="32"
                  r={ringRadius}
                  fill="none"
                  strokeWidth="7"
                  className="stroke-slate-100 dark:stroke-slate-800"
                />
                <circle
                  cx="32"
                  cy="32"
                  r={ringRadius}
                  fill="none"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={ringOffset}
                  className="stroke-[#1CB0F6] transition-all duration-500"
                />
              </svg>
              <span className="absolute text-xs font-black text-slate-800 dark:text-slate-100">{dailyPct}%</span>
            </div>
          </div>
        </div>

        {/* Thẻ Nhiệm vụ hằng ngày */}
        <div className="rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-5 space-y-3.5 shadow-[0_4px_0_#E2E8F0] dark:shadow-[0_4px_0_#090F1A]">
          <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white">
            <QuestTarget3DIcon size={22} />
            <span>Nhiệm vụ hằng ngày</span>
          </div>
          <div className="space-y-3.5">
            {dailyQuests.map((q) => {
              const pct = Math.min(100, Math.round((q.current / q.target) * 100));
              const QIcon = q.Icon;
              return (
                <div key={q.id} className="flex items-center gap-3">
                  <QIcon size={24} className="shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className={q.done ? 'text-emerald-700 dark:text-emerald-400 line-through' : ''}>
                        {q.label}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400 font-black">
                        {q.current}/{q.target}
                      </span>
                    </div>
                    <div className="h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden p-0.5">
                      <div
                        className={`h-full rounded-full transition-all ${q.done ? 'bg-[#58CC02]' : 'bg-amber-400'}`}
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Trạng thái Đồng bộ Đám mây */}
        <div className="rounded-3xl border-2 border-sky-200 dark:border-sky-900/70 bg-white dark:bg-[#131F2E] p-5 space-y-3 shadow-[0_4px_0_#BAE6FD] dark:shadow-[0_4px_0_#0C4A6E]">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-sky-700 dark:text-sky-300">
              <Cloud className="h-4 w-4" /> Đồng bộ Đám mây
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-2xs font-black ${
                syncStatus === 'error' || syncStatus === 'expired'
                  ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                  : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
              }`}
            >
              {syncStatus === 'syncing'
                ? 'Đang lưu...'
                : syncStatus === 'expired'
                  ? 'Hết phiên đăng nhập'
                  : syncStatus === 'error'
                    ? 'Tạm ngoại tuyến'
                    : 'Đã lưu mây'}
            </span>
          </div>
          {state.studentSession ? (
            <div className="space-y-2.5">
              <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
                Tài khoản <span className="font-mono font-black">@{state.studentSession.student.username}</span> •{' '}
                {state.studentSession.classroom.name}
              </div>
              <DuoButton variant="outline" size="sm" fullWidth disabled={syncingNow} onClick={handleCloudSyncNow}>
                <RefreshCw className={`h-3.5 w-3.5 ${syncingNow ? 'animate-spin' : ''}`} />
                {syncingNow ? 'Đang đồng bộ...' : 'Đồng bộ ngay'}
              </DuoButton>
            </div>
          ) : (
            <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
              Đang đăng nhập quyền {state.teacherSession?.teacher.isAdmin ? 'Admin' : 'Giáo viên'} (@
              {state.teacherSession?.teacher.username}).
            </div>
          )}
        </div>
      </aside>

      {handbookUnit && <HandbookModal unit={handbookUnit} onClose={() => setHandbookUnit(null)} />}
    </div>
  );
};
