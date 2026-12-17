import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, LogOut, RefreshCw, Users } from 'lucide-react';
import { CURRICULUM_UNITS } from '../data/curriculum/index.ts';
import { ApiHttpError, apiClient } from '../lib/apiClient.ts';
import { useAppStore, type CompletedNodeRecord } from '../store/useAppStore.tsx';
import { GoogleSignInButton, useAuthConfig } from '../components/auth/GoogleSignInButton.tsx';
import { StudentAvatarMedallion } from '../components/icons/HeroAvatars.tsx';
import {
  BoltGem3DIcon,
  Flame3DIcon,
  NavClassroom3DIcon,
  TrophyPodium3DIcon,
  Unlock3DIcon,
} from '../components/icons/PyHeroIcons.tsx';
import { BibiMascot } from '../components/ui/BibiMascot.tsx';
import { DuoButton } from '../components/ui/DuoButton.tsx';

export const ClassroomPage: React.FC = () => {
  const navigate = useNavigate();
  const authConfig = useAuthConfig();
  const { state, streakToday, setStudentSession, signOutStudent, syncClassroomNow } =
    useAppStore();
  const [tab, setTab] = useState<'join' | 'login'>('join');
  const [classCode, setClassCode] = useState('');
  const [switchCode, setSwitchCode] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [classNotice, setClassNotice] = useState<string | null>(null);
  const [needsClassCodeForGoogle, setNeedsClassCodeForGoogle] = useState(false);
  const classCodeInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (state.studentSession) {
      void apiClient
        .studentClassroom(state.studentSession.token)
        .then((res) => {
          setStudentSession({
            ...state.studentSession!,
            classroom: res.classroom,
            assignments: res.assignments,
            leaderboard: res.leaderboard,
          });
        })
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const mistakeStats: Record<string, number> = {};
      for (const m of Object.values(state.mistakes)) mistakeStats[m.exerciseId] = m.wrongCount;
      const res = await apiClient.studentJoin({
        classCode: classCode.trim().toUpperCase(),
        displayName: displayName.trim(),
        username: username.trim().toLowerCase(),
        pin: pin.trim(),
        avatar: 'bibi',
        initialProgress: {
          xp: state.xp,
          streak: streakToday,
          hearts: state.hearts,
          completedNodes: state.completedNodes,
          mistakeStats,
        },
      });
      setStudentSession({
        token: res.token,
        student: res.student,
        classroom: res.classroom,
        assignments: res.assignments,
        leaderboard: res.leaderboard,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tham gia lớp.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await apiClient.studentLogin({
        classCode: classCode.trim().toUpperCase(),
        username: username.trim().toLowerCase(),
        pin: pin.trim(),
      });
      setStudentSession(
        {
          token: res.token,
          student: res.student,
          classroom: res.classroom,
          assignments: res.assignments,
          leaderboard: res.leaderboard,
        },
        res.progress
          ? {
              xp: res.progress.xp,
              streak: res.progress.streak,
              hearts: res.progress.hearts,
              completedNodes: res.progress.completedNodes as Record<string, CompletedNodeRecord>,
            }
          : null,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đăng nhập thất bại.');
    } finally {
      setBusy(false);
    }
  };

  const handleDemoStudent = async (demoUser: 'hs' | 'hs2' | 'hs3') => {
    setError(null);
    setBusy(true);
    try {
      const res = await apiClient.studentLogin({
        classCode: 'DEMO10',
        username: demoUser,
        pin: '1234',
      });
      setStudentSession(
        {
          token: res.token,
          student: res.student,
          classroom: res.classroom,
          assignments: res.assignments,
          leaderboard: res.leaderboard,
        },
        res.progress
          ? {
              xp: res.progress.xp,
              streak: res.progress.streak,
              hearts: res.progress.hearts,
              completedNodes: res.progress.completedNodes as Record<string, CompletedNodeRecord>,
            }
          : null,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không đăng nhập được tài khoản mẫu.');
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleStudent = async (credential: string) => {
    setError(null);
    setBusy(true);
    try {
      const mistakeStats: Record<string, number> = {};
      for (const m of Object.values(state.mistakes)) mistakeStats[m.exerciseId] = m.wrongCount;
      const res = await apiClient.googleAuth({
        idToken: credential,
        role: 'student',
        classCode: classCode.trim().toUpperCase() || undefined,
        initialProgress: {
          xp: state.xp,
          streak: streakToday,
          hearts: state.hearts,
          completedNodes: state.completedNodes,
          mistakeStats,
        },
      });
      if (res.student && res.classroom) {
        setStudentSession(
          {
            token: res.token,
            student: res.student,
            classroom: res.classroom,
            assignments: res.assignments || [],
            leaderboard: res.leaderboard || [],
          },
          res.progress
            ? {
                xp: res.progress.xp,
                streak: res.progress.streak,
                hearts: res.progress.hearts,
                completedNodes: res.progress.completedNodes as Record<string, CompletedNodeRecord>,
              }
            : null,
        );
      }
    } catch (err) {
      if (err instanceof ApiHttpError && err.status === 428) {
        setNeedsClassCodeForGoogle(true);
        setError(err.message);
        classCodeInputRef.current?.focus();
      } else {
        setError(err instanceof Error ? err.message : 'Đăng nhập Google thất bại.');
      }
    } finally {
      setBusy(false);
    }
  };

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
      });
      setSwitchCode('');
      setClassNotice(`Đã chuyển sang lớp ${res.classroom.name} (${res.classroom.code}) và giữ nguyên toàn bộ tiến độ!`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể chuyển lớp học.');
    } finally {
      setBusy(false);
    }
  };

  if (state.studentSession) {
    const { student, classroom, assignments, leaderboard } = state.studentSession;
    const isSelfStudy = classroom.code === 'TUHOC';
    const top3 = leaderboard.slice(0, 3);
    const podiumOrder = [top3[1], top3[0], top3[2]];

    return (
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Banner lớp học 3D */}
        <div className="rounded-3xl bg-gradient-to-r from-sky-500 to-indigo-600 text-white p-6 shadow-[0_6px_0_#1E40AF]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <StudentAvatarMedallion avatar={student.avatar} size={60} />
              <div>
                <div className="text-xs font-black uppercase tracking-wider opacity-90">
                  {isSelfStudy ? 'Tự học Đám mây' : 'Lớp học trực tuyến'} • Mã lớp:{' '}
                  <span className="font-mono bg-white/20 px-2.5 py-0.5 rounded-lg">{classroom.code}</span>
                </div>
                <h1 className="text-2xl font-black mt-1">{classroom.name}</h1>
                <div className="text-sm font-bold opacity-95">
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
                {classroom.unlockedUnits.map((u) => u.replace('unit-', 'Unit ')).join(', ')}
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
                Nhập Mã lớp từ thầy/cô — toàn bộ XP, Streak, Kho lỗi sai và bài đã làm được giữ nguyên 100%.
              </p>
            </div>
            <form onSubmit={handleSwitchClass} className="flex items-center gap-2 flex-wrap">
              <input
                value={switchCode}
                onChange={(e) => setSwitchCode(e.target.value.toUpperCase())}
                placeholder="VD: DEMO10"
                className="w-36 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2 font-mono text-xs font-black uppercase focus:outline-none focus:border-sky-500"
              />
              <DuoButton type="submit" variant="blue" size="sm" disabled={busy || !switchCode.trim()}>
                Chuyển lớp
              </DuoButton>
            </form>
          </div>
          {error && (
            <div className="rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 px-3 py-2 text-xs font-bold text-rose-700 dark:text-rose-200">
              {error}
            </div>
          )}
          {classNotice && (
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 px-3 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-200">
              {classNotice}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Bài tập được giao */}
          <div className="lg:col-span-5 rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-5 space-y-4 shadow-[0_4px_0_#E2E8F0] dark:shadow-[0_4px_0_#090F1A]">
            <h2 className="text-lg font-black flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-sky-500" /> Bài tập Thầy/Cô giao ({assignments.length})
            </h2>

            {assignments.length === 0 ? (
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                Hiện chưa có bài giao mới. Bạn cứ luyện tập trên Bản đồ học hoặc Kho bài tập nhé!
              </p>
            ) : (
              <div className="space-y-3">
                {assignments.map((asg) => {
                  const hasItems = (asg.itemIds?.length ?? 0) > 0;
                  const doneItems = (asg.itemIds ?? []).filter((id) => Boolean(state.itemResults[id]?.passed)).length;
                  const totalTargetNodes = asg.unitIds.reduce((sum, uid) => {
                    const u = CURRICULUM_UNITS.find((x) => x.id === uid);
                    return sum + (u ? u.nodes.length : 0);
                  }, 0);
                  const doneNodes = asg.unitIds.reduce((sum, uid) => {
                    const u = CURRICULUM_UNITS.find((x) => x.id === uid);
                    return sum + (u ? u.nodes.filter((n) => Boolean(state.completedNodes[n.id])).length : 0);
                  }, 0);
                  const pct = hasItems
                    ? Math.round((doneItems / asg.itemIds.length) * 100)
                    : totalTargetNodes > 0
                      ? Math.round((doneNodes / totalTargetNodes) * 100)
                      : 0;

                  return (
                    <div
                      key={asg.id}
                      className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 p-4 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-black text-base text-slate-900 dark:text-white">{asg.title}</h3>
                          <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                            {hasItems
                              ? `Kho bài tập: ${doneItems}/${asg.itemIds.length} bài`
                              : asg.unitIds.map((u) => u.replace('unit-', 'Unit ')).join(', ')}
                            {asg.requireBoss && !hasItems ? ' • Bắt buộc vượt Ải Boss' : ''}
                            {asg.dueAt ? ` • Hạn: ${asg.dueAt}` : ''}
                          </div>
                        </div>
                        <span className="rounded-xl bg-sky-100 dark:bg-sky-950 px-2.5 py-1 text-xs font-black text-sky-700 dark:text-sky-300">
                          {pct}%
                        </span>
                      </div>
                      <div className="h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden p-0.5">
                        <div className="h-full bg-[#58CC02] rounded-full" style={{ width: `${Math.max(4, pct)}%` }} />
                      </div>
                      <DuoButton
                        variant="green"
                        size="sm"
                        onClick={() =>
                          navigate(
                            hasItems
                              ? `/assignment/${asg.id}`
                              : asg.unitIds[0]
                                ? `/#${asg.unitIds[0]}`
                                : '/',
                          )
                        }
                      >
                        {hasItems ? 'Làm bài giao ngay' : 'Vào học ngay'}
                      </DuoButton>
                    </div>
                  );
                })}
              </div>
            )}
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
                      <div className="inline-flex items-center gap-1 text-xs font-black text-sky-600 dark:text-sky-400">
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
                    <span className="w-7 text-center font-black text-sm text-slate-500">#{idx + 1}</span>
                    <StudentAvatarMedallion avatar={entry.avatar} size={36} />
                    <div>
                      <div className="text-sm font-black text-slate-900 dark:text-white">
                        {entry.displayName} {entry.isMe && '(Bạn)'}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500">
                        <span>{entry.completedCount} chặng</span>
                        <span className="inline-flex items-center gap-0.5">
                          <Flame3DIcon size={13} active={entry.streak > 0} /> {entry.streak} ngày
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1 font-black text-sm text-sky-600 dark:text-sky-400">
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
  }

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-6 space-y-5 shadow-[0_4px_0_#E2E8F0] dark:shadow-[0_4px_0_#090F1A]">
        <div className="flex items-center gap-3.5">
          <NavClassroom3DIcon size={48} />
          <div>
            <h1 className="text-xl font-black text-slate-900 dark:text-white">Tham gia Lớp học PyHero</h1>
            <p className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400">
              Nhập Mã lớp 6 ký tự từ thầy/cô để đồng bộ tiến độ, nhận bài giao và đua Top XP lớp.
            </p>
          </div>
        </div>

        <BibiMascot
          mood="happy"
          size={72}
          bubbleText="Tiến độ bạn đã học trên máy sẽ được giữ nguyên và đồng bộ tự động vào lớp học!"
        />

        <GoogleSignInButton
          label="Vào lớp bằng Google"
          disabled={busy}
          onCredential={handleGoogleStudent}
          onError={setError}
        />

        {needsClassCodeForGoogle && (
          <div className="rounded-2xl border-2 border-sky-300 dark:border-sky-700 bg-sky-50/90 dark:bg-sky-950/40 p-3.5 space-y-2.5">
            <div className="text-xs font-black text-sky-800 dark:text-sky-200">
              Lần đầu vào lớp bằng Google: nhập Mã lớp 6 ký tự rồi bấm lại nút &quot;Vào lớp bằng Google&quot; ở trên
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                value={classCode}
                onChange={(e) => setClassCode(e.target.value.toUpperCase())}
                placeholder="VD: DEMO10"
                className="flex-1 min-w-[140px] rounded-xl border-2 border-sky-300 dark:border-sky-700 bg-white dark:bg-[#0B1220] px-3 py-1.5 font-mono text-sm font-black uppercase focus:outline-none focus:border-sky-500"
              />
              {authConfig.demoAccountsEnabled && (
                <DuoButton
                  type="button"
                  size="sm"
                  variant="blue"
                  onClick={() => {
                    setClassCode('DEMO10');
                    setError(null);
                  }}
                >
                  Dùng mã mẫu DEMO10
                </DuoButton>
              )}
            </div>
          </div>
        )}

        <div className="relative flex items-center gap-3 text-[11px] font-black uppercase text-slate-400">
          <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
          <span>hoặc tài khoản lớp</span>
          <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
        </div>

        <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-[#0B1220]">
          <button
            type="button"
            onClick={() => {
              setTab('join');
              setError(null);
            }}
            className={`py-2.5 rounded-xl text-xs sm:text-sm font-black transition cursor-pointer ${
              tab === 'join'
                ? 'bg-white dark:bg-[#131F2E] text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500'
            }`}
          >
            <Users className="inline h-4 w-4 mr-1" /> Học sinh mới vào lớp
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setError(null);
            }}
            className={`py-2.5 rounded-xl text-xs sm:text-sm font-black transition cursor-pointer ${
              tab === 'login'
                ? 'bg-white dark:bg-[#131F2E] text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500'
            }`}
          >
            Đã có tài khoản lớp
          </button>
        </div>

        {error && (
          <div className="rounded-xl bg-rose-50 dark:bg-rose-950/60 border-2 border-rose-300 dark:border-rose-800 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-rose-700 dark:text-rose-200">
            {error}
          </div>
        )}

        {tab === 'join' ? (
          <form onSubmit={handleJoin} className="space-y-4">
            <div>
              <label className="block text-xs font-black uppercase text-slate-500 mb-1">Mã lớp (6 ký tự)</label>
              <input
                ref={classCodeInputRef}
                required
                value={classCode}
                onChange={(e) => setClassCode(e.target.value.toUpperCase())}
                placeholder="VD: PY10A1"
                className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3.5 py-2.5 font-mono text-sm font-black uppercase focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-slate-500 mb-1">Họ và tên của em</label>
              <input
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="VD: Nguyễn Minh Anh"
                className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3.5 py-2.5 text-sm font-bold focus:outline-none focus:border-sky-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-black uppercase text-slate-500 mb-1">
                  Tên đăng nhập (không dấu)
                </label>
                <input
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="VD: anh10a1"
                  className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3.5 py-2.5 font-mono text-sm font-bold focus:outline-none focus:border-sky-500"
                />
              </div>
              <div>
                <label className="block text-xs font-black uppercase text-slate-500 mb-1">
                  Tự đặt mã PIN (4–6 số)
                </label>
                <input
                  required
                  type="password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="VD: 2026"
                  className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3.5 py-2.5 font-mono text-sm font-bold focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            <DuoButton type="submit" variant="green" size="lg" fullWidth disabled={busy}>
              {busy ? 'Đang kết nối...' : 'VÀO LỚP HỌC NGAY'}
            </DuoButton>
          </form>
        ) : (
          <form onSubmit={handleLogin} className="space-y-3.5">
            <div>
              <label className="block text-xs font-black uppercase text-slate-500 mb-1">Mã lớp</label>
              <input
                ref={classCodeInputRef}
                required
                value={classCode}
                onChange={(e) => setClassCode(e.target.value.toUpperCase())}
                placeholder="VD: PY10A1"
                className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3.5 py-2.5 font-mono text-sm font-black uppercase focus:outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="block text-xs font-black uppercase text-slate-500 mb-1">Tên đăng nhập</label>
              <input
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="VD: anh10a1"
                className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3.5 py-2.5 font-mono text-sm font-bold focus:outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="block text-xs font-black uppercase text-slate-500 mb-1">Mã PIN</label>
              <input
                required
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="••••"
                className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3.5 py-2.5 font-mono text-sm font-bold focus:outline-none focus:border-sky-500"
              />
            </div>
            <DuoButton type="submit" variant="blue" size="lg" fullWidth disabled={busy}>
              {busy ? 'Đang đăng nhập...' : 'ĐĂNG NHẬP LỚP HỌC'}
            </DuoButton>
          </form>
        )}

        {authConfig.demoAccountsEnabled && (
          <div className="rounded-2xl border-2 border-emerald-200 dark:border-emerald-800/80 bg-emerald-50/70 dark:bg-emerald-950/30 p-3.5 space-y-2.5">
            <div className="text-[11px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              Tài khoản Học sinh Mẫu (Test nhanh)
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
              <div>
                Mã lớp: <code className="font-mono font-black text-emerald-700 dark:text-emerald-300">DEMO10</code> • User:{' '}
                <code className="font-mono font-black text-emerald-700 dark:text-emerald-300">hs</code> • PIN:{' '}
                <code className="font-mono font-black text-emerald-700 dark:text-emerald-300">1234</code>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <DuoButton type="button" size="sm" variant="green" disabled={busy} onClick={() => handleDemoStudent('hs')}>
                  Vào HS mẫu
                </DuoButton>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleDemoStudent('hs2')}
                  className="rounded-xl border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-[11px] font-black text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100/60 cursor-pointer"
                >
                  hs2
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleDemoStudent('hs3')}
                  className="rounded-xl border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-[11px] font-black text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100/60 cursor-pointer"
                >
                  hs3
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
