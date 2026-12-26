import React, { useCallback, useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { CircleUserRound, LogOut, Search, Timer } from 'lucide-react';
import { isMissingChunk, reloadOnce } from '../../lib/chunks.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { useClockShown } from '../../lib/focusTimer.ts';
import { usePageTitle } from '../../lib/usePageTitle.ts';
import { AccountDialog } from '../auth/AccountDialog.tsx';
import { FocusChip, FocusDialog } from '../focus/FocusChip.tsx';
import { NavGames3DIcon, NavMore3DIcon, NavProgress3DIcon, NavVideo3DIcon } from '../icons/GameIcons.tsx';
import { Dialog, DialogHeader } from '../ui/Dialog.tsx';
import { Toast, type ToastMessage } from '../ui/Toast.tsx';
import { StudentAvatarMedallion } from '../icons/HeroAvatars.tsx';
import { LookButton, LookDialog } from './LookButton.tsx';
import {
  BoltGem3DIcon,
  Book3DIcon,
  Flame3DIcon,
  Heart3DIcon,
  NavAdmin3DIcon,
  NavBank3DIcon,
  NavClassroom3DIcon,
  NavMap3DIcon,
  NavPlayground3DIcon,
  NavPractice3DIcon,
  NavTeacher3DIcon,
  PyHeroCrestIcon,
  PyHeroWordmark,
  TrophyPodium3DIcon,
} from '../icons/PyHeroIcons.tsx';

const IS_MAC = /mac|iphone|ipad/i.test(navigator.userAgent);

const WIDE_ROUTES = ['/teacher', '/admin', '/bank', '/team', '/games', '/videos'];

const AccountActions: React.FC<{ className: string; onAccount: () => void; onSignOut: () => void }> = ({
  className,
  onAccount,
  onSignOut,
}) => {
  const button = `flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border bg-white/80 dark:bg-[#0E1726] py-1.5 text-2xs font-black text-slate-600 dark:text-slate-300 cursor-pointer ${className}`;
  return (
    <div className="flex gap-1.5">
      <button type="button" onClick={onAccount} className={`${button} hover:text-sky-700 dark:hover:text-sky-300`}>
        <CircleUserRound className="h-3.5 w-3.5" /> Tài khoản
      </button>
      <button type="button" onClick={onSignOut} className={`${button} hover:text-rose-600`}>
        <LogOut className="h-3.5 w-3.5" /> Đăng xuất
      </button>
    </div>
  );
};

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    state,
    syncStatus,
    streakToday,
    dueMistakeCount,
    signOutStudent,
    signOutTeacher,
  } = useAppStore();
  const location = useLocation();
  const [showAccount, setShowAccount] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const [showFocus, setShowFocus] = useState(false);
  const [showLook, setShowLook] = useState(false);
  const clockShown = useClockShown();
  const [SearchBox, setSearchBox] = useState<React.FC<{ onClose: () => void }> | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const closeToast = useCallback(() => setToast(null), []);
  const isWideRoute = WIDE_ROUTES.some((path) => location.pathname.startsWith(path));

  const isAdminSession = Boolean(state.teacherSession?.teacher.isAdmin);
  const isTeacherSession = Boolean(state.teacherSession);
  const navItems = [
    { to: '/', label: 'Học tập', Icon: NavMap3DIcon, badge: 0, inMore: false, visible: true },
    { to: '/bank', label: 'Kho bài', Icon: NavBank3DIcon, badge: 0, inMore: false, visible: true },
    {
      to: '/practice',
      label: 'Ôn tập',
      Icon: NavPractice3DIcon,
      badge: dueMistakeCount,
      inMore: false,
      visible: true,
    },
    { to: '/games', label: 'Trò chơi', Icon: NavGames3DIcon, badge: 0, inMore: false, visible: true },
    { to: '/videos', label: 'Video', Icon: NavVideo3DIcon, badge: 0, inMore: true, visible: true },
    { to: '/handbook', label: 'Sổ tay', Icon: Book3DIcon, badge: 0, inMore: true, visible: true },
    { to: '/playground', label: 'Viết code', Icon: NavPlayground3DIcon, badge: 0, inMore: true, visible: true },
    { to: '/team', label: 'Đội tuyển', Icon: TrophyPodium3DIcon, badge: 0, inMore: true, visible: true },
    { to: '/progress', label: 'Tiến bộ', Icon: NavProgress3DIcon, badge: 0, inMore: true, visible: true },
    // Mỗi phiên chỉ có một trong hai: học sinh xem lớp của mình, giáo viên quản lý lớp
    {
      to: '/classroom',
      label: 'Lớp học',
      Icon: NavClassroom3DIcon,
      badge: state.studentSession?.newAnswers ?? 0,
      inMore: false,
      visible: !isTeacherSession,
    },
    { to: '/teacher', label: 'Giáo viên', Icon: NavTeacher3DIcon, badge: 0, inMore: false, visible: isTeacherSession },
    { to: '/admin', label: 'Quản trị', Icon: NavAdmin3DIcon, badge: 0, inMore: true, visible: isAdminSession },
  ].filter((item) => item.visible);
  // Thanh dưới trên điện thoại chỉ đủ chỗ cho 6 ô, phần còn lại nằm trong nút Thêm
  const moreItems = navItems.filter((item) => item.inMore);
  const moreActive = moreItems.some((item) => location.pathname.startsWith(item.to));

  const pageName = navItems.find((item) => item.to !== '/' && location.pathname.startsWith(item.to))?.label;
  // Trang xem một video lấy tên của video đó
  usePageTitle(location.pathname.startsWith('/videos/') ? null : pageName);

  // Ô tìm nhanh kéo theo danh sách mọi thứ trong web nên chỉ tải khi mở
  const openSearch = useCallback(() => {
    import('../search/SearchDialog.tsx')
      .then((m) => setSearchBox(() => m.SearchDialog))
      .catch((err) => {
        if (isMissingChunk(err) && navigator.onLine && reloadOnce()) return;
        setToast({ text: 'Chưa mở được ô tìm nhanh. Bạn kiểm tra mạng rồi thử lại nhé.', ok: false });
      });
  }, []);

  // Ctrl+K (hoặc phím / khi không gõ chữ) để tìm nhanh
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing || e.altKey || document.querySelector('[role="dialog"]')) return;
      const withCtrl = e.ctrlKey || e.metaKey;
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName));
      if (withCtrl ? e.shiftKey || e.key.toLowerCase() !== 'k' : typing || e.key !== '/') return;
      e.preventDefault();
      openSearch();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openSearch]);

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

        <nav className="flex-1 min-h-0 overflow-y-auto px-3 py-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.Icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2 rounded-2xl font-extrabold text-sm transition-all border-2 ${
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
                  <span className="rounded-full bg-rose-600 px-2 py-0.5 text-2xs font-black text-white shadow-xs">
                    {item.badge > 99 ? '99+' : item.badge}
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
                    <span
                      className={
                        syncStatus === 'error' || syncStatus === 'expired'
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }
                    >
                      {syncStatus === 'syncing'
                        ? 'Đang lưu...'
                        : syncStatus === 'expired'
                          ? 'Hết phiên'
                          : syncStatus === 'error'
                            ? 'Chưa đồng bộ'
                            : 'Đã lưu mây'}
                    </span>
                  </div>
                </div>
              </div>
              <AccountActions
                className="border-sky-200 dark:border-sky-800"
                onAccount={() => setShowAccount(true)}
                onSignOut={() => void signOutStudent()}
              />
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
                <AccountActions
                  className="border-purple-200 dark:border-purple-800"
                  onAccount={() => setShowAccount(true)}
                  onSignOut={() => void signOutTeacher()}
                />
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
            {/* Thiếu chỗ thì chữ PyHero, rồi tới biểu tượng, tự xuống dòng và bị che. Các nút bên phải luôn đủ chỗ. */}
            <NavLink
              to="/"
              aria-label="PyHero, về trang Học tập"
              className="flex flex-wrap items-center gap-x-1.5 sm:gap-x-2 h-8 sm:h-9 min-w-0 overflow-hidden md:hidden"
            >
              <span className="h-full -mr-1.5 sm:-mr-2" />
              <PyHeroCrestIcon size={32} className="shrink-0 drop-shadow-xs w-8 h-8 sm:w-9 sm:h-9" />
              <PyHeroWordmark size="sm" />
            </NavLink>

            <button
              type="button"
              onClick={openSearch}
              aria-keyshortcuts="Control+K Meta+K"
              className="hidden md:flex w-full max-w-xs items-center gap-2.5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] px-3 py-1.5 text-sm font-bold text-slate-500 dark:text-slate-400 hover:border-sky-400 dark:hover:border-sky-600 cursor-pointer"
            >
              <Search className="h-4 w-4 shrink-0" />
              Tìm nhanh
              <kbd className="ml-auto hidden lg:block rounded-md bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 font-sans text-2xs text-slate-600 dark:text-slate-300">
                {IS_MAC ? '⌘ K' : 'Ctrl K'}
              </kbd>
            </button>

            <div className="hidden xl:flex shrink-0 items-center gap-2 text-xs font-extrabold text-slate-500 dark:text-slate-400">
              <span className="inline-flex h-2 w-2 rounded-full bg-[#58CC02]" />
              <span>Python 3 • Chuẩn Tin học 10 THPT</span>
            </div>

            {/* Trên điện thoại, đệm và biểu tượng giữ cỡ cố định để chọn chữ to vẫn vừa một hàng */}
            <div className="ml-auto flex items-center gap-[4px] sm:gap-2.5 shrink-0">
              <FocusChip withStart />

              <div
                title="Chuỗi ngày học liên tiếp (Streak)"
                className="flex items-center gap-[4px] sm:gap-1.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-200 dark:border-amber-800 shadow-[0_2px_0_#FDE68A] dark:shadow-[0_2px_0_#78350F] px-[6px] sm:px-3 py-1 text-xs font-black text-amber-700 dark:text-amber-300 whitespace-nowrap"
              >
                <Flame3DIcon size={16} active={streakToday > 0} />
                <span>{streakToday}</span>
              </div>

              <div
                title="Điểm kinh nghiệm (XP)"
                className="flex items-center gap-[4px] sm:gap-1.5 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border-2 border-sky-200 dark:border-sky-800 shadow-[0_2px_0_#BAE6FD] dark:shadow-[0_2px_0_#0C4A6E] px-[6px] sm:px-3 py-1 text-xs font-black text-sky-700 dark:text-sky-300 whitespace-nowrap"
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
                className="flex items-center gap-[4px] sm:gap-1.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border-2 border-rose-200 dark:border-rose-800 shadow-[0_2px_0_#FECDD3] dark:shadow-[0_2px_0_#881337] px-[6px] sm:px-3 py-1 text-xs font-black text-rose-700 dark:text-rose-300 whitespace-nowrap"
              >
                <Heart3DIcon size={16} filled={state.hearts > 0} />
                <span>{state.hearts}</span>
              </NavLink>

              <button
                type="button"
                onClick={() => setShowAccount(true)}
                title="Tài khoản và đăng xuất"
                aria-label="Tài khoản và đăng xuất"
                className="md:hidden p-[6px] rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] text-slate-600 dark:text-slate-300 shadow-[0_2px_0_#CBD5E1] dark:shadow-[0_2px_0_#090F1A] cursor-pointer"
              >
                <CircleUserRound size={16} />
              </button>

              <button
                type="button"
                onClick={openSearch}
                aria-label="Tìm nhanh"
                className="md:hidden p-[6px] rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] text-slate-600 dark:text-slate-300 shadow-[0_2px_0_#CBD5E1] dark:shadow-[0_2px_0_#090F1A] cursor-pointer"
              >
                <Search size={16} />
              </button>

              {/* Màn hình hẹp không đủ chỗ cho cả nút này lẫn đồng hồ đang chạy, khi đó mở từ nút Thêm */}
              <LookButton className={clockShown ? 'hidden sm:block' : ''} />
            </div>
          </div>
        </header>

        <main className={`flex-1 w-full ${isWideRoute ? 'max-w-7xl' : 'max-w-6xl'} mx-auto px-4 sm:px-6 py-6`}>
          {syncStatus === 'expired' && state.studentSession && (
            <div
              role="alert"
              className="mb-5 rounded-2xl border-2 border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm font-bold text-rose-800 dark:text-rose-200"
            >
              <span>Phiên đăng nhập đã hết hạn nên phần vừa học chưa được lưu. Đăng nhập lại để lưu tiếp.</span>
              <button
                type="button"
                onClick={() => void signOutStudent()}
                className="rounded-xl border-2 border-rose-300 dark:border-rose-700 bg-white dark:bg-[#131F2E] px-3 py-1.5 text-xs font-black cursor-pointer"
              >
                Đăng nhập lại
              </button>
            </div>
          )}
          {children}
        </main>
      </div>

      {/* Bottom Tab Mobile */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#101927]/95 backdrop-blur border-t-2 border-slate-200 dark:border-slate-800 safe-bottom">
        <div className="grid grid-cols-6">
          {navItems
            .filter((item) => !item.inMore)
            .map((item) => {
              const Icon = item.Icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative flex flex-col items-center justify-center py-2 px-0.5 text-[min(0.6875rem,3.4vw)] tracking-tight font-black transition-transform ${
                    isActive
                      ? 'text-lime-700 dark:text-[#58CC02] scale-105'
                      : 'text-slate-500 dark:text-slate-400'
                  }`
                }
              >
                <Icon size={22} className="mb-0.5" />
                <span className="truncate max-w-full">{item.label}</span>
                {item.badge > 0 && (
                  <span className="absolute top-1 left-1/2 ml-1.5 h-4 min-w-4 rounded-full bg-rose-600 px-1 text-2xs font-black text-white flex items-center justify-center">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
          <button
            type="button"
            onClick={() => setShowMore(true)}
            aria-haspopup="dialog"
            className={`flex flex-col items-center justify-center py-2 px-0.5 text-[min(0.6875rem,3.4vw)] tracking-tight font-black cursor-pointer ${
              moreActive ? 'text-lime-700 dark:text-[#58CC02] scale-105' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <NavMore3DIcon size={22} className="mb-0.5" />
            Thêm
          </button>
        </div>
      </nav>

      {showMore && (
        <Dialog label="Các trang khác" placement="sheet" className="max-w-md p-5 pb-8 space-y-4" onClose={() => setShowMore(false)}>
          <DialogHeader title="Các trang khác" onClose={() => setShowMore(false)} />
          <div className="grid grid-cols-2 gap-3">
            {moreItems.map(({ to, label, Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setShowMore(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-2xl border-2 p-3.5 text-sm font-extrabold ${
                    isActive
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-800 dark:bg-emerald-950/50 dark:border-emerald-600 dark:text-emerald-200'
                      : 'border-slate-200 dark:border-slate-700'
                  }`
                }
              >
                <Icon size={30} /> {label}
              </NavLink>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setShowMore(false);
              setShowLook(true);
            }}
            className="flex w-full items-center gap-3 rounded-2xl border-2 border-slate-200 dark:border-slate-700 p-3.5 text-sm font-extrabold cursor-pointer"
          >
            <span aria-hidden="true" className="w-6 text-center text-base font-black text-sky-700 dark:text-sky-300">
              Aa
            </span>
            Cỡ chữ, sáng tối, âm thanh
          </button>
          <button
            type="button"
            onClick={() => {
              setShowMore(false);
              setShowFocus(true);
            }}
            className="flex w-full items-center gap-3 rounded-2xl border-2 border-slate-200 dark:border-slate-700 p-3.5 text-sm font-extrabold cursor-pointer"
          >
            <Timer className="h-6 w-6 text-indigo-600 dark:text-indigo-300" />
            Đồng hồ tập trung
          </button>
        </Dialog>
      )}

      {showFocus && <FocusDialog onClose={() => setShowFocus(false)} />}
      {showLook && <LookDialog onClose={() => setShowLook(false)} />}
      {showAccount && <AccountDialog onClose={() => setShowAccount(false)} />}
      {SearchBox && <SearchBox onClose={() => setSearchBox(null)} />}
      <Toast message={toast} onClose={closeToast} />
    </div>
  );
};
