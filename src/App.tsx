import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppStoreProvider, useAppStore } from './store/useAppStore.tsx';
import { AppShell } from './components/layout/AppShell.tsx';
import { BibiMascot } from './components/ui/BibiMascot.tsx';
import { AuthGatePage } from './pages/AuthGatePage.tsx';
import { LearnMapPage } from './pages/LearnMapPage.tsx';
import { LessonPage } from './pages/LessonPage.tsx';
import { PracticePage } from './pages/PracticePage.tsx';
import { PlaygroundPage } from './pages/PlaygroundPage.tsx';
import { ClassroomPage } from './pages/ClassroomPage.tsx';
import { TeacherPage } from './pages/TeacherPage.tsx';
import { AdminPage } from './pages/AdminPage.tsx';
import { BankPage, SetPlayPage } from './pages/BankPage.tsx';
import { TeamPage } from './pages/TeamPage.tsx';

const AppRoutes: React.FC = () => {
  const { authLoading, isAuthenticated } = useAppStore();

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

  if (!isAuthenticated) {
    return <AuthGatePage />;
  }

  return (
    <Routes>
      {/* Các màn học tập toàn màn hình không vướng sidebar */}
      <Route path="/lesson/:nodeId" element={<LessonPage mode="node" />} />
      <Route path="/practice/hearts" element={<LessonPage mode="heart_practice" />} />
      <Route path="/practice/mistakes" element={<LessonPage mode="mistake_drill" />} />
      <Route path="/jump/:unitId" element={<LessonPage mode="jump_quiz" />} />
      <Route path="/play" element={<SetPlayPage />} />
      <Route path="/assignment/:assignmentId" element={<SetPlayPage assignmentMode />} />

      {/* Các màn chính trong AppShell */}
      <Route
        path="/"
        element={
          <AppShell>
            <LearnMapPage />
          </AppShell>
        }
      />
      <Route
        path="/bank"
        element={
          <AppShell>
            <BankPage />
          </AppShell>
        }
      />
      <Route
        path="/practice"
        element={
          <AppShell>
            <PracticePage />
          </AppShell>
        }
      />
      <Route
        path="/playground"
        element={
          <AppShell>
            <PlaygroundPage />
          </AppShell>
        }
      />
      <Route
        path="/team"
        element={
          <AppShell>
            <TeamPage />
          </AppShell>
        }
      />
      <Route
        path="/classroom"
        element={
          <AppShell>
            <ClassroomPage />
          </AppShell>
        }
      />
      <Route
        path="/teacher"
        element={
          <AppShell>
            <TeacherPage />
          </AppShell>
        }
      />
      <Route
        path="/admin"
        element={
          <AppShell>
            <AdminPage />
          </AppShell>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export const App: React.FC = () => {
  return (
    <AppStoreProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppStoreProvider>
  );
};

export default App;
