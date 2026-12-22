import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AppStoreProvider, useAppStore } from './store/useAppStore.tsx';
import { AppShell } from './components/layout/AppShell.tsx';
import { ErrorBoundary } from './components/layout/ErrorBoundary.tsx';
import { BibiMascot } from './components/ui/BibiMascot.tsx';
import { DuoButton } from './components/ui/DuoButton.tsx';
import { isMissingChunk, reloadOnce } from './lib/chunks.ts';
import { AuthGatePage } from './pages/AuthGatePage.tsx';
import { LearnMapPage } from './pages/LearnMapPage.tsx';
import { LessonPage } from './pages/LessonPage.tsx';
import { PracticePage } from './pages/PracticePage.tsx';
import { ClassroomPage } from './pages/ClassroomPage.tsx';
import { BankPage, SetPlayPage } from './pages/BankPage.tsx';
import { NotFoundPage } from './pages/NotFoundPage.tsx';

/** Trang tải riêng: học sinh mở bản đồ học không phải chờ tải phần giáo viên, quản trị, phòng thi */
function lazyPage(load: () => Promise<React.ComponentType>) {
  return lazy(async () => {
    try {
      return { default: await load() };
    } catch (err) {
      // Đang chuyển trang nên tải lại cả trang không làm mất gì; giữ màn chờ cho tới khi trang mới lên
      if (isMissingChunk(err) && navigator.onLine && reloadOnce()) return new Promise<never>(() => {});
      throw err;
    }
  });
}

const PlaygroundPage = lazyPage(() => import('./pages/PlaygroundPage.tsx').then((m) => m.PlaygroundPage));
const TeamPage = lazyPage(() => import('./pages/TeamPage.tsx').then((m) => m.TeamPage));
const TeacherPage = lazyPage(() => import('./pages/TeacherPage.tsx').then((m) => m.TeacherPage));
const AdminPage = lazyPage(() => import('./pages/AdminPage.tsx').then((m) => m.AdminPage));

/** Khung có thanh điều hướng. Một trang bị lỗi thì vẫn bấm sang trang khác được. */
const ShellLayout: React.FC = () => {
  const { pathname } = useLocation();
  return (
    <AppShell>
      <ErrorBoundary key={pathname}>
        <Suspense fallback={<p className="p-6 text-center text-sm font-bold text-slate-500 dark:text-slate-400">Đang mở trang…</p>}>
          <Outlet />
        </Suspense>
      </ErrorBoundary>
    </AppShell>
  );
};

const AppRoutes: React.FC = () => {
  const { authLoading, bootError, retryBoot, forgetSavedSession, isAuthenticated } = useAppStore();

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#F7F9FC] dark:bg-[#0B1220]">
        <BibiMascot
          mood="thinking"
          size={110}
          bubbleText="Đang đồng bộ dữ liệu học tập từ đám mây PyHero..."
        />
      </div>
    );
  }

  if (!isAuthenticated && bootError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#F7F9FC] dark:bg-[#0B1220] text-slate-900 dark:text-slate-100">
        <div className="max-w-md w-full rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-7 text-center space-y-4">
          <BibiMascot mood="encouraging" size={104} className="justify-center" />
          <h1 className="text-xl font-black">Chưa mở được tiến độ của bạn</h1>
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">{bootError}</p>
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            Bạn vẫn đang đăng nhập và tiến độ vẫn còn trên đám mây. Có mạng lại là vào học tiếp được.
          </p>
          <div className="flex flex-wrap justify-center gap-2.5">
            <DuoButton variant="green" onClick={retryBoot}>
              Thử lại
            </DuoButton>
            <DuoButton variant="outline" onClick={forgetSavedSession}>
              Đăng nhập tài khoản khác
            </DuoButton>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthGatePage />;
  }

  return (
    <Routes>
      {/* Màn làm bài chiếm toàn màn hình, không có thanh điều hướng */}
      <Route path="/lesson/:nodeId" element={<LessonPage mode="node" />} />
      <Route path="/practice/hearts" element={<LessonPage mode="heart_practice" />} />
      <Route path="/practice/mistakes" element={<LessonPage mode="mistake_drill" />} />
      <Route path="/jump/:unitId" element={<LessonPage mode="jump_quiz" />} />
      <Route path="/play" element={<SetPlayPage />} />
      <Route path="/assignment/:assignmentId" element={<SetPlayPage assignmentMode />} />

      <Route element={<ShellLayout />}>
        <Route path="/" element={<LearnMapPage />} />
        <Route path="/bank" element={<BankPage />} />
        <Route path="/practice" element={<PracticePage />} />
        <Route path="/playground" element={<PlaygroundPage />} />
        <Route path="/team" element={<TeamPage />} />
        <Route path="/classroom" element={<ClassroomPage />} />
        <Route path="/teacher" element={<TeacherPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
};

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <AppStoreProvider>
        {/* Lỗi ở màn làm bài không làm mất phần lưu tiến độ đang chạy phía trên */}
        <ErrorBoundary>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </ErrorBoundary>
      </AppStoreProvider>
    </ErrorBoundary>
  );
};

export default App;
