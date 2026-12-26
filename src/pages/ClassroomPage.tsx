import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { ClipboardList, LogOut, RefreshCw } from 'lucide-react';
import { apiClient } from '../lib/apiClient.ts';
import { unitLabel } from '../lib/engine/assignments.ts';
import { SELF_STUDY_CODE } from '../lib/roster.ts';
import { useScrollToHash } from '../lib/useScrollToHash.ts';
import { useAppStore } from '../store/useAppStore.tsx';
import { AssignmentCard, useOrderedAssignments } from '../components/classroom/AssignmentCard.tsx';
import { StudentAvatarMedallion } from '../components/icons/HeroAvatars.tsx';
import { StudentQuestions } from '../components/questions/StudentQuestions.tsx';
import { BoltGem3DIcon, Flame3DIcon, TrophyPodium3DIcon, Unlock3DIcon } from '../components/icons/PyHeroIcons.tsx';
import { DuoButton } from '../components/ui/DuoButton.tsx';

export const ClassroomPage: React.FC = () => {
  const { state, setStudentSession, updateClassroom, signOutStudent, syncClassroomNow } = useAppStore();
  const assignments = useOrderedAssignments();
  const [switchCode, setSwitchCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [classNotice, setClassNotice] = useState<string | null>(null);

  useEffect(() => {
    if (state.studentSession) {
      void apiClient
        .studentClassroom(state.studentSession.token)
        .then(({ classroom, assignments, leaderboard, newAnswers }) =>
          updateClassroom({ classroom, assignments, leaderboard, newAnswers }),
        )
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useScrollToHash();

  const handleLogout = async () => {
    setBusy(true);
    await signOutStudent();
    setBusy(false);
  };

  const handleSwitchClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.studentSession || !switchCode.trim()) return;
    setError(null);
    setClassNotice(null);
    setBusy(true);
    try {
      const res = await apiClient.studentSwitchClass(state.studentSession.token, switchCode.trim().toUpperCase());
      setStudentSession({
        token: state.studentSession.token,
        student: res.student,
        classroom: res.classroom,
        assignments: res.assignments,
        leaderboard: res.leaderboard,
        newAnswers: res.newAnswers,
      });
      setSwitchCode('');
      setClassNotice(
        `Đã vào ${res.classroom.name}, tiến độ giữ nguyên. ` +
          (res.student.email
            ? 'Lần sau bạn vẫn đăng nhập bằng Google như cũ.'
            : `Lần sau đăng nhập bằng mã lớp ${res.classroom.code}, tên đăng nhập ${res.student.username}, mã PIN như cũ.`),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể chuyển lớp học.');
    } finally {
      setBusy(false);
    }
  };

  // Trang này là lớp học của học sinh. Thầy cô quản lý lớp ở Cổng Giáo viên.
  if (!state.studentSession) return <Navigate to="/teacher" replace />;

  const { student, classroom, leaderboard } = state.studentSession;
  const isSelfStudy = classroom.code === SELF_STUDY_CODE;
  const top3 = leaderboard.slice(0, 3);
  const podiumOrder = [top3[1], top3[0], top3[2]];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Banner lớp học 3D */}
      <div className="rounded-3xl bg-gradient-to-r from-sky-700 to-indigo-600 text-white p-6 shadow-[0_6px_0_#1E40AF]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <StudentAvatarMedallion avatar={student.avatar} size={60} />
            <div>
              <div className="text-xs font-black uppercase tracking-wider">
                {isSelfStudy ? 'Tự học Đám mây' : 'Lớp học trực tuyến'} • Mã lớp:{' '}
                <span className="font-mono bg-white/20 px-2.5 py-0.5 rounded-lg">{classroom.code}</span>
              </div>
              <h1 className="text-2xl font-black mt-1">{classroom.name}</h1>
              <div className="text-sm font-bold">
                {student.displayName} (@{student.username})
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <DuoButton
              variant="outline"
              size="sm"
              onClick={async () => {
                setBusy(true);
                await syncClassroomNow();
                setBusy(false);
              }}
            >
              <RefreshCw className={`h-4 w-4 ${busy ? 'animate-spin' : ''}`} /> Đồng bộ ngay
            </DuoButton>
            <DuoButton variant="red" size="sm" disabled={busy} onClick={handleLogout}>
              <LogOut className="h-4 w-4" /> Đăng xuất
            </DuoButton>
          </div>
        </div>

        {classroom.unlockedUnits.length > 0 && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-white/15 px-3.5 py-2 text-xs font-bold">
            <Unlock3DIcon size={16} />
            <span>
              Thầy/cô đã mở khóa sớm:{' '}
              {classroom.unlockedUnits.map(unitLabel).join(', ')}
            </span>
          </div>
        )}
      </div>

      {/* Tham gia / Chuyển lớp bằng Mã lớp 6 ký tự */}
      <div className="rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-4 sm:p-5 space-y-3 shadow-[0_4px_0_#E2E8F0] dark:shadow-[0_4px_0_#090F1A]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-black text-slate-900 dark:text-white">
              {isSelfStudy ? 'Vào lớp học của Thầy/Cô' : 'Chuyển sang lớp học khác'}
            </h2>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Nhập Mã lớp thầy/cô đưa. XP, Streak, Sổ lỗi sai và bài đã làm đều được giữ nguyên.
              {!isSelfStudy && ' Muốn quay lại tự học thì nhập TUHOC.'}
            </p>
          </div>
          <form onSubmit={handleSwitchClass} className="flex items-center gap-2 flex-wrap">
            <input
              aria-label="Mã lớp muốn vào"
              value={switchCode}
              onChange={(e) => setSwitchCode(e.target.value.toUpperCase())}
              placeholder="VD: TIN10A"
              className="w-36 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2 font-mono text-xs font-black uppercase focus:outline-none focus:border-sky-500"
            />
            <DuoButton type="submit" variant="blue" size="sm" disabled={busy || !switchCode.trim()}>
              Chuyển lớp
            </DuoButton>
          </form>
        </div>
        {error && (
          <div role="alert" className="rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 px-3 py-2 text-xs font-bold text-rose-700 dark:text-rose-200">
            {error}
          </div>
        )}
        {classNotice && (
          <div role="status" className="rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 px-3 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-200">
            {classNotice}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-6">
          {/* Bài tập được giao */}
          <div className="rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-5 space-y-4 shadow-[0_4px_0_#E2E8F0] dark:shadow-[0_4px_0_#090F1A]">
            <h2 className="text-lg font-black flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-sky-500" /> Bài tập Thầy/Cô giao ({assignments.length})
            </h2>

            {assignments.length === 0 ? (
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                Hiện chưa có bài giao mới. Bạn cứ luyện tập trên Bản đồ học hoặc Kho bài tập nhé!
              </p>
            ) : (
              <div className="space-y-3">
                {assignments.map((asg) => (
                  <AssignmentCard key={asg.id} assignment={asg} />
                ))}
              </div>
            )}
          </div>

          {!isSelfStudy && <StudentQuestions token={state.studentSession.token} />}
        </div>

        {/* Bảng xếp hạng lớp có Bục Vinh Danh Top 3 */}
        <div className="lg:col-span-7 rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-5 space-y-5 shadow-[0_4px_0_#E2E8F0] dark:shadow-[0_4px_0_#090F1A]">
          <h2 className="text-lg font-black flex items-center gap-2">
            <TrophyPodium3DIcon size={24} place={1} />
            <span>Bảng xếp hạng Lớp ({leaderboard.length})</span>
          </h2>

          {top3.length > 0 && (
            <div className="grid grid-cols-3 gap-3 items-end pt-2">
              {podiumOrder.map((entry, colIdx) => {
                const place = colIdx === 1 ? 1 : colIdx === 0 ? 2 : 3;
                if (!entry) {
                  return <div key={colIdx} className="h-24 rounded-2xl bg-slate-50 dark:bg-slate-900/40" />;
                }
                const heightClass = place === 1 ? 'pt-5 pb-4 bg-amber-50 border-amber-300 dark:bg-amber-950/40 dark:border-amber-700' : 'pt-3 pb-3 bg-slate-50 border-slate-200 dark:bg-[#0E1726] dark:border-slate-700';
                return (
                  <div
                    key={entry.id}
                    className={`rounded-2xl border-2 px-2 text-center flex flex-col items-center gap-1.5 ${heightClass}`}
                  >
                    <TrophyPodium3DIcon size={26} place={place} />
                    <StudentAvatarMedallion avatar={entry.avatar} size={46} />
                    <div className="text-xs font-black truncate max-w-full px-1">{entry.displayName}</div>
                    <div className="inline-flex items-center gap-1 text-xs font-black text-sky-700 dark:text-sky-400">
                      <BoltGem3DIcon size={14} />
                      <span>{entry.xp} XP</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="space-y-2">
            {leaderboard.map((entry, idx) => (
              <div
                key={entry.id}
                className={`flex items-center justify-between rounded-2xl px-3.5 py-2.5 border-2 ${
                  entry.isMe
                    ? 'bg-emerald-50 border-emerald-400 dark:bg-emerald-950/40 dark:border-emerald-700'
                    : 'bg-slate-50 border-slate-200 dark:bg-[#0E1726] dark:border-slate-800'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 text-center font-black text-sm text-slate-500 dark:text-slate-400">#{idx + 1}</span>
                  <StudentAvatarMedallion avatar={entry.avatar} size={36} />
                  <div>
                    <div className="text-sm font-black text-slate-900 dark:text-white">
                      {entry.displayName} {entry.isMe && '(Bạn)'}
                    </div>
                    <div className="flex items-center gap-2 text-2xs font-bold text-slate-500 dark:text-slate-400">
                      <span>{entry.completedCount} chặng</span>
                      <span className="inline-flex items-center gap-0.5">
                        <Flame3DIcon size={13} active={entry.streak > 0} /> {entry.streak} ngày
                      </span>
                    </div>
                  </div>
                </div>
                <div className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap pl-2 font-black text-sm text-sky-700 dark:text-sky-400">
                  <BoltGem3DIcon size={16} />
                  <span>{entry.xp} XP</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
