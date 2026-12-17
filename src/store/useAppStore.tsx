import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { getExerciseById } from '../data/curriculum/index.ts';
import {
  ApiHttpError,
  apiClient,
  type AssignmentInfo,
  type ClassroomInfo,
  type LeaderboardEntry,
} from '../lib/apiClient.ts';
import { applyPassiveHeartRegen, HEART_REGEN_MS, MAX_HEARTS } from '../lib/engine/grader.ts';
import { isMastered, toDateStr } from '../lib/engine/progress.ts';
import {
  applyItemAttempt,
  applyNodeCompletion,
  applyXpAward,
  buildCloudClientState,
  clearLearningProgress,
  creditCorrectReview,
  currentStreak,
  fromServerItems,
  hydrateCloudProgress,
  markItemsSynced,
  mergeItemResults,
  unsyncedItemResults,
  type ItemAttempt,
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
  studentSession: StudentSessionState | null;
  teacherSession: TeacherSessionState | null;
}

const AUTH_STORAGE_KEY = 'pyhero_auth_v2';
const LEGACY_STORAGE_KEY = 'pyhero_state_v1';
const CLOUD_SYNC_DELAY_MS = 1200;

export type CloudSyncStatus = 'idle' | 'syncing' | 'synced' | 'error';

interface StoredAuthPrefs {
  token: string | null;
  theme: 'light' | 'dark';
  soundEnabled: boolean;
}

function todayStr(): string {
  return toDateStr(new Date());
}

function loadStoredAuthPrefs(): StoredAuthPrefs {
  if (typeof window === 'undefined') {
    return { token: null, theme: 'light', soundEnabled: true };
  }
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredAuthPrefs>;
      return {
        token: typeof parsed.token === 'string' && parsed.token ? parsed.token : null,
        theme: parsed.theme === 'dark' ? 'dark' : 'light',
        soundEnabled: parsed.soundEnabled !== false,
      };
    }
    const legacyRaw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw) as {
        theme?: string;
        soundEnabled?: boolean;
        studentSession?: { token?: string } | null;
        teacherSession?: { token?: string } | null;
      };
      const migrated: StoredAuthPrefs = {
        token: legacy.studentSession?.token || legacy.teacherSession?.token || null,
        theme: legacy.theme === 'dark' ? 'dark' : 'light',
        soundEnabled: legacy.soundEnabled !== false,
      };
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(migrated));
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
      return migrated;
    }
  } catch {
    // ignore storage errors
  }
  return { token: null, theme: 'light', soundEnabled: true };
}

function persistAuthPrefs(prefs: StoredAuthPrefs): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage errors
  }
}

function createInitialState(prefs: StoredAuthPrefs): PyHeroPersistedState {
  return {
    ...clearLearningProgress(),
    version: 1,
    theme: prefs.theme,
    soundEnabled: prefs.soundEnabled,
    dailyGoalXp: 50,
    studentSession: null,
    teacherSession: null,
  };
}

function resolveExerciseMeta(exerciseId: string) {
  const found = getExerciseById(exerciseId);
  if (!found) return undefined;
  return {
    unitId: found.unit.id,
    nodeId: found.node.id,
    conceptTag: found.exercise.conceptTag,
  };
}

interface AppContextValue {
  state: PyHeroPersistedState;
  authLoading: boolean;
  isAuthenticated: boolean;
  syncStatus: CloudSyncStatus;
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
  /** Ghi kết quả một bài trong Kho hoặc một câu trong chặng học */
  recordItemAttempt: (attempt: ItemAttempt) => void;
  /** Cộng XP cho các phiên luyện tập không gắn với một chặng trên bản đồ */
  awardXp: (amount: number) => void;
  unlockUnitJump: (unitId: string) => void;
  setStudentSession: (session: StudentSessionState, serverProgress?: ServerProgress | null) => void;
  signOutStudent: () => Promise<void>;
  setTeacherSession: (session: TeacherSessionState | null) => void;
  signOutTeacher: () => Promise<void>;
  syncClassroomNow: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialPrefs = useRef<StoredAuthPrefs | null>(null);
  if (!initialPrefs.current) {
    initialPrefs.current = loadStoredAuthPrefs();
  }

  const [state, setState] = useState<PyHeroPersistedState>(() => createInitialState(initialPrefs.current!));
  const [authLoading, setAuthLoading] = useState<boolean>(() => Boolean(initialPrefs.current?.token));
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>('idle');

  const latestState = useRef(state);
  latestState.current = state;
  const syncTimer = useRef<number | null>(null);
  const pulledItemsFor = useRef<string | null>(null);

  // Đồng bộ class dark và lưu token/giao diện gọn nhẹ
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const token = state.studentSession?.token || state.teacherSession?.token || null;
    if (!authLoading) {
      persistAuthPrefs({ token, theme: state.theme, soundEnabled: state.soundEnabled });
    }
  }, [state.theme, state.soundEnabled, state.studentSession?.token, state.teacherSession?.token, authLoading]);

  // Khôi phục phiên đăng nhập từ đám mây khi mở web
  useEffect(() => {
    const bootToken = initialPrefs.current?.token;
    if (!bootToken) {
      setAuthLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const me = await apiClient.authMe(bootToken);
        if (cancelled) return;
        if (me.role === 'student' && me.student) {
          const clsRes = me.classroom
            ? await apiClient.studentClassroom(bootToken).catch(() => null)
            : null;
          if (cancelled) return;
          const classroom = clsRes?.classroom ?? me.classroom;
          if (classroom) {
            const hydrated = hydrateCloudProgress(me.progress ?? null, resolveExerciseMeta, todayStr());
            pulledItemsFor.current = me.student.id;
            const cs = me.progress?.clientState;
            setState((prev) => ({
              ...prev,
              ...hydrated,
              theme: cs?.theme ?? prev.theme,
              soundEnabled: cs?.soundEnabled ?? prev.soundEnabled,
              teacherSession: null,
              studentSession: {
                token: bootToken,
                student: me.student!,
                classroom,
                assignments: clsRes?.assignments ?? [],
                leaderboard: clsRes?.leaderboard ?? [],
              },
            }));
            setSyncStatus('synced');
            return;
          }
        } else if ((me.role === 'teacher' || me.role === 'admin') && me.teacher) {
          setState((prev) => ({
            ...prev,
            studentSession: null,
            teacherSession: { token: bootToken, teacher: me.teacher! },
          }));
          return;
        }
        persistAuthPrefs({
          token: null,
          theme: latestState.current.theme,
          soundEnabled: latestState.current.soundEnabled,
        });
      } catch (err) {
        if (err instanceof ApiHttpError && (err.status === 401 || err.status === 403)) {
          persistAuthPrefs({
            token: null,
            theme: latestState.current.theme,
            soundEnabled: latestState.current.soundEnabled,
          });
        }
      } finally {
        if (!cancelled) setAuthLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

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
    setSyncStatus('syncing');
    const mistakeStats: Record<string, number> = {};
    for (const m of Object.values(snapshot.mistakes)) {
      mistakeStats[m.exerciseId] = m.wrongCount;
    }
    const itemResults = unsyncedItemResults(snapshot);
    try {
      const res = await apiClient.studentSync(sess.token, {
        xp: snapshot.xp,
        streak: currentStreak(snapshot, todayStr()),
        hearts: snapshot.hearts,
        avatar: 'bibi',
        completedNodes: snapshot.completedNodes,
        mistakeStats,
        clientState: buildCloudClientState(snapshot),
        itemResults,
        pullItemResults: pulledItemsFor.current !== sess.student.id,
      });
      pulledItemsFor.current = sess.student.id;
      setState((prev) => {
        if (prev.studentSession?.student.id !== sess.student.id) return prev;
        return {
          ...prev,
          xp: Math.max(prev.xp, Number(res.progress.xp || 0)),
          completedNodes: {
            ...(res.progress.completedNodes as LearningProgress['completedNodes']),
            ...prev.completedNodes,
          },
          itemResults: mergeItemResults(
            markItemsSynced(prev.itemResults, itemResults),
            fromServerItems(res.progress.itemResults),
          ),
          studentSession: {
            ...prev.studentSession,
            classroom: res.classroom,
            assignments: res.assignments,
            leaderboard: res.leaderboard,
          },
        };
      });
      setSyncStatus('synced');
      return true;
    } catch {
      setSyncStatus('error');
      return false;
    }
  }, []);

  const scheduleCloudSync = useCallback(() => {
    if (syncTimer.current !== null) window.clearTimeout(syncTimer.current);
    syncTimer.current = window.setTimeout(async () => {
      syncTimer.current = null;
      const snapshot = latestState.current;
      if (!snapshot.studentSession) return;
      const sent = await syncWithSession(snapshot);
      if (sent && unsyncedItemResults(latestState.current).length > 0) {
        scheduleCloudSync();
      }
    }, CLOUD_SYNC_DELAY_MS);
  }, [syncWithSession]);

  // Đồng bộ khi vừa có mạng lại hoặc khi sắp rời tab
  const studentId = state.studentSession?.student.id;
  useEffect(() => {
    if (!studentId) return;
    const onOnline = () => scheduleCloudSync();
    const onVisibility = () => {
      if (document.visibilityState === 'hidden' && latestState.current.studentSession) {
        void syncWithSession(latestState.current);
      }
    };
    window.addEventListener('online', onOnline);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('online', onOnline);
      document.removeEventListener('visibilitychange', onVisibility);
      if (syncTimer.current !== null) window.clearTimeout(syncTimer.current);
    };
  }, [scheduleCloudSync, syncWithSession, studentId]);

  const toggleTheme = useCallback(() => {
    setState((prev) => {
      const next = { ...prev, theme: (prev.theme === 'light' ? 'dark' : 'light') as 'light' | 'dark' };
      if (next.studentSession) scheduleCloudSync();
      return next;
    });
  }, [scheduleCloudSync]);

  const toggleSound = useCallback(() => {
    setState((prev) => {
      const next = { ...prev, soundEnabled: !prev.soundEnabled };
      if (next.studentSession) scheduleCloudSync();
      return next;
    });
  }, [scheduleCloudSync]);

  const loseHeart = useCallback(() => {
    setState((prev) => {
      const nextHearts = Math.max(0, prev.hearts - 1);
      const next = {
        ...prev,
        hearts: nextHearts,
        nextHeartAt: prev.nextHeartAt ?? Date.now() + HEART_REGEN_MS,
      };
      if (next.studentSession) scheduleCloudSync();
      return next;
    });
  }, [scheduleCloudSync]);

  const gainHeart = useCallback(
    (amount = 1) => {
      setState((prev) => {
        const nextHearts = Math.min(MAX_HEARTS, prev.hearts + amount);
        const next = {
          ...prev,
          hearts: nextHearts,
          nextHeartAt: nextHearts >= MAX_HEARTS ? null : prev.nextHeartAt ?? Date.now() + HEART_REGEN_MS,
        };
        if (next.studentSession) scheduleCloudSync();
        return next;
      });
    },
    [scheduleCloudSync],
  );

  const recordMistake = useCallback(
    (info: { exerciseId: string; unitId: string; nodeId: string; conceptTag: string }) => {
      setState((prev) => {
        const existing = prev.mistakes[info.exerciseId];
        const next = {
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
        if (next.studentSession) scheduleCloudSync();
        return next;
      });
    },
    [scheduleCloudSync],
  );

  const markMistakePracticedCorrect = useCallback(
    (exerciseId: string) => {
      setState((prev) => {
        const next = creditCorrectReview(prev, exerciseId, todayStr());
        if (next !== prev && next.studentSession) scheduleCloudSync();
        return next;
      });
    },
    [scheduleCloudSync],
  );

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

  const recordItemAttempt = useCallback(
    (attempt: ItemAttempt) => {
      setState((prev) => applyItemAttempt(prev, attempt, new Date()));
      if (latestState.current.studentSession) scheduleCloudSync();
    },
    [scheduleCloudSync],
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

  const unlockUnitJump = useCallback(
    (unitId: string) => {
      setState((prev) => {
        const next = {
          ...prev,
          unlockedUnitJumpIds: [...new Set([...prev.unlockedUnitJumpIds, unitId])],
        };
        if (next.studentSession) scheduleCloudSync();
        return next;
      });
    },
    [scheduleCloudSync],
  );

  const setStudentSession = useCallback(
    (session: StudentSessionState, serverProgress?: ServerProgress | null) => {
      setState((prev) => {
        if (prev.studentSession?.student.id === session.student.id && !serverProgress) {
          return { ...prev, studentSession: session };
        }
        pulledItemsFor.current = session.student.id;
        const hydrated = hydrateCloudProgress(serverProgress ?? null, resolveExerciseMeta, todayStr());
        const cs = serverProgress?.clientState;
        persistAuthPrefs({
          token: session.token,
          theme: cs?.theme ?? prev.theme,
          soundEnabled: cs?.soundEnabled ?? prev.soundEnabled,
        });
        setSyncStatus('synced');
        return {
          ...prev,
          ...hydrated,
          theme: cs?.theme ?? prev.theme,
          soundEnabled: cs?.soundEnabled ?? prev.soundEnabled,
          teacherSession: null,
          studentSession: session,
        };
      });
    },
    [],
  );

  const signOutStudent = useCallback(async () => {
    const snapshot = latestState.current;
    const session = snapshot.studentSession;
    if (!session) return;
    if (syncTimer.current !== null) {
      window.clearTimeout(syncTimer.current);
      syncTimer.current = null;
    }
    await syncWithSession(snapshot);
    await apiClient.logout(session.token).catch(() => {});
    pulledItemsFor.current = null;
    persistAuthPrefs({ token: null, theme: snapshot.theme, soundEnabled: snapshot.soundEnabled });
    setSyncStatus('idle');
    setState((prev) => ({
      ...prev,
      ...clearLearningProgress(),
      studentSession: null,
    }));
  }, [syncWithSession]);

  const setTeacherSession = useCallback((session: TeacherSessionState | null) => {
    setState((prev) => {
      persistAuthPrefs({
        token: session?.token ?? null,
        theme: prev.theme,
        soundEnabled: prev.soundEnabled,
      });
      if (!session) {
        return { ...prev, teacherSession: null };
      }
      return {
        ...prev,
        ...clearLearningProgress(),
        studentSession: null,
        teacherSession: session,
      };
    });
  }, []);

  const signOutTeacher = useCallback(async () => {
    const session = latestState.current.teacherSession;
    if (session) {
      await apiClient.logout(session.token).catch(() => {});
    }
    setTeacherSession(null);
  }, [setTeacherSession]);

  const syncClassroomNow = useCallback(async () => {
    await syncWithSession(latestState.current);
  }, [syncWithSession]);

  const allUnlockedUnitIds = [
    ...new Set([...state.unlockedUnitJumpIds, ...(state.studentSession?.classroom.unlockedUnits || [])]),
  ];

  const unresolvedMistakeCount = Object.values(state.mistakes).filter((m) => !isMastered(m)).length;
  const streakToday = currentStreak(state, todayStr());
  const isAuthenticated = Boolean(state.studentSession || state.teacherSession);

  return (
    <AppContext.Provider
      value={{
        state,
        authLoading,
        isAuthenticated,
        syncStatus,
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
        recordItemAttempt,
        awardXp,
        unlockUnitJump,
        setStudentSession,
        signOutStudent,
        setTeacherSession,
        signOutTeacher,
        syncClassroomNow,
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
