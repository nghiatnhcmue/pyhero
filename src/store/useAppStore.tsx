import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  apiClient,
  type AssignmentInfo,
  type ClassroomInfo,
  type LeaderboardEntry,
} from '../lib/apiClient.ts';
import { applyPassiveHeartRegen, HEART_REGEN_MS, MAX_HEARTS } from '../lib/engine/grader.ts';
import { isMastered, toDateStr } from '../lib/engine/progress.ts';
import {
  applyNodeCompletion,
  applyXpAward,
  clearLearningProgress,
  creditCorrectReview,
  currentStreak,
  pickLearningProgress,
  progressAfterSignIn,
  type LearningProgress,
  type ServerProgress,
} from '../lib/engine/learningState.ts';

export type { CompletedNodeRecord, MistakeRecord } from '../lib/engine/learningState.ts';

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
    email?: string | null;
    isAdmin?: boolean;
  };
}

export interface PyHeroPersistedState extends LearningProgress {
  version: 1;
  theme: 'light' | 'dark';
  soundEnabled: boolean;
  dailyGoalXp: number;
  /** Tiến độ của các tài khoản đã đăng xuất trên máy này, để không lẫn giữa các bạn dùng chung máy */
  archivedProgress: Record<string, LearningProgress>;
  studentSession: StudentSessionState | null;
  teacherSession: TeacherSessionState | null;
}

const STORAGE_KEY = 'pyhero_state_v1';

function todayStr(): string {
  return toDateStr(new Date());
}

const DEFAULT_STATE: PyHeroPersistedState = {
  ...clearLearningProgress(),
  version: 1,
  theme: 'light',
  soundEnabled: true,
  dailyGoalXp: 50,
  archivedProgress: {},
  studentSession: null,
  teacherSession: null,
};

function loadInitialState(): PyHeroPersistedState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const {
      selectedMascot: _m,
      selectedZodiac: _z,
      ...parsed
    } = JSON.parse(raw) as Partial<PyHeroPersistedState> & {
      selectedMascot?: string;
      selectedZodiac?: string;
    };
    const today = todayStr();
    const sameDay = parsed.lastActiveDate === today;
    const regen = applyPassiveHeartRegen(
      typeof parsed.hearts === 'number' ? parsed.hearts : MAX_HEARTS,
      parsed.nextHeartAt ?? null,
    );
    return {
      ...DEFAULT_STATE,
      ...parsed,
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
  /** Streak còn hiệu lực tính đến hôm nay (0 nếu đã bỏ học một ngày) */
  streakToday: number;
  toggleTheme: () => void;
  toggleSound: () => void;
  loseHeart: () => void;
  gainHeart: (amount?: number) => void;
  recordMistake: (info: { exerciseId: string; unitId: string; nodeId: string; conceptTag: string }) => void;
  markMistakePracticedCorrect: (exerciseId: string) => void;
  completeLessonNode: (info: { nodeId: string; runXp: number; accuracyPct: number; isBoss: boolean }) => void;
  /** Cộng XP cho các phiên luyện tập không gắn với một chặng trên bản đồ */
  awardXp: (amount: number) => void;
  unlockUnitJump: (unitId: string) => void;
  setStudentSession: (session: StudentSessionState, serverProgress?: ServerProgress | null) => void;
  /** Lưu tiến độ lên lớp, cất riêng theo tài khoản rồi trả máy về trạng thái trống */
  signOutStudent: () => Promise<void>;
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

  const syncWithSession = useCallback(async (snapshot: PyHeroPersistedState): Promise<boolean> => {
    const sess = snapshot.studentSession;
    if (!sess) return false;
    const mistakeStats: Record<string, number> = {};
    for (const m of Object.values(snapshot.mistakes)) {
      mistakeStats[m.exerciseId] = m.wrongCount;
    }
    try {
      const res = await apiClient.studentSync(sess.token, {
        xp: snapshot.xp,
        streak: currentStreak(snapshot, todayStr()),
        hearts: snapshot.hearts,
        avatar: 'bibi',
        completedNodes: snapshot.completedNodes,
        mistakeStats,
      });
      setState((prev) => {
        // Phản hồi về muộn, sau khi đã đăng xuất hoặc đổi tài khoản: bỏ qua
        if (prev.studentSession?.student.id !== sess.student.id) return prev;
        return {
          ...prev,
          xp: Math.max(prev.xp, Number(res.progress.xp || 0)),
          completedNodes: {
            ...(res.progress.completedNodes as LearningProgress['completedNodes']),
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
      return true;
    } catch {
      // Ngoại tuyến: giữ nguyên dữ liệu cục bộ, đồng bộ lại sau
      return false;
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'light' ? 'dark' : 'light' }));
  }, []);

  const toggleSound = useCallback(() => {
    setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const loseHeart = useCallback(() => {
    setState((prev) => {
      const next = Math.max(0, prev.hearts - 1);
      return { ...prev, hearts: next, nextHeartAt: prev.nextHeartAt ?? Date.now() + HEART_REGEN_MS };
    });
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
              lastCorrectDate: null,
              lastWrongAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [],
  );

  const markMistakePracticedCorrect = useCallback((exerciseId: string) => {
    setState((prev) => creditCorrectReview(prev, exerciseId, todayStr()));
  }, []);

  const completeLessonNode = useCallback(
    (info: { nodeId: string; runXp: number; accuracyPct: number; isBoss: boolean }) => {
      setState((prev) => {
        const nextState = applyNodeCompletion(prev, info, new Date());
        if (nextState.studentSession) void syncWithSession(nextState);
        return nextState;
      });
    },
    [syncWithSession],
  );

  const awardXp = useCallback(
    (amount: number) => {
      if (amount <= 0) return;
      setState((prev) => {
        const nextState = applyXpAward(prev, amount, new Date());
        if (nextState.studentSession) void syncWithSession(nextState);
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

  const setStudentSession = useCallback((session: StudentSessionState, serverProgress?: ServerProgress | null) => {
    setState((prev) => {
      // Làm mới thông tin lớp của tài khoản đang dùng: không đụng tới tiến độ
      if (prev.studentSession?.student.id === session.student.id) {
        return { ...prev, studentSession: session };
      }
      const { [session.student.id]: archived, ...otherArchives } = prev.archivedProgress;
      return {
        ...prev,
        ...progressAfterSignIn(pickLearningProgress(prev), archived, serverProgress ?? null),
        archivedProgress: otherArchives,
        studentSession: session,
      };
    });
  }, []);

  const signOutStudent = useCallback(async () => {
    const session = state.studentSession;
    if (!session) return;
    await syncWithSession(state);
    await apiClient.logout(session.token).catch(() => {});
    setState((prev) => ({
      ...prev,
      ...clearLearningProgress(),
      archivedProgress: { ...prev.archivedProgress, [session.student.id]: pickLearningProgress(prev) },
      studentSession: null,
    }));
  }, [state, syncWithSession]);

  const setTeacherSession = useCallback((session: TeacherSessionState | null) => {
    setState((prev) => ({ ...prev, teacherSession: session }));
  }, []);

  const syncClassroomNow = useCallback(async () => {
    await syncWithSession(state);
  }, [state, syncWithSession]);

  const exportBackupJson = useCallback(() => {
    const clean = { ...state, archivedProgress: {}, studentSession: null, teacherSession: null };
    return JSON.stringify(clean, null, 2);
  }, [state]);

  const importBackupJson = useCallback((jsonText: string): boolean => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<PyHeroPersistedState>;
      if (parsed.version !== 1 || typeof parsed.xp !== 'number') return false;
      setState((prev) => ({
        ...prev,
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

  const unresolvedMistakeCount = Object.values(state.mistakes).filter((m) => !isMastered(m)).length;
  const streakToday = currentStreak(state, todayStr());

  return (
    <AppContext.Provider
      value={{
        state,
        allUnlockedUnitIds,
        unresolvedMistakeCount,
        streakToday,
        toggleTheme,
        toggleSound,
        loseHeart,
        gainHeart,
        recordMistake,
        markMistakePracticedCorrect,
        completeLessonNode,
        awardXp,
        unlockUnitJump,
        setStudentSession,
        signOutStudent,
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
