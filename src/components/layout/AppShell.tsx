import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore.tsx';
import { StudentAvatarMedallion } from '../icons/HeroAvatars.tsx';
import {
  BoltGem3DIcon,
  Flame3DIcon,
  Heart3DIcon,
  Moon3DIcon,
  NavAdmin3DIcon,
  NavBank3DIcon,
  NavClassroom3DIcon,
  NavMap3DIcon,
  NavPlayground3DIcon,
  NavPractice3DIcon,
  NavTeacher3DIcon,
  PyHeroCrestIcon,
  PyHeroWordmark,
  Sound3DIcon,
  Sun3DIcon,
  TrophyPodium3DIcon,
} from '../icons/PyHeroIcons.tsx';

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    state,
    syncStatus,
    streakToday,
    unresolvedMistakeCount,
    toggleTheme,
    toggleSound,
    signOutStudent,
    signOutTeacher,
  } = useAppStore();
  const location = useLocation();
  const isWideRoute =
    location.pathname.startsWith('/teacher') ||
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/bank') ||
    location.pathname.startsWith('/team');

  const isAdminSession = Boolean(state.teacherSession?.teacher.isAdmin);
  const isTeacherSession = Boolean(state.teacherSession);
  const navItems = [
    { to: '/', label: 'Học tập', Icon: NavMap3DIcon, badge: 0, desktopOnly: false, visible: true },
    { to: '/bank', label: 'Kho bài', Icon: NavBank3DIcon, badge: 0, desktopOnly: false, visible: true },
    {
      to: '/practice',
      label: 'Ôn tập',
      Icon: NavPractice3DIcon,
      badge: unresolvedMistakeCount,
      desktopOnly: false,
      visible: true,
    },
    { to: '/playground', label: 'Sân chơi', Icon: NavPlayground3DIcon, badge: 0, desktopOnly: false, visible: true },
    { to: '/team', label: 'Đội tuyển', Icon: TrophyPodium3DIcon, badge: 0, desktopOnly: false, visible: true },
    { to: '/classroom', label: 'Lớp học', Icon: NavClassroom3DIcon, badge: 0, desktopOnly: false, visible: true },
    { to: '/teacher', label: 'Giáo viên', Icon: NavTeacher3DIcon, badge: 0, desktopOnly: true, visible: isTeacherSession },
    { to: '/admin', label: 'Quản trị', Icon: NavAdmin3DIcon, badge: 0, desktopOnly: true, visible: isAdminSession },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F7F9FC] dark:bg-[#0B1220] text-slate-900 dark:text-slate-100">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex md:w-60 lg:w-64 md:flex-col md:fixed md:inset-y-0 border-r-2 border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#101927] z-30">
        <NavLink
          to="/"
          className="group flex items-center gap-3 px-5 py-4.5 border-b border-slate-100 dark:border-slate-800"
        >
          <PyHeroCrestIcon
            size={40}
            className="shrink-0 drop-shadow-[0_3px_6px_rgba(22,163,74,0.22)] transition-transform duration-200 group-hover:scale-105"
          />
          <PyHeroWordmark size="lg" />
        </NavLink>

        <nav className="flex-1 px-3 py-4 space-y-2">
          {navItems.filter((item) => item.visible).map((item) => {
            const Icon = item.Icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-2xl font-extrabold text-sm transition-all border-2 ${
                    isActive
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-800 shadow-[0_3px_0_#A7F3D0] dark:bg-emerald-950/50 dark:border-emerald-600 dark:text-emerald-200 dark:shadow-[0_3px_0_#064E3B]'
                      : 'border-transparent text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon size={28} />
                  <span>{item.label}</span>
                </span>
                {item.badge > 0 && (
                  <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[11px] font-black text-white shadow-xs">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {state.studentSession ? (
          <div className="p-3 border-t border-slate-100 dark:border-slate-800">
            <div className="rounded-2xl bg-sky-50 dark:bg-sky-950/40 border-2 border-sky-200 dark:border-sky-800 p-2.5 text-xs space-y-2">
              <div className="flex items-center gap-2.5">
                <StudentAvatarMedallion avatar={state.studentSession.student.avatar} size={32} />
                <div className="min-w-0 flex-1">
                  <div className="font-black text-sky-800 dark:text-sky-200 truncate">
                    {state.studentSession.student.displayName}
                  </div>
                  <div className="text-slate-600 dark:text-slate-400 font-bold truncate">
                    {state.studentSession.classroom.code} •{' '}
                    <span className={syncStatus === 'error' ? 'text-rose-600' : 'text-emerald-600 dark:text-emerald-400'}>
                      {syncStatus === 'syncing' ? 'Đang lưu...' : syncStatus === 'error' ? 'Chưa đồng bộ' : 'Đã lưu mây'}
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void signOutStudent()}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-sky-200 dark:border-sky-800 bg-white/80 dark:bg-[#0E1726] py-1.5 text-[11px] font-black text-slate-600 dark:text-slate-300 hover:text-rose-600 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" /> Đăng xuất
              </button>
            </div>
          </div>
        ) : (
          state.teacherSession && (
            <div className="p-3 border-t border-slate-100 dark:border-slate-800">
              <div className="rounded-2xl bg-purple-50 dark:bg-purple-950/40 border-2 border-purple-200 dark:border-purple-800 p-2.5 text-xs space-y-2">
                <NavLink
                  to={state.teacherSession.teacher.isAdmin ? '/admin' : '/teacher'}
                  className="flex items-center gap-2.5 hover:opacity-90 transition"
                >
                  {state.teacherSession.teacher.isAdmin ? (
                    <NavAdmin3DIcon size={30} className="shrink-0" />
                  ) : (
                    <NavTeacher3DIcon size={30} className="shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="font-black text-purple-900 dark:text-purple-200 truncate">
                      {state.teacherSession.teacher.displayName}
                    </div>
                    <div className="text-slate-600 dark:text-slate-400 font-bold truncate">
                      {state.teacherSession.teacher.isAdmin ? 'Admin' : 'Giáo viên'} •{' '}
                      <span className="font-mono">@{state.teacherSession.teacher.username}</span>
                    </div>
                  </div>
                </NavLink>
                <button
                  type="button"
                  onClick={() => void signOutTeacher()}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-purple-200 dark:border-purple-800 bg-white/80 dark:bg-[#0E1726] py-1.5 text-[11px] font-black text-slate-600 dark:text-slate-300 hover:text-rose-600 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" /> Đăng xuất
                </button>
              </div>
            </div>
          )
        )}
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col md:pl-60 lg:pl-64 pb-24 md:pb-8">
        {/* Top Status Bar */}
        <header className="sticky top-0 z-20 backdrop-blur-md bg-white/90 dark:bg-[#101927]/90 border-b-2 border-slate-200/80 dark:border-slate-800 px-2.5 sm:px-4 py-2.5">
          <div
            className={`${isWideRoute ? 'max-w-7xl' : 'max-w-6xl'} mx-auto flex items-center justify-between gap-1.5 sm:gap-2`}
          >
            {/* Thiếu chỗ thì chữ PyHero tự xuống dòng và bị che, biểu tượng vẫn còn */}
            <NavLink
              to="/"
              className="flex flex-wrap items-center gap-x-1.5 sm:gap-x-2 h-8 sm:h-9 min-w-8 overflow-hidden md:hidden"
            >
              <PyHeroCrestIcon size={32} className="shrink-0 drop-shadow-xs sm:w-9 sm:h-9" />
              <PyHeroWordmark size="sm" />
            </NavLink>

            <div className="hidden lg:flex items-center gap-2 text-xs font-extrabold text-slate-500 dark:text-slate-400">
              <span className="inline-flex h-2 w-2 rounded-full bg-[#58CC02]" />
              <span>Python 3 • Chuẩn Tin học 10 THPT</span>
            </div>

            <div className="ml-auto flex items-center gap-1 sm:gap-2.5 shrink-0">
              <div
                title="Chuỗi ngày học liên tiếp (Streak)"
                className="flex items-center gap-1 sm:gap-1.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-200 dark:border-amber-800 shadow-[0_2px_0_#FDE68A] dark:shadow-[0_2px_0_#78350F] px-1.5 sm:px-3 py-1 text-xs font-black text-amber-700 dark:text-amber-300 whitespace-nowrap"
              >
                <Flame3DIcon size={16} active={streakToday > 0} />
                <span>{streakToday}</span>
              </div>

              <div
                title="Điểm kinh nghiệm (XP)"
                className="flex items-center gap-1 sm:gap-1.5 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border-2 border-sky-200 dark:border-sky-800 shadow-[0_2px_0_#BAE6FD] dark:shadow-[0_2px_0_#0C4A6E] px-1.5 sm:px-3 py-1 text-xs font-black text-sky-700 dark:text-sky-300 whitespace-nowrap"
              >
                <BoltGem3DIcon size={16} />
                <span>
                  {state.xp}
                  <span className="hidden sm:inline"> XP</span>
                </span>
              </div>

              <NavLink
                to="/practice"
                title="Số tim còn lại — Bấm để vào Ôn tập hồi tim"
                className="flex items-center gap-1 sm:gap-1.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border-2 border-rose-200 dark:border-rose-800 shadow-[0_2px_0_#FECDD3] dark:shadow-[0_2px_0_#881337] px-1.5 sm:px-3 py-1 text-xs font-black text-rose-600 dark:text-rose-300 whitespace-nowrap"
              >
                <Heart3DIcon size={16} filled={state.hearts > 0} />
                <span>{state.hearts}</span>
              </NavLink>

              {isTeacherSession && (
                <NavLink
                  to="/teacher"
                  title="Cổng Giáo viên"
                  aria-label="Cổng Giáo viên"
                  className="md:hidden p-1.5 rounded-2xl border-2 border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-950/40 shadow-[0_2px_0_#E9D5FF] dark:shadow-[0_2px_0_#581C87] active:translate-y-[1px]"
                >
                  <NavTeacher3DIcon size={16} />
                </NavLink>
              )}

              {isAdminSession && (
                <NavLink
                  to="/admin"
                  title="Quản trị hệ thống (Admin)"
                  aria-label="Quản trị hệ thống"
                  className="md:hidden p-1.5 rounded-2xl border-2 border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 shadow-[0_2px_0_#FDE68A] dark:shadow-[0_2px_0_#78350F] active:translate-y-[1px]"
                >
                  <NavAdmin3DIcon size={16} />
                </NavLink>
              )}

              <button
                type="button"
                onClick={() => void (state.studentSession ? signOutStudent() : signOutTeacher())}
                title="Đăng xuất"
                aria-label="Đăng xuất"
                className="md:hidden p-1.5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] text-slate-600 dark:text-slate-300 shadow-[0_2px_0_#CBD5E1] dark:shadow-[0_2px_0_#090F1A] cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={toggleSound}
                aria-label={state.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
                className="p-1.5 sm:p-2 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] shadow-[0_2px_0_#CBD5E1] dark:shadow-[0_2px_0_#090F1A] hover:bg-slate-50 dark:hover:bg-slate-800 active:translate-y-[1px] cursor-pointer"
              >
                <Sound3DIcon size={16} muted={!state.soundEnabled} />
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={state.theme === 'dark' ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
                className="p-1.5 sm:p-2 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] shadow-[0_2px_0_#CBD5E1] dark:shadow-[0_2px_0_#090F1A] hover:bg-slate-50 dark:hover:bg-slate-800 active:translate-y-[1px] cursor-pointer"
              >
                {state.theme === 'dark' ? <Sun3DIcon size={16} /> : <Moon3DIcon size={16} />}
              </button>
            </div>
          </div>
        </header>

        <main className={`flex-1 w-full ${isWideRoute ? 'max-w-7xl' : 'max-w-6xl'} mx-auto px-4 sm:px-6 py-6`}>
          {children}
        </main>
      </div>

      {/* Bottom Tab Mobile */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#101927]/95 backdrop-blur border-t-2 border-slate-200 dark:border-slate-800 safe-bottom">
        <div className="grid grid-cols-6">
          {navItems
            .filter((item) => !item.desktopOnly)
            .map((item) => {
              const Icon = item.Icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative flex flex-col items-center justify-center py-2 px-0.5 text-[10px] tracking-tight font-black transition-transform ${
                    isActive
                      ? 'text-[#58CC02] scale-105'
                      : 'text-slate-500 dark:text-slate-400'
                  }`
                }
              >
                <Icon size={22} className="mb-0.5" />
                <span className="truncate max-w-full">{item.label}</span>
                {item.badge > 0 && (
                  <span className="absolute top-1 right-2 h-4 min-w-[16px] rounded-full bg-rose-500 px-1 text-[10px] font-black text-white flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>

    </div>
  );
};
