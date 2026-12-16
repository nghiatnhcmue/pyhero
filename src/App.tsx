import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppStoreProvider } from './store/useAppStore.tsx';
import { AppShell } from './components/layout/AppShell.tsx';
import { LearnMapPage } from './pages/LearnMapPage.tsx';
import { LessonPage } from './pages/LessonPage.tsx';
import { PracticePage } from './pages/PracticePage.tsx';
import { PlaygroundPage } from './pages/PlaygroundPage.tsx';
import { ClassroomPage } from './pages/ClassroomPage.tsx';
import { TeacherPage } from './pages/TeacherPage.tsx';
import { AdminPage } from './pages/AdminPage.tsx';

export const App: React.FC = () => {
  return (
    <AppStoreProvider>
      <BrowserRouter>
        <Routes>
          {/* Các màn học tập toàn màn hình không vướng sidebar */}
          <Route path="/lesson/:nodeId" element={<LessonPage mode="node" />} />
          <Route path="/practice/hearts" element={<LessonPage mode="heart_practice" />} />
          <Route path="/practice/mistakes" element={<LessonPage mode="mistake_drill" />} />
          <Route path="/jump/:unitId" element={<LessonPage mode="jump_quiz" />} />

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
      </BrowserRouter>
    </AppStoreProvider>
  );
};

export default App;
