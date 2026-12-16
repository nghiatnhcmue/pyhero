export interface ApiResult<T = Record<string, unknown>> {
  success: boolean;
  error?: string;
  [key: string]: unknown;
  data?: T;
}

export class ApiHttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function apiFetch<T = Record<string, unknown>>(
  url: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T & { success: boolean; error?: string }> {
  const headers = new Headers(options.headers || {});
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  const res = await fetch(url, { ...options, headers });
  const data = (await res.json().catch(() => ({ success: false, error: 'Lỗi đọc phản hồi máy chủ.' }))) as T & {
    success: boolean;
    error?: string;
  };
  if (!res.ok || !data.success) {
    throw new ApiHttpError(res.status, data.error || `Lỗi máy chủ (${res.status})`);
  }
  return data;
}

export interface ClassroomInfo {
  id: string;
  code: string;
  name: string;
  allowSelfJoin: boolean;
  unlockedUnits: string[];
  createdAt: string;
}

export interface AssignmentInfo {
  id: string;
  classroomId: string;
  title: string;
  unitIds: string[];
  requireBoss: boolean;
  targetXp: number;
  dueAt: string | null;
  createdAt: string;
}

export interface LeaderboardEntry {
  id: string;
  displayName: string;
  avatar: string;
  xp: number;
  streak: number;
  completedCount: number;
  isMe: boolean;
}

export interface StudentSessionPayload {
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

export const apiClient = {
  health: () => apiFetch<{ hasD1: boolean }>('/api/health'),
  logout: (token: string) => apiFetch('/api/auth/logout', { method: 'POST' }, token),

  // Student
  studentJoin: (payload: {
    classCode: string;
    displayName: string;
    username: string;
    pin: string;
    avatar: string;
    initialProgress: unknown;
  }) =>
    apiFetch<StudentSessionPayload>('/api/student/join', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  studentLogin: (payload: { classCode: string; username: string; pin: string }) =>
    apiFetch<
      StudentSessionPayload & {
        progress?: {
          xp: number;
          streak: number;
          hearts: number;
          completedNodes: Record<string, unknown>;
          mistakeStats: Record<string, number>;
        } | null;
      }
    >('/api/student/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  studentClassroom: (token: string) =>
    apiFetch<{ classroom: ClassroomInfo; assignments: AssignmentInfo[]; leaderboard: LeaderboardEntry[] }>(
      '/api/student/classroom',
      { method: 'GET' },
      token,
    ),

  studentSync: (
    token: string,
    payload: {
      xp: number;
      streak: number;
      hearts: number;
      avatar?: string;
      completedNodes: Record<string, unknown>;
      mistakeStats: Record<string, number>;
    },
  ) =>
    apiFetch<{
      classroom: ClassroomInfo;
      assignments: AssignmentInfo[];
      leaderboard: LeaderboardEntry[];
      progress: {
        xp: number;
        streak: number;
        hearts: number;
        completedNodes: Record<string, unknown>;
        mistakeStats: Record<string, number>;
      };
    }>('/api/student/sync', { method: 'POST', body: JSON.stringify(payload) }, token),

  studentSubmitBoss: (
    token: string,
    payload: { nodeId: string; code: string; passedTests: number; totalTests: number; passed: boolean },
  ) => apiFetch('/api/student/boss-submit', { method: 'POST', body: JSON.stringify(payload) }, token),

  // Teacher
  teacherRegister: (payload: { username: string; displayName: string; password: string; inviteCode?: string }) =>
    apiFetch<{ token: string; teacher: { id: string; username: string; displayName: string } }>(
      '/api/auth/teacher/register',
      { method: 'POST', body: JSON.stringify(payload) },
    ),

  teacherLogin: (payload: { username: string; password: string }) =>
    apiFetch<{ token: string; teacher: { id: string; username: string; displayName: string } }>(
      '/api/auth/teacher/login',
      { method: 'POST', body: JSON.stringify(payload) },
    ),

  teacherClasses: (token: string) =>
    apiFetch<{ classes: Array<ClassroomInfo & { studentCount: number; assignmentCount: number }> }>(
      '/api/teacher/classes',
      { method: 'GET' },
      token,
    ),

  teacherCreateClass: (
    token: string,
    payload: { name: string; customCode?: string; unlockedUnits?: string[]; allowSelfJoin?: boolean },
  ) => apiFetch<{ classroom: ClassroomInfo }>('/api/teacher/classes', { method: 'POST', body: JSON.stringify(payload) }, token),

  teacherUpdateClass: (
    token: string,
    classId: string,
    payload: { name?: string; allowSelfJoin?: boolean; unlockedUnits?: string[] },
  ) =>
    apiFetch<{ classroom: ClassroomInfo }>(
      `/api/teacher/classes/${encodeURIComponent(classId)}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token,
    ),

  teacherAddStudent: (
    token: string,
    classId: string,
    payload: { displayName: string; username: string; pin: string; avatar?: string },
  ) =>
    apiFetch(
      `/api/teacher/classes/${encodeURIComponent(classId)}/students`,
      { method: 'POST', body: JSON.stringify(payload) },
      token,
    ),

  teacherResetStudentPin: (token: string, studentId: string, pin: string) =>
    apiFetch(
      `/api/teacher/students/${encodeURIComponent(studentId)}/reset-pin`,
      { method: 'POST', body: JSON.stringify({ pin }) },
      token,
    ),

  teacherDeleteStudent: (token: string, studentId: string) =>
    apiFetch(`/api/teacher/students/${encodeURIComponent(studentId)}`, { method: 'DELETE' }, token),

  teacherCreateAssignment: (
    token: string,
    classId: string,
    payload: {
      title: string;
      unitIds: string[];
      requireBoss?: boolean;
      targetXp?: number;
      dueAt?: string;
      alsoUnlockUnits?: boolean;
    },
  ) =>
    apiFetch<{ assignment: AssignmentInfo; unlockedUnits: string[] }>(
      `/api/teacher/classes/${encodeURIComponent(classId)}/assignments`,
      { method: 'POST', body: JSON.stringify(payload) },
      token,
    ),

  teacherDeleteAssignment: (token: string, assignmentId: string) =>
    apiFetch(`/api/teacher/assignments/${encodeURIComponent(assignmentId)}`, { method: 'DELETE' }, token),

  teacherDashboard: (token: string, classId: string) =>
    apiFetch<{
      classroom: ClassroomInfo;
      assignments: AssignmentInfo[];
      students: Array<{
        id: string;
        username: string;
        displayName: string;
        avatar: string;
        xp: number;
        streak: number;
        hearts: number;
        completedNodes: Record<string, unknown>;
        completedCount: number;
        bossPassedCount: number;
        bossSubmissions: Array<{
          id: string;
          nodeId: string;
          code: string;
          passedTests: number;
          totalTests: number;
          passed: boolean;
          createdAt: string;
        }>;
        updatedAt: string;
      }>;
      commonMistakes: Array<{ exerciseId: string; count: number }>;
    }>(`/api/teacher/classes/${encodeURIComponent(classId)}/dashboard`, { method: 'GET' }, token),
};
