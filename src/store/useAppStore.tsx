import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { getExerciseById } from '../data/curriculum/index.ts';
import {
  ApiHttpError,
  apiClient,
  type StudentSessionPayload,
} from '../lib/apiClient.ts';
import {
  dropSession,
  loadDevicePrefs,
  saveLastClassCode,
  saveLook,
  saveSession,
  type DeviceLook,
  type DevicePrefs,
} from '../lib/deviceStorage.ts';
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
  progressAfterSignIn,
  unsyncedItemResults,
  type ItemAttempt,
  type LearningProgress,
  type ServerProgress,
} from '../lib/engine/learningState.ts';

export type { CompletedNodeRecord, MistakeRecord } from '../lib/engine/learningState.ts';

export type StudentSessionState = StudentSessionPayload;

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

const CLOUD_SYNC_DELAY_MS = 1200;
/** Học xong một chặng thì gửi gần như ngay, chỉ chờ React ghi xong trạng thái mới */
const CLOUD_SYNC_SOON_MS = 150;
/** Gửi không được (mất mạng, máy chủ bận) thì tự thử lại sau chừng này */
const CLOUD_SYNC_RETRY_MS = 20_000;

/** expired: phiên đăng nhập không còn hiệu lực, phải đăng nhập lại mới lưu tiếp được */
export type CloudSyncStatus = 'idle' | 'syncing' | 'synced' | 'error' | 'expired';

const isAuthError = (err: unknown): boolean => err instanceof ApiHttpError && (err.status === 401 || err.status === 403);

function todayStr(): string {
  return toDateStr(new Date());
}

function createInitialState(prefs: DeviceLook): PyHeroPersistedState {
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
  /** Có phiên đăng nhập đã lưu nhưng chưa hỏi được máy chủ (mất mạng, máy chủ bận) */
  bootError: string | null;
  retryBoot: () => void;
  /** Bỏ phiên đã lưu trên máy để đăng nhập lại từ đầu */
  forgetSavedSession: () => void;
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
  const initialPrefs = useRef<DevicePrefs | null>(null);
  if (!initialPrefs.current) {
    initialPrefs.current = loadDevicePrefs();
  }

  const [state, setState] = useState<PyHeroPersistedState>(() => createInitialState(initialPrefs.current!));
  const [authLoading, setAuthLoading] = useState<boolean>(() => Boolean(initialPrefs.current?.token));
  const [bootError, setBootError] = useState<string | null>(null);
  const [bootAttempt, setBootAttempt] = useState(0);
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>('idle');

  const latestState = useRef(state);
  latestState.current = state;
  /** Phiên lấy từ máy, chưa hỏi được máy chủ còn dùng được không. Giữ lại cho tới khi có câu trả lời. */
  const pendingToken = useRef<string | null>(initialPrefs.current.token);
  const syncTimer = useRef<number | null>(null);
  const syncSoon = useRef(false);
  const pulledItemsFor = useRef<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
    saveLook({ theme: state.theme, soundEnabled: state.soundEnabled });
  }, [state.theme, state.soundEnabled]);

  // Nhớ lớp của người vừa học trên máy này để lần sau màn đăng nhập điền sẵn mã lớp
  const classCode = state.studentSession?.classroom.code;
  useEffect(() => {
    if (classCode) saveLastClassCode(classCode);
  }, [classCode]);

  const forgetSavedSession = useCallback(() => {
    dropSession(pendingToken.current);
    pendingToken.current = null;
    setBootError(null);
  }, []);

  const retryBoot = useCallback(() => setBootAttempt((n) => n + 1), []);

  // Khôi phục phiên đăng nhập từ đám mây khi mở web
  useEffect(() => {
    const bootToken = pendingToken.current;
    if (!bootToken) {
      setAuthLoading(false);
      return;
    }
    let cancelled = false;
    setAuthLoading(true);
    setBootError(null);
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
            pendingToken.current = null;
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
            // Chưa lấy được bài giao và bảng xếp hạng thì lấy lại ở lần đồng bộ kế tiếp
            if (!clsRes) scheduleCloudSync();
            return;
          }
        } else if ((me.role === 'teacher' || me.role === 'admin') && me.teacher) {
          pendingToken.current = null;
          setState((prev) => ({
            ...prev,
            studentSession: null,
            teacherSession: { token: bootToken, teacher: me.teacher! },
          }));
          return;
        }
        forgetSavedSession();
      } catch (err) {
        if (cancelled) return;
        if (isAuthError(err)) forgetSavedSession();
        // Mất mạng hay máy chủ bận không có nghĩa là phiên hết hạn: giữ phiên và cho thử lại
        else setBootError(err instanceof Error ? err.message : 'Không kết nối được máy chủ.');
      } finally {
        if (!cancelled) setAuthLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bootAttempt]);

  useEffect(() => {
    if (!bootError) return;
    window.addEventListener('online', retryBoot);
    return () => window.removeEventListener('online', retryBoot);
  }, [bootError, retryBoot]);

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

  const sessionExpired = useRef(false);
  /** Đếm số lần đổi tiến độ và lần đổi cuối cùng đã gửi được, để biết còn gì chưa lưu */
  const changeCount = useRef(0);
  const savedCount = useRef(0);
  /** Phần vừa học của người bị hết phiên, giữ khi trang còn mở để đăng nhập lại đúng tài khoản thì lưu tiếp được */
  const unsavedProgress = useRef<{ studentId: string; progress: LearningProgress } | null>(null);
  const syncWithSession = useCallback(async (snapshot: PyHeroPersistedState): Promise<boolean> => {
    const sess = snapshot.studentSession;
    if (!sess) return false;
    const sending = changeCount.current;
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
      sessionExpired.current = false;
      savedCount.current = Math.max(savedCount.current, sending);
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
    } catch (err) {
      // Đã đăng xuất hoặc đổi tài khoản trong lúc chờ thì lỗi này không còn liên quan
      if (latestState.current.studentSession?.token !== sess.token) return false;
      sessionExpired.current = isAuthError(err);
      setSyncStatus(sessionExpired.current ? 'expired' : 'error');
      return false;
    }
  }, []);

  const scheduleCloudSync = useCallback(
    (soon = false) => {
      if (syncTimer.current !== null) {
        // Đã hẹn gửi ngay thì các thay đổi nhỏ đi kèm không được đẩy lùi giờ gửi
        if (syncSoon.current && !soon) return;
        window.clearTimeout(syncTimer.current);
      }
      syncSoon.current = soon;
      const run = async () => {
        syncTimer.current = null;
        syncSoon.current = false;
        const snapshot = latestState.current;
        if (!snapshot.studentSession) return;
        const sent = await syncWithSession(snapshot);
        if (syncTimer.current !== null || !latestState.current.studentSession) return;
        if (sent) {
          if (unsyncedItemResults(latestState.current).length > 0) scheduleCloudSync();
        } else if (!sessionExpired.current) {
          syncTimer.current = window.setTimeout(run, CLOUD_SYNC_RETRY_MS);
        }
      };
      syncTimer.current = window.setTimeout(run, soon ? CLOUD_SYNC_SOON_MS : CLOUD_SYNC_DELAY_MS);
    },
    [syncWithSession],
  );

  /** Đổi trạng thái người học rồi hẹn gửi lên đám mây. Hàm cập nhật phải thuần, vì React có thể gọi nó hai lần. */
  const update = useCallback(
    (fn: (prev: PyHeroPersistedState) => PyHeroPersistedState, soon = false) => {
      setState(fn);
      if (!latestState.current.studentSession) return;
      changeCount.current += 1;
      scheduleCloudSync(soon);
    },
    [scheduleCloudSync],
  );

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
      syncTimer.current = null;
      syncSoon.current = false;
    };
  }, [scheduleCloudSync, syncWithSession, studentId]);

  const toggleTheme = useCallback(
    () => update((prev) => ({ ...prev, theme: prev.theme === 'light' ? 'dark' : 'light' })),
    [update],
  );

  const toggleSound = useCallback(() => update((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled })), [update]);

  const loseHeart = useCallback(() => {
    const nextHeartAt = Date.now() + HEART_REGEN_MS;
    update((prev) => ({
      ...prev,
      hearts: Math.max(0, prev.hearts - 1),
      nextHeartAt: prev.nextHeartAt ?? nextHeartAt,
    }));
  }, [update]);

  const gainHeart = useCallback(
    (amount = 1) => {
      const nextHeartAt = Date.now() + HEART_REGEN_MS;
      update((prev) => {
        const hearts = Math.min(MAX_HEARTS, prev.hearts + amount);
        return { ...prev, hearts, nextHeartAt: hearts >= MAX_HEARTS ? null : (prev.nextHeartAt ?? nextHeartAt) };
      });
    },
    [update],
  );

  const recordMistake = useCallback(
    (info: { exerciseId: string; unitId: string; nodeId: string; conceptTag: string }) => {
      const lastWrongAt = new Date().toISOString();
      update((prev) => ({
        ...prev,
        mistakes: {
          ...prev.mistakes,
          [info.exerciseId]: {
            ...info,
            wrongCount: (prev.mistakes[info.exerciseId]?.wrongCount || 0) + 1,
            consecutiveCorrect: 0,
            lastCorrectDate: null,
            lastWrongAt,
          },
        },
      }));
    },
    [update],
  );

  const markMistakePracticedCorrect = useCallback(
    (exerciseId: string) => {
      // Câu chưa từng sai thì không có gì để ghi, cũng không cần gửi lên
      if (!latestState.current.mistakes[exerciseId]) return;
      update((prev) => creditCorrectReview(prev, exerciseId, todayStr()));
    },
    [update],
  );

  const completeLessonNode = useCallback(
    (info: { nodeId: string; runXp: number; accuracyPct: number; isBoss: boolean }) => {
      const now = new Date();
      update((prev) => applyNodeCompletion(prev, info, now), true);
    },
    [update],
  );

  const recordItemAttempt = useCallback(
    (attempt: ItemAttempt) => {
      const now = new Date();
      update((prev) => applyItemAttempt(prev, attempt, now));
    },
    [update],
  );

  const awardXp = useCallback(
    (amount: number) => {
      if (amount <= 0) return;
      const now = new Date();
      update((prev) => applyXpAward(prev, amount, now), true);
    },
    [update],
  );

  const unlockUnitJump = useCallback(
    (unitId: string) =>
      update((prev) => ({ ...prev, unlockedUnitJumpIds: [...new Set([...prev.unlockedUnitJumpIds, unitId])] })),
    [update],
  );

  const setStudentSession = useCallback(
    (session: StudentSessionState, serverProgress?: ServerProgress | null) => {
      const current = latestState.current;
      saveSession(session.token);
      if (current.studentSession?.student.id === session.student.id && !serverProgress) {
        setState((prev) => ({ ...prev, studentSession: session }));
        return;
      }
      pulledItemsFor.current = session.student.id;
      pendingToken.current = null;
      sessionExpired.current = false;
      savedCount.current = changeCount.current;
      const unsaved = unsavedProgress.current?.studentId === session.student.id ? unsavedProgress.current.progress : null;
      unsavedProgress.current = null;
      const hydrated = unsaved
        ? progressAfterSignIn(unsaved, undefined, serverProgress ?? null)
        : hydrateCloudProgress(serverProgress ?? null, resolveExerciseMeta, todayStr());
      const theme = serverProgress?.clientState?.theme ?? current.theme;
      const soundEnabled = serverProgress?.clientState?.soundEnabled ?? current.soundEnabled;
      setBootError(null);
      setSyncStatus('synced');
      setState((prev) => ({ ...prev, ...hydrated, theme, soundEnabled, teacherSession: null, studentSession: session }));
      if (unsaved) {
        changeCount.current += 1;
        scheduleCloudSync(true);
      }
    },
    [scheduleCloudSync],
  );

  const signOutStudent = useCallback(async () => {
    const snapshot = latestState.current;
    const session = snapshot.studentSession;
    if (!session) return;
    if (syncTimer.current !== null) {
      window.clearTimeout(syncTimer.current);
      syncTimer.current = null;
    }
    const saved = await syncWithSession(snapshot);
    const unsaved = !saved && changeCount.current > savedCount.current;
    // Tiến độ chỉ nằm trên đám mây, nên đăng xuất khi chưa gửi được là mất phần vừa học: phải hỏi trước
    if (
      unsaved &&
      !window.confirm(
        sessionExpired.current
          ? 'Phiên đăng nhập đã hết hạn nên phần vừa học chưa được lưu. Hãy đăng nhập lại ngay bằng đúng tài khoản này, đừng tải lại trang, thì phần đó sẽ được lưu. Tiếp tục?'
          : 'Chưa lưu được tiến độ mới nhất lên đám mây (mạng yếu hoặc máy chủ bận). Đăng xuất bây giờ sẽ mất phần chưa lưu. Vẫn đăng xuất?',
      )
    ) {
      if (!sessionExpired.current) scheduleCloudSync();
      return;
    }
    unsavedProgress.current =
      unsaved && sessionExpired.current ? { studentId: session.student.id, progress: latestState.current } : null;
    await apiClient.logout(session.token).catch(() => {});
    pulledItemsFor.current = null;
    pendingToken.current = null;
    sessionExpired.current = false;
    dropSession(session.token);
    setSyncStatus('idle');
    setState((prev) => ({
      ...prev,
      ...clearLearningProgress(),
      studentSession: null,
    }));
  }, [scheduleCloudSync, syncWithSession]);

  const setTeacherSession = useCallback((session: TeacherSessionState | null) => {
    if (session) saveSession(session.token);
    else dropSession(latestState.current.teacherSession?.token ?? null);
    pendingToken.current = null;
    setBootError(null);
    setState((prev) =>
      session
        ? { ...prev, ...clearLearningProgress(), studentSession: null, teacherSession: session }
        : { ...prev, teacherSession: null },
    );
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
        bootError,
        retryBoot,
        forgetSavedSession,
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
