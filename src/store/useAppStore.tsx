import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  apiClient,
  type AssignmentInfo,
  type ClassroomInfo,
  type LeaderboardEntry,
} from '../lib/apiClient.ts';
import { resolveMascot } from '../data/mascots.ts';
import { applyPassiveHeartRegen, HEART_REGEN_MS, MAX_HEARTS } from '../lib/engine/grader.ts';

export interface CompletedNodeRecord {
  bestAccuracy: number;
  xpEarned: number;
  completedAt: string;
  attempts: number;
}

export interface MistakeRecord {
  exerciseId: string;
  unitId: string;
  nodeId: string;
  conceptTag: string;
  wrongCount: number;
  consecutiveCorrect: number;
  lastWrongAt: string;
}

export interface StudentSessionState {
  token: string;
  student: {
    id: string;
    classroomId: string;
    username: string;
    displayName: string;
    avatar: string;
  };
  classroom: ClassroomInfo;
  assignments: AssignmentInfo[];
  leaderboard: LeaderboardEntry[];
}

export interface TeacherSessionState {
  token: string;
  teacher: {
    id: string;
    username: string;
    displayName: string;
  };
}

export interface PyHeroPersistedState {
  version: 1;
  theme: 'light' | 'dark';
  soundEnabled: boolean;
  selectedMascot: string;
  xp: number;
  todayXp: number;
  dailyGoalXp: number;
  streak: number;
  lastActiveDate: string | null;
  hearts: number;
  nextHeartAt: number | null;
  todayNodesDone: number;
  todayPerfectNodes: number;
  todayBossPassed: number;
  completedNodes: Record<string, CompletedNodeRecord>;
  unlockedUnitJumpIds: string[];
  mistakes: Record<string, MistakeRecord>;
  studentSession: StudentSessionState | null;
  teacherSession: TeacherSessionState | null;
}

const STORAGE_KEY = 'pyhero_state_v1';

function todayStr(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function yesterdayStr(): string {
  const d = new Date(Date.now() - 86_400_000);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

const DEFAULT_STATE: PyHeroPersistedState = {
  version: 1,
  theme: 'light',
  soundEnabled: true,
  selectedMascot: 'bibi',
  xp: 0,
  todayXp: 0,
  dailyGoalXp: 50,
  streak: 0,
  lastActiveDate: null,
  hearts: MAX_HEARTS,
  nextHeartAt: null,
  todayNodesDone: 0,
  todayPerfectNodes: 0,
  todayBossPassed: 0,
  completedNodes: {},
  unlockedUnitJumpIds: [],
  mistakes: {},
  studentSession: null,
  teacherSession: null,
};

function loadInitialState(): PyHeroPersistedState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PyHeroPersistedState> & { selectedZodiac?: string };
    const today = todayStr();
    const sameDay = parsed.lastActiveDate === today;
    const regen = applyPassiveHeartRegen(
      typeof parsed.hearts === 'number' ? parsed.hearts : MAX_HEARTS,
      parsed.nextHeartAt ?? null,
    );
    return {
      ...DEFAULT_STATE,
      ...parsed,
      selectedMascot: resolveMascot(parsed.selectedMascot ?? parsed.selectedZodiac).id,
      hearts: regen.hearts,
      nextHeartAt: regen.nextHeartAt,
      todayXp: sameDay ? Number(parsed.todayXp || 0) : 0,
      todayNodesDone: sameDay ? Number(parsed.todayNodesDone || 0) : 0,
      todayPerfectNodes: sameDay ? Number(parsed.todayPerfectNodes || 0) : 0,
      todayBossPassed: sameDay ? Number(parsed.todayBossPassed || 0) : 0,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

interface AppContextValue {
  state: PyHeroPersistedState;
  allUnlockedUnitIds: string[];
  unresolvedMistakeCount: number;
  toggleTheme: () => void;
  toggleSound: () => void;
  setSelectedMascot: (id: string) => void;
  loseHeart: () => number;
  gainHeart: (amount?: number) => void;
  recordMistake: (info: { exerciseId: string; unitId: string; nodeId: string; conceptTag: string }) => void;
  markMistakePracticedCorrect: (exerciseId: string) => void;
  completeLessonNode: (info: { nodeId: string; xpEarned: number; accuracyPct: number; isBoss: boolean }) => void;
  unlockUnitJump: (unitId: string) => void;
  setStudentSession: (
    session: StudentSessionState | null,
    serverProgress?: {
      xp?: number;
      streak?: number;
      hearts?: number;
      completedNodes?: Record<string, CompletedNodeRecord>;
    } | null,
  ) => void;
  setTeacherSession: (session: TeacherSessionState | null) => void;
  syncClassroomNow: () => Promise<void>;
  exportBackupJson: () => string;
  importBackupJson: (jsonText: string) => boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PyHeroPersistedState>(loadInitialState);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota error
    }
  }, [state]);

  // Hồi phục tim thụ động mỗi 30s kiểm tra một lần
  useEffect(() => {
    const timer = window.setInterval(() => {
      setState((prev) => {
        if (prev.hearts >= MAX_HEARTS) return prev;
        const regen = applyPassiveHeartRegen(prev.hearts, prev.nextHeartAt);
        if (regen.hearts === prev.hearts && regen.nextHeartAt === prev.nextHeartAt) return prev;
        return { ...prev, hearts: regen.hearts, nextHeartAt: regen.nextHeartAt };
      });
    }, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const syncWithSession = useCallback(async (snapshot: PyHeroPersistedState) => {
    const sess = snapshot.studentSession;
    if (!sess) return;
    const mistakeStats: Record<string, number> = {};
    for (const m of Object.values(snapshot.mistakes)) {
      mistakeStats[m.exerciseId] = m.wrongCount;
    }
    try {
      const res = await apiClient.studentSync(sess.token, {
        xp: snapshot.xp,
        streak: snapshot.streak,
        hearts: snapshot.hearts,
        avatar: snapshot.selectedMascot,
        completedNodes: snapshot.completedNodes,
        mistakeStats,
      });
      setState((prev) => {
        if (!prev.studentSession) return prev;
        return {
          ...prev,
          xp: Math.max(prev.xp, Number(res.progress.xp || 0)),
          streak: Math.max(prev.streak, Number(res.progress.streak || 0)),
          completedNodes: {
            ...(res.progress.completedNodes as Record<string, CompletedNodeRecord>),
            ...prev.completedNodes,
          },
          studentSession: {
            ...prev.studentSession,
            classroom: res.classroom,
            assignments: res.assignments,
            leaderboard: res.leaderboard,
          },
        };
      });
    } catch {
      // Ngoại tuyến: giữ nguyên dữ liệu cục bộ, đồng bộ lại sau
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'light' ? 'dark' : 'light' }));
  }, []);

  const toggleSound = useCallback(() => {
    setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const setSelectedMascot = useCallback(
    (id: string) => {
      const resolved = resolveMascot(id).id;
      setState((prev) => {
        const next: PyHeroPersistedState = {
          ...prev,
          selectedMascot: resolved,
          studentSession: prev.studentSession
            ? {
                ...prev.studentSession,
                student: { ...prev.studentSession.student, avatar: resolved },
              }
            : null,
        };
        if (next.studentSession) {
          void syncWithSession(next);
        }
        return next;
      });
    },
    [syncWithSession],
  );

  const loseHeart = useCallback((): number => {
    let remaining = 0;
    setState((prev) => {
      const next = Math.max(0, prev.hearts - 1);
      remaining = next;
      return {
        ...prev,
        hearts: next,
        nextHeartAt: next < MAX_HEARTS ? prev.nextHeartAt ?? Date.now() + HEART_REGEN_MS : null,
      };
    });
    return remaining;
  }, []);

  const gainHeart = useCallback((amount = 1) => {
    setState((prev) => {
      const next = Math.min(MAX_HEARTS, prev.hearts + amount);
      return {
        ...prev,
        hearts: next,
        nextHeartAt: next >= MAX_HEARTS ? null : prev.nextHeartAt ?? Date.now() + HEART_REGEN_MS,
      };
    });
  }, []);

  const recordMistake = useCallback(
    (info: { exerciseId: string; unitId: string; nodeId: string; conceptTag: string }) => {
      setState((prev) => {
        const existing = prev.mistakes[info.exerciseId];
        return {
          ...prev,
          mistakes: {
            ...prev.mistakes,
            [info.exerciseId]: {
              ...info,
              wrongCount: (existing?.wrongCount || 0) + 1,
              consecutiveCorrect: 0,
              lastWrongAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [],
  );

  const markMistakePracticedCorrect = useCallback((exerciseId: string) => {
    setState((prev) => {
      const existing = prev.mistakes[exerciseId];
      if (!existing) return prev;
      return {
        ...prev,
        mistakes: {
          ...prev.mistakes,
          [exerciseId]: {
            ...existing,
            consecutiveCorrect: existing.consecutiveCorrect + 1,
          },
        },
      };
    });
  }, []);

  const completeLessonNode = useCallback(
    (info: { nodeId: string; xpEarned: number; accuracyPct: number; isBoss: boolean }) => {
      setState((prev) => {
        const today = todayStr();
        const yest = yesterdayStr();
        const isNewDay = prev.lastActiveDate !== today;
        let nextStreak = prev.streak;
        if (!prev.lastActiveDate) {
          nextStreak = 1;
        } else if (prev.lastActiveDate === yest) {
          nextStreak = prev.streak + 1;
        } else if (prev.lastActiveDate !== today) {
          nextStreak = 1;
        }

        const existingNode = prev.completedNodes[info.nodeId];
        const updatedNodes: Record<string, CompletedNodeRecord> = {
          ...prev.completedNodes,
          [info.nodeId]: {
            bestAccuracy: Math.max(existingNode?.bestAccuracy || 0, info.accuracyPct),
            xpEarned: Math.max(existingNode?.xpEarned || 0, info.xpEarned),
            completedAt: new Date().toISOString(),
            attempts: (existingNode?.attempts || 0) + 1,
          },
        };

        const nextState: PyHeroPersistedState = {
          ...prev,
          xp: prev.xp + info.xpEarned,
          todayXp: (isNewDay ? 0 : prev.todayXp) + info.xpEarned,
          streak: nextStreak,
          lastActiveDate: today,
          todayNodesDone: (isNewDay ? 0 : prev.todayNodesDone) + 1,
          todayPerfectNodes: (isNewDay ? 0 : prev.todayPerfectNodes) + (info.accuracyPct >= 90 ? 1 : 0),
          todayBossPassed: (isNewDay ? 0 : prev.todayBossPassed) + (info.isBoss ? 1 : 0),
          completedNodes: updatedNodes,
        };
        if (nextState.studentSession) {
          void syncWithSession(nextState);
        }
        return nextState;
      });
    },
    [syncWithSession],
  );

  const unlockUnitJump = useCallback((unitId: string) => {
    setState((prev) => ({
      ...prev,
      unlockedUnitJumpIds: [...new Set([...prev.unlockedUnitJumpIds, unitId])],
    }));
  }, []);

  const setStudentSession = useCallback(
    (
      session: StudentSessionState | null,
      serverProgress?: {
        xp?: number;
        streak?: number;
        hearts?: number;
        completedNodes?: Record<string, CompletedNodeRecord>;
      } | null,
    ) => {
      setState((prev) => ({
        ...prev,
        selectedMascot: session ? resolveMascot(session.student.avatar || prev.selectedMascot).id : prev.selectedMascot,
        xp: Math.max(prev.xp, Number(serverProgress?.xp || 0)),
        streak: Math.max(prev.streak, Number(serverProgress?.streak || 0)),
        completedNodes: {
          ...(serverProgress?.completedNodes || {}),
          ...prev.completedNodes,
        },
        studentSession: session,
      }));
    },
    [],
  );

  const setTeacherSession = useCallback((session: TeacherSessionState | null) => {
    setState((prev) => ({ ...prev, teacherSession: session }));
  }, []);

  const syncClassroomNow = useCallback(async () => {
    await syncWithSession(state);
  }, [state, syncWithSession]);

  const exportBackupJson = useCallback(() => {
    const clean = { ...state, studentSession: null, teacherSession: null };
    return JSON.stringify(clean, null, 2);
  }, [state]);

  const importBackupJson = useCallback((jsonText: string): boolean => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<PyHeroPersistedState> & { selectedZodiac?: string };
      if (parsed.version !== 1 || typeof parsed.xp !== 'number') return false;
      const importedMascot = parsed.selectedMascot ?? parsed.selectedZodiac;
      setState((prev) => ({
        ...prev,
        selectedMascot: importedMascot ? resolveMascot(importedMascot).id : prev.selectedMascot,
        xp: Math.max(prev.xp, Number(parsed.xp || 0)),
        streak: Math.max(prev.streak, Number(parsed.streak || 0)),
        completedNodes: { ...(parsed.completedNodes || {}), ...prev.completedNodes },
        unlockedUnitJumpIds: [...new Set([...(parsed.unlockedUnitJumpIds || []), ...prev.unlockedUnitJumpIds])],
        mistakes: { ...(parsed.mistakes || {}), ...prev.mistakes },
      }));
      return true;
    } catch {
      return false;
    }
  }, []);

  const allUnlockedUnitIds = [
    ...new Set([...state.unlockedUnitJumpIds, ...(state.studentSession?.classroom.unlockedUnits || [])]),
  ];

  const unresolvedMistakeCount = Object.values(state.mistakes).filter((m) => m.consecutiveCorrect < 2).length;

  return (
    <AppContext.Provider
      value={{
        state,
        allUnlockedUnitIds,
        unresolvedMistakeCount,
        toggleTheme,
        toggleSound,
        setSelectedMascot,
        loseHeart,
        gainHeart,
        recordMistake,
        markMistakePracticedCorrect,
        completeLessonNode,
        unlockUnitJump,
        setStudentSession,
        setTeacherSession,
        syncClassroomNow,
        exportBackupJson,
        importBackupJson,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useAppStore(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppStore must be used inside AppStoreProvider');
  return ctx;
}
