import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Cloud, ShieldCheck, Sparkles, UserPlus, Users } from 'lucide-react';
import { ApiHttpError, apiClient, isPendingApprovalMessage } from '../lib/apiClient.ts';
import { lastClassCode } from '../lib/deviceStorage.ts';
import { useAppStore } from '../store/useAppStore.tsx';
import { GoogleSignInButton, useAuthConfig } from '../components/auth/GoogleSignInButton.tsx';
import {
  Moon3DIcon,
  NavAdmin3DIcon,
  NavClassroom3DIcon,
  NavTeacher3DIcon,
  PyHeroCrestIcon,
  PyHeroWordmark,
  Sound3DIcon,
  Sun3DIcon,
} from '../components/icons/PyHeroIcons.tsx';
import { BibiMascot } from '../components/ui/BibiMascot.tsx';
import { DuoButton } from '../components/ui/DuoButton.tsx';

type GateRole = 'student' | 'teacher' | 'admin';

export const AuthGatePage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const authConfig = useAuthConfig();
  const { state, toggleTheme, toggleSound, setStudentSession, setTeacherSession } = useAppStore();

  const initialRole: GateRole = location.pathname.startsWith('/admin')
    ? 'admin'
    : location.pathname.startsWith('/teacher')
      ? 'teacher'
      : 'student';

  const [role, setRole] = useState<GateRole>(initialRole);
  const [studentMode, setStudentMode] = useState<'login' | 'register'>('login');
  const [teacherMode, setTeacherMode] = useState<'login' | 'register'>('login');

  // Student fields
  const [classCode, setClassCode] = useState(() => lastClassCode() ?? 'TUHOC');
  const [classMode, setClassMode] = useState<'tuhoc' | 'class'>(classCode === 'TUHOC' ? 'tuhoc' : 'class');
  const [stDisplayName, setStDisplayName] = useState('');
  const [stUsername, setStUsername] = useState('');
  const [stPin, setStPin] = useState('');

  // Teacher / Admin fields
  const [tUsername, setTUsername] = useState('');
  const [tDisplayName, setTDisplayName] = useState('');
  const [tPassword, setTPassword] = useState('');
  const [tInviteCode, setTInviteCode] = useState('');

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (location.pathname.startsWith('/admin')) setRole('admin');
    else if (location.pathname.startsWith('/teacher')) setRole('teacher');
  }, [location.pathname]);

  const effectiveClassCode = classMode === 'tuhoc' ? 'TUHOC' : classCode.trim().toUpperCase();
  const MISSING_CLASS_CODE = 'Hãy nhập mã lớp thầy/cô đưa, hoặc chọn Tự học cá nhân.';

  const applyStudentAuth = (res: Awaited<ReturnType<typeof apiClient.studentLogin>>) => {
    setStudentSession(
      {
        token: res.token,
        student: res.student,
        classroom: res.classroom,
        assignments: res.assignments,
        leaderboard: res.leaderboard,
      },
      res.progress,
    );
    if (location.pathname.startsWith('/teacher') || location.pathname.startsWith('/admin')) {
      navigate('/', { replace: true });
    }
  };

  const handleStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveClassCode) {
      setError(MISSING_CLASS_CODE);
      return;
    }
    setError(null);
    setBusy(true);
    try {
      if (studentMode === 'login') {
        const res = await apiClient.studentLogin({
          classCode: effectiveClassCode,
          username: stUsername.trim().toLowerCase(),
          pin: stPin.trim(),
        });
        applyStudentAuth(res);
      } else {
        const res = await apiClient.studentJoin({
          classCode: effectiveClassCode,
          displayName: stDisplayName.trim(),
          username: stUsername.trim().toLowerCase(),
          pin: stPin.trim(),
          avatar: 'bibi',
        });
        applyStudentAuth(res);
      }
    } catch (err) {
      const reason = err instanceof Error ? err.message : 'Đăng nhập học sinh thất bại.';
      // Tự học rồi đã chuyển vào lớp thì tài khoản nằm trong lớp đó, không còn ở mục Tự học
      const movedToClass = studentMode === 'login' && classMode === 'tuhoc' && err instanceof ApiHttpError && err.status === 401;
      setError(movedToClass ? `${reason} Nếu bạn đã vào lớp của thầy/cô thì chọn "Vào Lớp của Thầy/Cô" và nhập mã lớp.` : reason);
    } finally {
      setBusy(false);
    }
  };

  const handleDemoStudent = async (demoUser: 'hs' | 'hs2' | 'hs3') => {
    setError(null);
    setBusy(true);
    try {
      const res = await apiClient.studentLogin({ classCode: 'DEMO10', username: demoUser, pin: '1234' });
      applyStudentAuth(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không đăng nhập được tài khoản mẫu.');
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleStudent = async (credential: string) => {
    if (!effectiveClassCode) {
      setError(MISSING_CLASS_CODE);
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const res = await apiClient.googleAuth({
        idToken: credential,
        role: 'student',
        classCode: effectiveClassCode,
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
          res.progress,
        );
        if (location.pathname.startsWith('/teacher') || location.pathname.startsWith('/admin')) {
          navigate('/', { replace: true });
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đăng nhập Google thất bại.');
    } finally {
      setBusy(false);
    }
  };

  const handleTeacherSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (role === 'admin') {
        const res = await apiClient.adminLogin({ username: tUsername.trim(), password: tPassword });
        setTeacherSession({ token: res.token, teacher: res.teacher });
        navigate('/admin', { replace: true });
      } else if (teacherMode === 'register') {
        // Đăng ký GV chỉ tạo yêu cầu chờ Admin duyệt, chưa được vào cổng giáo viên
        const res = await apiClient.teacherRegister({
          username: tUsername.trim(),
          displayName: tDisplayName.trim(),
          password: tPassword,
          inviteCode: tInviteCode.trim() || undefined,
        });
        setError(res.message);
        setTeacherMode('login');
        setTPassword('');
      } else {
        const res = await apiClient.teacherLogin({ username: tUsername.trim(), password: tPassword });
        setTeacherSession({ token: res.token, teacher: res.teacher });
        navigate(res.teacher.isAdmin ? '/admin' : '/teacher', { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đăng nhập thất bại.');
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleStaff = async (credential: string, targetRole: 'teacher' | 'admin') => {
    setError(null);
    setBusy(true);
    try {
      const res = await apiClient.googleAuth({ idToken: credential, role: targetRole });
      if (res.teacher) {
        setTeacherSession({ token: res.token, teacher: res.teacher });
        navigate(res.teacher.isAdmin && targetRole === 'admin' ? '/admin' : '/teacher', { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đăng nhập Google thất bại.');
    } finally {
      setBusy(false);
    }
  };

  const handleDemoStaff = async (target: 'gv' | 'admin') => {
    setError(null);
    setBusy(true);
    try {
      if (target === 'admin') {
        const res = await apiClient.adminLogin({ username: 'admin', password: 'admin12345' });
        setTeacherSession({ token: res.token, teacher: res.teacher });
        navigate('/admin', { replace: true });
      } else {
        const res = await apiClient.teacherLogin({ username: 'gv', password: 'gv123456' });
        setTeacherSession({ token: res.token, teacher: res.teacher });
        navigate('/teacher', { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không đăng nhập được tài khoản mẫu.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC] dark:bg-[#0B1220] text-slate-900 dark:text-slate-100">
      <header className="border-b-2 border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-[#101927]/90 backdrop-blur px-4 sm:px-6 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <PyHeroCrestIcon size={38} />
            <PyHeroWordmark size="lg" />
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border-2 border-sky-200 dark:border-sky-800 px-3 py-1 text-xs font-black text-sky-700 dark:text-sky-300">
              <Cloud className="h-3.5 w-3.5" /> 100% Đồng bộ Đám mây
            </span>
            <button
              type="button"
              onClick={toggleSound}
              aria-label={state.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
              className="p-2 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] shadow-[0_2px_0_#CBD5E1] dark:shadow-[0_2px_0_#090F1A] cursor-pointer"
            >
              <Sound3DIcon size={16} muted={!state.soundEnabled} />
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Đổi giao diện Sáng/Tối"
              className="p-2 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] shadow-[0_2px_0_#CBD5E1] dark:shadow-[0_2px_0_#090F1A] cursor-pointer"
            >
              {state.theme === 'dark' ? <Sun3DIcon size={16} /> : <Moon3DIcon size={16} />}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Cột giới thiệu bên trái */}
        <section className="order-last lg:order-none lg:col-span-6 space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 px-3.5 py-1 text-xs font-black text-emerald-800 dark:text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" /> Đăng nhập để bắt đầu &amp; lưu tiến độ trên đám mây
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white leading-tight">
            Học lập trình <span className="text-[#58CC02]">Python 3</span> mọi lúc, mọi thiết bị
          </h1>
          <BibiMascot
            mood="happy"
            size={104}
            bubbleText="Chào mừng bạn tới PyHero! Chỉ cần đăng nhập một chạm bằng Google hoặc tài khoản lớp, mọi điểm XP, Streak, Kho lỗi sai và bài code đều tự động lưu trên đám mây."
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            {[
              { title: '23 Chuyên đề', desc: 'Kèm Kho hơn 1.380 bài tập chấm tự động' },
              { title: 'Python thật', desc: 'Chạy code & chấm Ải Boss ngay trên trình duyệt' },
              { title: 'Lưu Đám mây', desc: 'Đổi máy hay điện thoại vẫn giữ nguyên tiến độ' },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-3.5 shadow-[0_3px_0_#E2E8F0] dark:shadow-[0_3px_0_#090F1A]"
              >
                <div className="text-sm font-black text-slate-900 dark:text-white">{item.title}</div>
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">{item.desc}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Cột Đăng nhập chính */}
        <section className="lg:col-span-6">
          <div className="rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-6 space-y-5 shadow-[0_6px_0_#CBD5E1] dark:shadow-[0_6px_0_#090F1A]">
            {/* Chọn vai trò */}
            <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-[#0B1220]">
              {(
                [
                  { id: 'student', label: 'Học sinh', Icon: NavClassroom3DIcon },
                  { id: 'teacher', label: 'Giáo viên', Icon: NavTeacher3DIcon },
                  { id: 'admin', label: 'Quản trị', Icon: NavAdmin3DIcon },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setRole(id);
                    setError(null);
                  }}
                  className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs sm:text-sm font-black transition cursor-pointer ${
                    role === id
                      ? 'bg-white dark:bg-[#131F2E] text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}
                >
                  <Icon size={20} />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {error && (
              <div
                className={`rounded-xl border-2 px-3.5 py-2.5 text-xs sm:text-sm font-bold ${
                  isPendingApprovalMessage(error)
                    ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-200'
                    : 'bg-rose-50 dark:bg-rose-950/60 border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-200'
                }`}
              >
                {error}
              </div>
            )}

            {role === 'student' && (
              <div className="space-y-4">
                <div className="rounded-2xl border-2 border-sky-200 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/30 p-3 space-y-2.5">
                  <div className="text-[11px] font-black uppercase tracking-wider text-sky-700 dark:text-sky-300">
                    Chế độ học trên Đám mây
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setClassMode('tuhoc');
                        setClassCode('TUHOC');
                        setError(null);
                      }}
                      className={`rounded-xl border-2 px-3 py-2 text-xs font-black transition cursor-pointer ${
                        classMode === 'tuhoc'
                          ? 'bg-white dark:bg-[#131F2E] border-sky-500 text-sky-700 dark:text-sky-300 shadow-xs'
                          : 'border-transparent text-slate-500 hover:bg-white/60'
                      }`}
                    >
                      Tự học cá nhân (TUHOC)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setClassMode('class');
                        if (classCode === 'TUHOC') setClassCode('');
                        setError(null);
                      }}
                      className={`rounded-xl border-2 px-3 py-2 text-xs font-black transition cursor-pointer ${
                        classMode === 'class'
                          ? 'bg-white dark:bg-[#131F2E] border-sky-500 text-sky-700 dark:text-sky-300 shadow-xs'
                          : 'border-transparent text-slate-500 hover:bg-white/60'
                      }`}
                    >
                      Vào Lớp của Thầy/Cô
                    </button>
                  </div>
                  {classMode === 'class' && (
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        aria-label="Mã lớp"
                        autoCapitalize="characters"
                        value={classCode}
                        onChange={(e) => setClassCode(e.target.value.toUpperCase())}
                        placeholder="Nhập mã lớp (VD: DEMO10)"
                        className="flex-1 rounded-xl border-2 border-sky-300 dark:border-sky-700 bg-white dark:bg-[#0B1220] px-3 py-2 font-mono text-sm font-black uppercase focus:outline-none focus:border-sky-500"
                      />
                      {authConfig.demoAccountsEnabled && (
                        <button
                          type="button"
                          onClick={() => setClassCode('DEMO10')}
                          className="rounded-xl bg-sky-600 text-white px-3 py-2 text-xs font-black hover:bg-sky-700 cursor-pointer"
                        >
                          DEMO10
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <GoogleSignInButton
                  label="Đăng nhập Học sinh bằng Google"
                  disabled={busy}
                  onCredential={handleGoogleStudent}
                  onError={setError}
                />

                <div className="relative flex items-center gap-3 text-[11px] font-black uppercase text-slate-400">
                  <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
                  <span>hoặc tên đăng nhập &amp; PIN</span>
                  <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
                </div>

                <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-[#0B1220]">
                  <button
                    type="button"
                    onClick={() => {
                      setStudentMode('login');
                      setError(null);
                    }}
                    className={`py-2 rounded-lg text-xs font-black cursor-pointer ${
                      studentMode === 'login' ? 'bg-white dark:bg-[#131F2E] text-slate-900 dark:text-white shadow-xs' : 'text-slate-500'
                    }`}
                  >
                    Đã có tài khoản
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStudentMode('register');
                      setError(null);
                    }}
                    className={`py-2 rounded-lg text-xs font-black cursor-pointer ${
                      studentMode === 'register' ? 'bg-white dark:bg-[#131F2E] text-slate-900 dark:text-white shadow-xs' : 'text-slate-500'
                    }`}
                  >
                    <UserPlus className="inline h-3.5 w-3.5 mr-1" /> Tạo tài khoản mới
                  </button>
                </div>

                <form onSubmit={handleStudentSubmit} className="space-y-3">
                  {studentMode === 'register' && (
                    <div>
                      <label htmlFor="auth-st-display-name" className="block text-xs font-black uppercase text-slate-500 mb-1">Họ và tên</label>
                      <input
                        id="auth-st-display-name"
                        required
                        autoComplete="name"
                        value={stDisplayName}
                        onChange={(e) => setStDisplayName(e.target.value)}
                        placeholder="VD: Nguyễn Minh Anh"
                        className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3.5 py-2.5 text-sm font-bold focus:outline-none focus:border-sky-500"
                      />
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="auth-st-username" className="block text-xs font-black uppercase text-slate-500 mb-1">Tên đăng nhập</label>
                      <input
                        id="auth-st-username"
                        required
                        autoComplete="username"
                        autoCapitalize="none"
                        spellCheck={false}
                        value={stUsername}
                        onChange={(e) => setStUsername(e.target.value)}
                        placeholder="VD: anh10a1"
                        className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3.5 py-2.5 font-mono text-sm font-bold focus:outline-none focus:border-sky-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="auth-st-pin" className="block text-xs font-black uppercase text-slate-500 mb-1">Mã PIN (4–8 ký tự)</label>
                      <input
                        id="auth-st-pin"
                        required
                        type="password"
                        autoComplete={studentMode === 'register' ? 'new-password' : 'current-password'}
                        value={stPin}
                        onChange={(e) => setStPin(e.target.value)}
                        placeholder="••••"
                        className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3.5 py-2.5 font-mono text-sm font-bold focus:outline-none focus:border-sky-500"
                      />
                    </div>
                  </div>
                  <DuoButton type="submit" variant={studentMode === 'register' ? 'green' : 'blue'} size="lg" fullWidth disabled={busy}>
                    {busy ? 'Đang kết nối...' : studentMode === 'register' ? 'TẠO TÀI KHOẢN & VÀO HỌC' : 'ĐĂNG NHẬP NGAY'}
                  </DuoButton>
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    {studentMode === 'register'
                      ? 'Hãy nhớ tên đăng nhập và mã PIN này để học tiếp trên máy khác.'
                      : classMode === 'class'
                        ? 'Quên mã PIN hoặc tên đăng nhập? Nhờ thầy/cô xem và đặt lại giúp.'
                        : 'Quên mã PIN? Tài khoản tự học nhờ quản trị viên đặt lại giúp.'}
                  </p>
                </form>

                {authConfig.demoAccountsEnabled && (
                  <div className="rounded-2xl border-2 border-emerald-200 dark:border-emerald-800/80 bg-emerald-50/70 dark:bg-emerald-950/30 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div className="font-bold text-slate-600 dark:text-slate-300">
                      <span className="font-black text-emerald-700 dark:text-emerald-300">Test nhanh:</span>{' '}
                      <code className="font-mono font-black">DEMO10</code> / <code className="font-mono font-black">hs</code> /{' '}
                      <code className="font-mono font-black">1234</code>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <DuoButton type="button" size="sm" variant="green" disabled={busy} onClick={() => handleDemoStudent('hs')}>
                        Vào HS mẫu
                      </DuoButton>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDemoStudent('hs2')}
                        className="rounded-xl border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-[11px] font-black text-emerald-700 dark:text-emerald-300 cursor-pointer"
                      >
                        hs2
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDemoStudent('hs3')}
                        className="rounded-xl border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-[11px] font-black text-emerald-700 dark:text-emerald-300 cursor-pointer"
                      >
                        hs3
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {role === 'teacher' && (
              <div className="space-y-4">
                <GoogleSignInButton
                  label="Đăng nhập GV bằng Google"
                  disabled={busy}
                  onCredential={(cred) => handleGoogleStaff(cred, 'teacher')}
                  onError={setError}
                />
                <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-[#0B1220]">
                  <button
                    type="button"
                    onClick={() => {
                      setTeacherMode('login');
                      setError(null);
                    }}
                    className={`py-2 rounded-lg text-xs font-black cursor-pointer ${
                      teacherMode === 'login' ? 'bg-white dark:bg-[#131F2E] text-slate-900 dark:text-white shadow-xs' : 'text-slate-500'
                    }`}
                  >
                    Đăng nhập GV
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTeacherMode('register');
                      setError(null);
                    }}
                    className={`py-2 rounded-lg text-xs font-black cursor-pointer ${
                      teacherMode === 'register' ? 'bg-white dark:bg-[#131F2E] text-slate-900 dark:text-white shadow-xs' : 'text-slate-500'
                    }`}
                  >
                    <Users className="inline h-3.5 w-3.5 mr-1" /> Đăng ký GV mới
                  </button>
                </div>

                <form onSubmit={handleTeacherSubmit} className="space-y-3">
                  <div>
                    <label htmlFor="auth-t-username" className="block text-xs font-black uppercase text-slate-500 mb-1">Tên đăng nhập</label>
                    <input
                      id="auth-t-username"
                      required
                      autoComplete="username"
                      autoCapitalize="none"
                      spellCheck={false}
                      value={tUsername}
                      onChange={(e) => setTUsername(e.target.value)}
                      placeholder="VD: thay_nghia"
                      className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3.5 py-2.5 font-mono text-sm font-bold focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  {teacherMode === 'register' && (
                    <div>
                      <label htmlFor="auth-t-display-name" className="block text-xs font-black uppercase text-slate-500 mb-1">Tên hiển thị</label>
                      <input
                        id="auth-t-display-name"
                        required
                        autoComplete="name"
                        value={tDisplayName}
                        onChange={(e) => setTDisplayName(e.target.value)}
                        placeholder="VD: Thầy Nghĩa"
                        className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3.5 py-2.5 text-sm font-bold focus:outline-none focus:border-purple-500"
                      />
                    </div>
                  )}
                  <div>
                    <label htmlFor="auth-t-password" className="block text-xs font-black uppercase text-slate-500 mb-1">Mật khẩu (≥ 8 ký tự)</label>
                    <input
                      id="auth-t-password"
                      required
                      type="password"
                      autoComplete={teacherMode === 'register' ? 'new-password' : 'current-password'}
                      value={tPassword}
                      onChange={(e) => setTPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3.5 py-2.5 font-mono text-sm font-bold focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  {teacherMode === 'register' && authConfig.requireTeacherInvite && (
                    <div>
                      <label htmlFor="auth-t-invite-code" className="block text-xs font-black uppercase text-slate-500 mb-1">Mã mời Giáo viên</label>
                      <input
                        id="auth-t-invite-code"
                        required
                        autoComplete="off"
                        value={tInviteCode}
                        onChange={(e) => setTInviteCode(e.target.value)}
                        placeholder="Nhập mã mời từ Admin"
                        className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3.5 py-2.5 font-mono text-sm font-bold focus:outline-none focus:border-purple-500"
                      />
                    </div>
                  )}
                  <DuoButton type="submit" variant="blue" size="lg" fullWidth disabled={busy}>
                    {busy ? 'Đang xác thực...' : teacherMode === 'login' ? 'ĐĂNG NHẬP GIÁO VIÊN' : 'GỬI YÊU CẦU LÀM GIÁO VIÊN'}
                  </DuoButton>
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    {teacherMode === 'register'
                      ? 'Admin duyệt xong thì thầy/cô mới đăng nhập được.'
                      : 'Quên mật khẩu? Nhờ Admin đặt lại, hoặc đăng nhập bằng Google.'}
                  </p>
                </form>

                {authConfig.demoAccountsEnabled && (
                  <div className="rounded-2xl border-2 border-purple-200 dark:border-purple-800 bg-purple-50/70 dark:bg-purple-950/30 p-3 flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-slate-600 dark:text-slate-300">
                      GV mẫu: <code className="font-mono font-black text-purple-700 dark:text-purple-300">gv</code> /{' '}
                      <code className="font-mono font-black text-purple-700 dark:text-purple-300">gv123456</code>
                    </span>
                    <DuoButton type="button" size="sm" variant="blue" disabled={busy} onClick={() => handleDemoStaff('gv')}>
                      Vào GV mẫu
                    </DuoButton>
                  </div>
                )}
              </div>
            )}

            {role === 'admin' && (
              <div className="space-y-4">
                <GoogleSignInButton
                  label="Đăng nhập Admin bằng Google"
                  disabled={busy}
                  onCredential={(cred) => handleGoogleStaff(cred, 'admin')}
                  onError={setError}
                />

                <form onSubmit={handleTeacherSubmit} className="space-y-3">
                  <div>
                    <label htmlFor="auth-t-username" className="block text-xs font-black uppercase text-slate-500 mb-1">Tài khoản Admin</label>
                    <input
                      id="auth-t-username"
                      required
                      autoComplete="username"
                      autoCapitalize="none"
                      spellCheck={false}
                      value={tUsername}
                      onChange={(e) => setTUsername(e.target.value)}
                      placeholder="admin"
                      className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3.5 py-2.5 font-mono text-sm font-bold focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="auth-t-password" className="block text-xs font-black uppercase text-slate-500 mb-1">Mật khẩu Admin</label>
                    <input
                      id="auth-t-password"
                      required
                      type="password"
                      autoComplete="current-password"
                      value={tPassword}
                      onChange={(e) => setTPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3.5 py-2.5 font-mono text-sm font-bold focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <DuoButton type="submit" variant="amber" size="lg" fullWidth disabled={busy}>
                    <ShieldCheck className="h-4 w-4" />
                    {busy ? 'Đang kiểm tra...' : 'ĐĂNG NHẬP QUẢN TRỊ'}
                  </DuoButton>
                </form>

                {authConfig.demoAccountsEnabled && (
                  <div className="rounded-2xl border-2 border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-3 flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-slate-600 dark:text-slate-300">
                      Admin mẫu: <code className="font-mono font-black text-amber-800 dark:text-amber-300">admin</code> /{' '}
                      <code className="font-mono font-black text-amber-800 dark:text-amber-300">admin12345</code>
                    </span>
                    <DuoButton type="button" size="sm" variant="amber" disabled={busy} onClick={() => handleDemoStaff('admin')}>
                      Vào Admin mẫu
                    </DuoButton>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};
