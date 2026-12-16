import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ClipboardList, Download, FastForward, Sparkles, Upload } from 'lucide-react';
import {
  CURRICULUM_UNITS,
  TOTAL_NODES_COUNT,
  isNodeUnlocked,
  isUnitUnlocked,
} from '../data/curriculum/index.ts';
import { resolveMascot } from '../data/mascots.ts';
import { getHeroRank } from '../lib/engine/grader.ts';
import { useAppStore } from '../store/useAppStore.tsx';
import type { CurriculumUnit, LessonNode } from '../types/curriculum.ts';
import { HandbookModal } from '../components/handbook/HandbookModal.tsx';
import { RankCrestIcon, StudentAvatarMedallion } from '../components/icons/HeroAvatars.tsx';
import {
  BoltGem3DIcon,
  Book3DIcon,
  Chest3DIcon,
  Lock3DIcon,
  NodeBoltReview3DIcon,
  NodeBugRadar3DIcon,
  NodeCodeBlocks3DIcon,
  NodeCrownSword3DIcon,
  NodeStar3DIcon,
  QuestTarget3DIcon,
} from '../components/icons/PyHeroIcons.tsx';
import { BibiMascot, type BibiMood } from '../components/ui/BibiMascot.tsx';
import { DuoButton } from '../components/ui/DuoButton.tsx';
import { MascotPickerModal } from '../components/ui/MascotPickerModal.tsx';

const TRAIL_STAGE_W = 360;
const NODE_STEP_Y = 122;
const FIRST_NODE_Y = 62;

function getNodeOffsetX(unitIdx: number, nodeIdx: number): number {
  const base = [0, -56, -82, -38, 0][nodeIdx] ?? 0;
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
  }
}

export const LearnMapPage: React.FC = () => {
  const navigate = useNavigate();
  const { state, allUnlockedUnitIds, exportBackupJson, importBackupJson } = useAppStore();
  const [handbookUnit, setHandbookUnit] = useState<CurriculumUnit | null>(null);
  const [showMascotModal, setShowMascotModal] = useState(false);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);

  const activeMascot = resolveMascot(state.selectedMascot);
  const completedCount = Object.keys(state.completedNodes).length;
  const rank = getHeroRank(state.xp);
  const dailyPct = Math.min(100, Math.round((state.todayXp / state.dailyGoalXp) * 100));

  const dailyQuests = [
    {
      id: 'q1',
      label: `Kiếm ${state.dailyGoalXp} XP hôm nay`,
      current: Math.min(state.todayXp, state.dailyGoalXp),
      target: state.dailyGoalXp,
      done: state.todayXp >= state.dailyGoalXp,
      Icon: BoltGem3DIcon,
    },
    {
      id: 'q2',
      label: 'Hoàn thành 1 chặng chính xác ≥ 90%',
      current: Math.min(state.todayPerfectNodes, 1),
      target: 1,
      done: state.todayPerfectNodes >= 1,
      Icon: QuestTarget3DIcon,
    },
    {
      id: 'q3',
      label: 'Chinh phục 2 chặng hoặc 1 Ải Boss',
      current: state.todayBossPassed >= 1 ? 2 : Math.min(state.todayNodesDone, 2),
      target: 2,
      done: state.todayNodesDone >= 2 || state.todayBossPassed >= 1,
      Icon: Chest3DIcon,
    },
  ];

  const handleExport = () => {
    const data = exportBackupJson();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pyhero-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupNotice('Đã tải file sao lưu tiến độ thành công!');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const ok = importBackupJson(text);
    setBackupNotice(ok ? 'Khôi phục tiến độ thành công!' : 'File sao lưu không hợp lệ.');
    e.target.value = '';
  };

  const ringRadius = 24;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc - (dailyPct / 100) * ringCirc;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
      {/* Cột Bản đồ chính */}
      <div className="lg:col-span-8 space-y-8">
        {/* Banner giới thiệu / Nhiệm vụ lớp học */}
        {state.studentSession && state.studentSession.assignments.length > 0 ? (
          <div className="rounded-3xl border-2 border-sky-300 dark:border-sky-800 bg-sky-50/90 dark:bg-sky-950/40 p-5 space-y-3 shadow-[0_4px_0_#BAE6FD] dark:shadow-[0_4px_0_#0C4A6E]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-black text-sky-800 dark:text-sky-200 text-sm">
                <ClipboardList className="h-5 w-5" />
                Nhiệm vụ Lớp {state.studentSession.classroom.name} được giao
              </div>
              <button
                type="button"
                onClick={() => navigate('/classroom')}
                className="text-xs font-extrabold text-sky-600 dark:text-sky-300 hover:underline cursor-pointer"
              >
                Xem xếp hạng →
              </button>
            </div>
            <div className="space-y-2.5">
              {state.studentSession.assignments.slice(0, 2).map((asg) => {
                const firstUnit = asg.unitIds[0];
                const allUnitsDone = asg.unitIds.every((uid) => {
                  const u = CURRICULUM_UNITS.find((x) => x.id === uid);
                  return u ? u.nodes.every((n) => Boolean(state.completedNodes[n.id])) : false;
                });
                return (
                  <div
                    key={asg.id}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-white dark:bg-[#131F2E] border-2 border-sky-200 dark:border-sky-800 px-4 py-3"
                  >
                    <div>
                      <div className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                        {asg.title}
                        {allUnitsDone && (
                          <span className="rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 text-[10px] font-black">
                            ĐÃ XONG
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                        Chuyên đề: {asg.unitIds.map((u) => u.replace('unit-', 'Unit ')).join(', ')}
                        {asg.requireBoss ? ' • Bắt buộc vượt Ải Boss' : ''}
                      </div>
                    </div>
                    {firstUnit && (
                      <DuoButton
                        size="sm"
                        variant="blue"
                        onClick={() => {
                          document.getElementById(firstUnit)?.scrollIntoView({ behavior: 'smooth' });
                        }}
                      >
                        Đi tới
                      </DuoButton>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="rounded-3xl border-2 border-emerald-200/90 dark:border-emerald-900/70 bg-white dark:bg-[#131F2E] p-4 sm:p-5 shadow-[0_4px_0_#DCFCE7] dark:shadow-[0_4px_0_#064E3B] space-y-3">
            <BibiMascot
              mood="happy"
              size={82}
              onClickCharacter={() => setShowMascotModal(true)}
              bubbleText={`Chào mừng đến với PyHero! ${activeMascot.name} (${activeMascot.speciesVi}) sẽ đồng hành cùng bạn chinh phục 8 chuyên đề Python. Tiến độ hiện tại: ${completedCount}/${TOTAL_NODES_COUNT} chặng.`}
            />
            <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
              <span className="text-xs font-extrabold text-slate-500 dark:text-slate-400">
                Linh vật đồng hành: <strong className="text-emerald-600 dark:text-emerald-400">{activeMascot.name} — {activeMascot.titleVi}</strong>
              </span>
              <DuoButton variant="outline" size="sm" onClick={() => setShowMascotModal(true)}>
                <Sparkles className="h-3.5 w-3.5 text-amber-500" /> Đổi linh vật (50 mẫu)
              </DuoButton>
            </div>
          </div>
        )}

        {/* Danh sách 8 Units theo phong cách bản đồ mở không đóng khung */}
        {CURRICULUM_UNITS.map((unit, uIdx) => {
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

          return (
            <section id={unit.id} key={unit.id} className="space-y-2">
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

                <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider opacity-95">
                      <span className="rounded-lg bg-black/20 px-2.5 py-0.5">UNIT {unit.number}</span>
                      <span>
                        {completedInUnit}/{unit.nodes.length} chặng
                      </span>
                      {!unitUnlocked && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-black/30 px-2 py-0.5 text-[11px]">
                          <Lock3DIcon size={14} /> Đang khóa
                        </span>
                      )}
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black tracking-tight">{unit.title}</h2>
                    <p className="text-xs sm:text-sm font-bold opacity-95">{unit.subtitle}</p>
                    <div className="inline-flex items-center gap-1.5 rounded-xl bg-black/20 px-2.5 py-1 text-[11px] font-extrabold">
                      <Book3DIcon size={15} />
                      <span>{unit.tinHoc10Ref}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setHandbookUnit(unit)}
                      className="inline-flex items-center gap-2 rounded-2xl bg-white text-slate-900 border-2 border-white/80 shadow-[0_4px_0_rgba(15,23,42,0.22)] hover:-translate-y-[1px] active:translate-y-[2px] active:shadow-[0_1px_0_rgba(15,23,42,0.22)] px-4 py-2.5 text-xs font-black transition cursor-pointer"
                    >
                      <Book3DIcon size={18} />
                      <span>SỔ TAY</span>
                    </button>
                    {!unitUnlocked && (
                      <DuoButton
                        type="button"
                        size="sm"
                        variant="amber"
                        onClick={() => navigate(`/jump/${unit.id}`)}
                        title="Làm bài kiểm tra nhanh 4 câu để mở khóa ngay Unit này"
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
                  className="relative"
                  style={{ width: TRAIL_STAGE_W, height: stageHeight }}
                >
                  {/* Đường cong nối tâm 5 chặng */}
                  <svg
                    width={TRAIL_STAGE_W}
                    height={stageHeight}
                    viewBox={`0 0 ${TRAIL_STAGE_W} ${stageHeight}`}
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
                    style={{ top: FIRST_NODE_Y + NODE_STEP_Y * 1.45 }}
                  >
                    <BibiMascot mood={stageMascotMood} size={92} />
                  </div>

                  {/* 5 Trụ Nút Chặng 3D */}
                  {unit.nodes.map((node, nIdx) => {
                    const doneInfo = state.completedNodes[node.id];
                    const unlocked = isNodeUnlocked(unit, nIdx, unitUnlocked, state.completedNodes);
                    const isBoss = node.kind === 'boss';
                    const isCurrent = unlocked && !doneInfo;
                    const pt = trailPoints[nIdx];

                    const pedestalColors = doneInfo
                      ? isBoss
                        ? 'bg-gradient-to-b from-purple-500 to-purple-600 shadow-[0_7px_0_#6B21A8,0_12px_18px_rgba(126,34,206,0.28)] active:shadow-[0_2px_0_#6B21A8]'
                        : 'bg-gradient-to-b from-amber-300 to-amber-400 shadow-[0_7px_0_#D97706,0_12px_18px_rgba(217,119,6,0.25)] active:shadow-[0_2px_0_#D97706]'
                      : unlocked
                        ? isBoss
                          ? 'bg-gradient-to-b from-purple-500 to-purple-700 shadow-[0_8px_0_#581C87,0_14px_20px_rgba(126,34,206,0.32)] active:shadow-[0_2px_0_#581C87]'
                          : 'bg-gradient-to-b from-[#65E00A] to-[#58CC02] shadow-[0_8px_0_#46A302,0_14px_20px_rgba(70,163,2,0.28)] active:shadow-[0_2px_0_#46A302]'
                        : 'bg-slate-200 dark:bg-slate-800 shadow-[0_7px_0_#CBD5E1] dark:shadow-[0_7px_0_#090F1A] cursor-not-allowed';

                    return (
                      <div
                        key={node.id}
                        style={{
                          left: pt.cx,
                          top: pt.cy,
                          transform: 'translate(-50%, -50%)',
                        }}
                        className="absolute flex flex-col items-center text-center"
                      >
                        {isCurrent && (
                          <div className="absolute -top-11 z-10 whitespace-nowrap rounded-xl bg-white dark:bg-[#131F2E] border-2 border-[#58CC02] px-3 py-1 text-[11px] font-black text-[#58CC02] shadow-[0_3px_0_#A7F3D0] dark:shadow-[0_3px_0_#064E3B] animate-bounce">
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
                            className={`text-xs sm:text-[13px] font-black leading-tight ${
                              unlocked ? 'text-slate-800 dark:text-slate-100' : 'text-slate-400 dark:text-slate-500'
                            }`}
                          >
                            {node.title}
                          </div>
                          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-0.5">
                            {doneInfo
                              ? `Chính xác ${doneInfo.bestAccuracy}% • +${doneInfo.xpEarned} XP`
                              : `+${node.xpReward} XP`}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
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

          <div className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 p-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <StudentAvatarMedallion avatar={state.selectedMascot} size={38} />
              <div className="min-w-0">
                <div className="text-[10px] font-black uppercase text-slate-400">{activeMascot.name}</div>
                <div className="text-xs font-black truncate">{activeMascot.speciesVi}</div>
              </div>
            </div>
            <DuoButton variant="outline" size="sm" onClick={() => setShowMascotModal(true)}>
              50 Linh Vật
            </DuoButton>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-black text-slate-700 dark:text-slate-200">Mục tiêu hôm nay</div>
              <div className="text-sm font-black text-sky-600 dark:text-sky-400">
                {state.todayXp} / {state.dailyGoalXp} XP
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
                      <span className={q.done ? 'text-emerald-600 dark:text-emerald-400 line-through' : ''}>
                        {q.label}
                      </span>
                      <span className="text-slate-500 font-black">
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

        {/* Sao lưu dữ liệu Local */}
        <div className="rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-5 space-y-3 shadow-[0_4px_0_#E2E8F0] dark:shadow-[0_4px_0_#090F1A]">
          <div className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Sao lưu & Chuyển máy (Local-First)
          </div>
          <div className="flex gap-2.5">
            <DuoButton variant="outline" size="sm" fullWidth onClick={handleExport}>
              <Download className="h-3.5 w-3.5" /> Xuất JSON
            </DuoButton>
            <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-extrabold rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] shadow-[0_4px_0_#CBD5E1] dark:shadow-[0_4px_0_#090F1A] hover:bg-slate-50 dark:hover:bg-slate-800 active:translate-y-[2px] cursor-pointer">
              <Upload className="h-3.5 w-3.5" /> Nhập JSON
              <input type="file" accept="application/json" className="hidden" onChange={handleImportFile} />
            </label>
          </div>
          {backupNotice && (
            <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{backupNotice}</div>
          )}
        </div>
      </aside>

      {handbookUnit && <HandbookModal unit={handbookUnit} onClose={() => setHandbookUnit(null)} />}
      {showMascotModal && <MascotPickerModal onClose={() => setShowMascotModal(false)} />}
    </div>
  );
};
