import type {
  CloudClientState,
  CompletedNodeRecord,
  ItemResultRecord,
  ServerItemResult,
} from './engine/learningState.ts';
import type { PublicBankItem, TeacherBankItem } from './bank/itemContent.ts';
import type { ClassQuestion, Question } from './questions.ts';

export interface ApiResult<T = Record<string, unknown>> {
  success: boolean;
  error?: string;
  [key: string]: unknown;
  data?: T;
}

export const NETWORK_ERROR_MESSAGE = 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.';

/** Trả lời không phải JSON: trang báo lỗi của máy chủ, hoặc trang đăng nhập của mạng wifi */
function unreadableReplyMessage(status: number): string {
  return status >= 400
    ? `Máy chủ đang gặp sự cố (mã ${status}). Bạn thử lại sau ít phút.`
    : 'Không đọc được trả lời của máy chủ. Kiểm tra mạng rồi thử lại.';
}

/** status = 0 khi không gửi được yêu cầu (mất mạng) */
export class ApiHttpError extends Error {
  status: number;
  extra: Record<string, unknown>;
  constructor(status: number, message: string, extra: Record<string, unknown> = {}) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}

export async function apiFetch<T = Record<string, unknown>>(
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
  let res: Response;
  try {
    res = await fetch(url, { ...options, headers });
  } catch {
    // Trình duyệt chỉ báo "Failed to fetch", người dùng không hiểu được
    throw new ApiHttpError(0, NETWORK_ERROR_MESSAGE);
  }
  const data = (await res.json().catch(() => ({ success: false, error: unreadableReplyMessage(res.status) }))) as T & {
    success: boolean;
    error?: string;
    [key: string]: unknown;
  };
  if (!res.ok || !data.success) {
    throw new ApiHttpError(res.status, data.error || `Lỗi máy chủ (${res.status})`, data);
  }
  return data;
}

/** Trình duyệt chỉ cho gửi kiểu keepalive tối đa 64 KB một lần */
const KEEPALIVE_BYTES = 60_000;

/** Trang sắp đóng thì yêu cầu đang gửi bị hủy, trừ khi gửi kiểu keepalive */
const outlivesPage = (body: string): boolean =>
  document.visibilityState === 'hidden' && new TextEncoder().encode(body).length <= KEEPALIVE_BYTES;

export interface AuthConfigData {
  googleClientId: string | null;
  firebaseApiKey: string | null;
  firebaseProjectId: string | null;
  firebaseAuthDomain: string | null;
  demoAccountsEnabled: boolean;
  requireTeacherInvite?: boolean;
}

export interface AdminSettingsData {
  googleClientId: string;
  firebaseApiKey: string;
  firebaseProjectId: string;
  firebaseAuthDomain: string;
  adminEmails: string;
  teacherInviteCode: string;
  demoAccountsEnabled: boolean;
}

export interface TeacherPublic {
  id: string;
  username: string;
  displayName: string;
  email?: string | null;
  isAdmin?: boolean;
  /** 'pending' = chờ Admin duyệt, 'active' = được làm GV, 'suspended' = bị khóa */
  status?: 'pending' | 'active' | 'suspended';
}

/** Thông báo từ máy chủ liên quan đến việc chờ Admin duyệt giáo viên (hiển thị màu vàng thay vì đỏ) */
export function isPendingApprovalMessage(message: string | null | undefined): boolean {
  return Boolean(message && /chờ Admin duyệt/.test(message));
}

export interface AdminOverviewData {
  stats: {
    teacherCount: number;
    pendingTeacherCount?: number;
    classCount: number;
    studentCount: number;
    totalXp: number;
    bossSubmissionCount: number;
    activeSessionCount: number;
  };
  teachers: Array<
    TeacherPublic & {
      classCount: number;
      studentCount: number;
      createdAt: string;
    }
  >;
  classrooms: Array<
    ClassroomInfo & {
      teacherId: string;
      teacherName: string;
      teacherUsername: string;
      studentCount: number;
      assignmentCount: number;
      totalXp: number;
    }
  >;
}

export interface ClassroomInfo {
  id: string;
  code: string;
  name: string;
  allowSelfJoin: boolean;
  unlockedUnits: string[];
  createdAt: string;
}

/** Một lớp trong danh sách lớp của giáo viên */
export interface TeacherClassSummary extends ClassroomInfo {
  studentCount: number;
  assignmentCount: number;
  /** Số câu hỏi học sinh đang chờ trả lời */
  waitingQuestions: number;
}

export interface AssignmentInfo {
  id: string;
  classroomId: string;
  title: string;
  unitIds: string[];
  itemIds: string[];
  requireBoss: boolean;
  targetXp: number;
  dueAt: string | null;
  createdAt: string;
}

export interface AssignmentResults {
  unitIds: string[];
  itemIds: string[];
  requireBoss: boolean;
  students: Array<{
    id: string;
    displayName: string;
    username: string;
    /** Các chặng bắt buộc đã xong */
    doneNodes: string[];
    /** Lúc xong phần cuối cùng, null nếu còn thiếu */
    doneAt: string | null;
    results: Record<string, ServerItemResult>;
  }>;
}

export type AssignmentWithDone = AssignmentInfo & {
  /** Số học sinh đã làm xong hết */
  doneCount: number;
};

export interface ClassDashboardStudent {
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
  /** Số Ải Boss học sinh đã nộp code */
  bossSubmissionCount: number;
  updatedAt: string;
}

export interface ClassDashboard {
  classroom: ClassroomInfo;
  assignments: AssignmentWithDone[];
  students: ClassDashboardStudent[];
  commonMistakes: Array<{ exerciseId: string; count: number }>;
}

export interface BossSubmission {
  id: string;
  nodeId: string;
  code: string;
  passedTests: number;
  totalTests: number;
  passed: boolean;
  createdAt: string;
}

export interface CloudStudentProgress {
  xp: number;
  streak: number;
  hearts: number;
  completedNodes: Record<string, CompletedNodeRecord>;
  mistakeStats: Record<string, number>;
  itemResults?: Record<string, ServerItemResult>;
  clientState?: CloudClientState;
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

/** Phần về lớp học trong trả lời của máy chủ cho học sinh */
export interface ClassroomPayload {
  classroom: ClassroomInfo;
  assignments: AssignmentInfo[];
  leaderboard: LeaderboardEntry[];
  /** Số câu hỏi thầy cô đã trả lời mà học sinh chưa mở đọc */
  newAnswers: number;
}

export interface StudentSessionPayload extends ClassroomPayload {
  token: string;
  student: {
    id: string;
    classroomId: string;
    username: string;
    displayName: string;
    avatar: string;
    /** Có email nghĩa là tài khoản đăng nhập bằng Google */
    email?: string | null;
  };
}

/** Trả về khi học sinh vào lớp hoặc đăng nhập: phiên làm việc kèm tiến độ đã lưu */
export type StudentAuthResponse = StudentSessionPayload & { progress?: CloudStudentProgress | null };

export const apiClient = {
  health: () => apiFetch<{ hasD1: boolean }>('/api/health'),
  authConfig: () => apiFetch<AuthConfigData>('/api/auth/config'),
  authMe: (token: string) =>
    apiFetch<{
      role: 'student' | 'teacher' | 'admin' | null;
      teacher?: TeacherPublic;
      student?: StudentSessionPayload['student'];
      classroom?: ClassroomInfo | null;
      progress?: CloudStudentProgress | null;
    }>('/api/auth/me', { method: 'GET' }, token),
  logout: (token: string) => apiFetch('/api/auth/logout', { method: 'POST' }, token),
  /** Tự sửa tên hiển thị, đổi mã PIN hoặc mật khẩu của tài khoản đang đăng nhập */
  updateAccount: (token: string, payload: { displayName?: string; currentSecret?: string; newSecret?: string }) =>
    apiFetch<{ student?: StudentSessionPayload['student']; teacher?: TeacherPublic }>(
      '/api/auth/account',
      { method: 'PATCH', body: JSON.stringify(payload) },
      token,
    ),

  googleAuth: (payload: {
    idToken: string;
    role: 'student' | 'teacher' | 'admin';
    classCode?: string;
    initialProgress?: unknown;
  }) =>
    apiFetch<{
      role: 'student' | 'teacher' | 'admin';
      token: string;
      teacher?: TeacherPublic;
      student?: StudentSessionPayload['student'];
      classroom?: ClassroomInfo;
      assignments?: AssignmentInfo[];
      leaderboard?: LeaderboardEntry[];
      newAnswers?: number;
      progress?: CloudStudentProgress | null;
    }>('/api/auth/google', { method: 'POST', body: JSON.stringify(payload) }),

  // Student
  studentJoin: (payload: {
    classCode: string;
    displayName: string;
    username: string;
    pin: string;
    avatar: string;
    initialProgress?: unknown;
  }) =>
    apiFetch<StudentAuthResponse>('/api/student/join', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  studentLogin: (payload: { classCode: string; username: string; pin: string }) =>
    apiFetch<StudentAuthResponse>('/api/student/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  studentSwitchClass: (token: string, classCode: string) =>
    apiFetch<StudentSessionPayload>(
      '/api/student/switch-class',
      { method: 'POST', body: JSON.stringify({ classCode }) },
      token,
    ),

  studentClassroom: (token: string) =>
    apiFetch<ClassroomPayload>('/api/student/classroom', { method: 'GET' }, token),

  studentSync: (
    token: string,
    payload: {
      xp: number;
      streak: number;
      hearts: number;
      avatar?: string;
      completedNodes: Record<string, unknown>;
      mistakeStats: Record<string, number>;
      clientState?: CloudClientState;
      itemResults?: Array<ItemResultRecord & { itemId: string }>;
      /** Lấy về toàn bộ kết quả đã lưu, chỉ cần một lần mỗi khi mở app */
      pullItemResults?: boolean;
    },
  ) => {
    const body = JSON.stringify(payload);
    return apiFetch<ClassroomPayload & { progress: CloudStudentProgress }>(
      '/api/student/sync',
      { method: 'POST', body, keepalive: outlivesPage(body) },
      token,
    );
  },

  /** Code của chính học sinh ở lần nộp được giữ lại */
  studentItemCode: (token: string, itemId: string) =>
    apiFetch<{ code: string }>(`/api/student/item-code?item=${encodeURIComponent(itemId)}`, { method: 'GET' }, token),

  studentSubmitBoss: (
    token: string,
    payload: { nodeId: string; code: string; passedTests: number; totalTests: number; passed: boolean },
  ) => apiFetch('/api/student/boss-submit', { method: 'POST', body: JSON.stringify(payload) }, token),

  studentQuestions: (token: string) =>
    apiFetch<{ questions: Question[] }>('/api/student/questions', { method: 'GET' }, token),

  studentAsk: (token: string, payload: { topic: string; itemId?: string; code?: string; text: string }) =>
    apiFetch<{ question: Question }>('/api/student/questions', { method: 'POST', body: JSON.stringify(payload) }, token),

  studentAskMore: (token: string, questionId: string, text: string) =>
    apiFetch<{ question: Question; newAnswers: number }>(
      `/api/student/questions/${questionId}/messages`,
      { method: 'POST', body: JSON.stringify({ text }) },
      token,
    ),

  /** Đánh dấu đã đọc, kèm done thì là đã hiểu */
  studentMarkQuestion: (token: string, questionId: string, done = false) =>
    apiFetch<{ question: Question; newAnswers: number }>(
      `/api/student/questions/${questionId}`,
      { method: 'PATCH', body: JSON.stringify({ done }) },
      token,
    ),

  studentDeleteQuestion: (token: string, questionId: string) =>
    apiFetch<{ newAnswers: number }>(`/api/student/questions/${questionId}`, { method: 'DELETE' }, token),

  // Teacher & Admin
  teacherRegister: (payload: { username: string; displayName: string; password: string; inviteCode?: string }) =>
    apiFetch<{ pendingApproval: boolean; message: string; teacher: TeacherPublic }>(
      '/api/auth/teacher/register',
      { method: 'POST', body: JSON.stringify(payload) },
    ),

  teacherLogin: (payload: { username: string; password: string }) =>
    apiFetch<{ token: string; teacher: TeacherPublic }>(
      '/api/auth/teacher/login',
      { method: 'POST', body: JSON.stringify(payload) },
    ),

  adminLogin: (payload: { username: string; password: string }) =>
    apiFetch<{ token: string; teacher: TeacherPublic }>(
      '/api/auth/admin/login',
      { method: 'POST', body: JSON.stringify(payload) },
    ),

  adminOverview: (token: string) => apiFetch<AdminOverviewData>('/api/admin/overview', { method: 'GET' }, token),

  adminCreateTeacher: (
    token: string,
    payload: { username: string; displayName: string; password: string; email?: string; isAdmin?: boolean },
  ) =>
    apiFetch<{ teacher: TeacherPublic }>(
      '/api/admin/teachers',
      { method: 'POST', body: JSON.stringify(payload) },
      token,
    ),

  adminUpdateTeacher: (
    token: string,
    teacherId: string,
    payload: { isAdmin?: boolean; password?: string; displayName?: string; status?: 'pending' | 'active' | 'suspended' },
  ) =>
    apiFetch<{ teacher: TeacherPublic }>(
      `/api/admin/teachers/${encodeURIComponent(teacherId)}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token,
    ),

  adminDeleteTeacher: (token: string, teacherId: string) =>
    apiFetch(`/api/admin/teachers/${encodeURIComponent(teacherId)}`, { method: 'DELETE' }, token),

  adminDeleteClass: (token: string, classId: string) =>
    apiFetch(`/api/admin/classes/${encodeURIComponent(classId)}`, { method: 'DELETE' }, token),

  adminResetDemo: (token: string) => apiFetch('/api/admin/reset-demo', { method: 'POST' }, token),

  adminGetSettings: (token: string) =>
    apiFetch<{ settings: AdminSettingsData }>('/api/admin/settings', { method: 'GET' }, token),

  adminUpdateSettings: (token: string, payload: Partial<AdminSettingsData>) =>
    apiFetch<{ settings: AdminSettingsData }>(
      '/api/admin/settings',
      { method: 'PUT', body: JSON.stringify(payload) },
      token,
    ),

  teacherClasses: (token: string) =>
    apiFetch<{ classes: TeacherClassSummary[] }>('/api/teacher/classes', { method: 'GET' }, token),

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

  teacherDeleteClass: (token: string, classId: string) =>
    apiFetch(`/api/teacher/classes/${encodeURIComponent(classId)}`, { method: 'DELETE' }, token),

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

  teacherUpdateStudent: (token: string, studentId: string, payload: { displayName?: string; username?: string }) =>
    apiFetch(
      `/api/teacher/students/${encodeURIComponent(studentId)}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token,
    ),

  teacherDeleteStudent: (token: string, studentId: string) =>
    apiFetch(`/api/teacher/students/${encodeURIComponent(studentId)}`, { method: 'DELETE' }, token),

  /** Tiến độ đã lưu của một học sinh, null nếu em đó chưa học lần nào */
  teacherStudentProgress: (token: string, studentId: string) =>
    apiFetch<{ progress: CloudStudentProgress | null }>(
      `/api/teacher/students/${encodeURIComponent(studentId)}/progress`,
      { method: 'GET' },
      token,
    ),

  /** Mỗi Ải Boss một bài: bài đạt gần nhất, chưa đạt thì bài nộp gần nhất */
  teacherStudentBossCode: (token: string, studentId: string) =>
    apiFetch<{ submissions: BossSubmission[] }>(
      `/api/teacher/students/${encodeURIComponent(studentId)}/boss`,
      { method: 'GET' },
      token,
    ),

  teacherQuestions: (token: string, classId: string) =>
    apiFetch<{ questions: ClassQuestion[] }>(
      `/api/teacher/classes/${encodeURIComponent(classId)}/questions`,
      { method: 'GET' },
      token,
    ),

  teacherAnswer: (token: string, questionId: string, text: string) =>
    apiFetch<{ question: Question }>(
      `/api/teacher/questions/${questionId}/messages`,
      { method: 'POST', body: JSON.stringify({ text }) },
      token,
    ),

  /** Đóng câu hỏi đã trả lời trực tiếp trên lớp */
  teacherCloseQuestion: (token: string, questionId: string) =>
    apiFetch<{ question: Question }>(`/api/teacher/questions/${questionId}`, { method: 'PATCH', body: '{}' }, token),

  teacherCreateAssignment: (
    token: string,
    classId: string,
    payload: {
      title: string;
      unitIds?: string[];
      itemIds?: string[];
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

  teacherUpdateAssignment: (
    token: string,
    assignmentId: string,
    payload: { title?: string; dueAt?: string | null; requireBoss?: boolean },
  ) =>
    apiFetch<{ assignment: AssignmentInfo }>(
      `/api/teacher/assignments/${encodeURIComponent(assignmentId)}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token,
    ),

  teacherDeleteAssignment: (token: string, assignmentId: string) =>
    apiFetch(`/api/teacher/assignments/${encodeURIComponent(assignmentId)}`, { method: 'DELETE' }, token),

  teacherAssignmentResults: (token: string, assignmentId: string) =>
    apiFetch<AssignmentResults>(
      `/api/teacher/assignments/${encodeURIComponent(assignmentId)}/results`,
      { method: 'GET' },
      token,
    ),

  teacherAssignmentCode: (token: string, assignmentId: string, studentId: string, itemId: string) =>
    apiFetch<{ code: string; result: ServerItemResult }>(
      `/api/teacher/assignments/${encodeURIComponent(assignmentId)}/code?student=${encodeURIComponent(studentId)}&item=${encodeURIComponent(itemId)}`,
      { method: 'GET' },
      token,
    ),

  // Exercise Bank
  bankPublicItems: (unitId: string) =>
    apiFetch<{ items: PublicBankItem[] }>(`/api/bank/items?unit=${encodeURIComponent(unitId)}`),

  bankItemsByIds: (ids: string[], token?: string | null) =>
    apiFetch<{ items: PublicBankItem[] }>(
      `/api/bank/items?ids=${ids.map((id) => encodeURIComponent(id)).join(',')}`,
      { method: 'GET' },
      token,
    ),

  teacherBankList: (token: string) => apiFetch<{ items: TeacherBankItem[] }>('/api/teacher/bank', { method: 'GET' }, token),

  teacherBankCreate: (
    token: string,
    payload: { unitId: string; level: number; content: unknown; submit?: boolean },
  ) =>
    apiFetch<{ item: TeacherBankItem }>(
      '/api/teacher/bank',
      { method: 'POST', body: JSON.stringify(payload) },
      token,
    ),

  teacherBankUpdate: (
    token: string,
    itemId: string,
    payload: { unitId: string; level: number; content: unknown; submit?: boolean },
  ) =>
    apiFetch<{ item: TeacherBankItem }>(
      `/api/teacher/bank/${encodeURIComponent(itemId)}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      token,
    ),

  teacherBankDelete: (token: string, itemId: string) =>
    apiFetch<{ archived: boolean }>(`/api/teacher/bank/${encodeURIComponent(itemId)}`, { method: 'DELETE' }, token),

  adminBankList: (token: string, status: 'pending' | 'published') =>
    apiFetch<{ items: TeacherBankItem[] }>(`/api/admin/bank?status=${status}`, { method: 'GET' }, token),

  adminBankReview: (
    token: string,
    itemId: string,
    payload: {
      action: 'approve' | 'reject' | 'unpublish';
      expectedUpdatedAt?: string;
      unitId?: string;
      level?: number;
      note?: string;
    },
  ) =>
    apiFetch<{ item: TeacherBankItem }>(
      `/api/admin/bank/${encodeURIComponent(itemId)}/review`,
      { method: 'POST', body: JSON.stringify(payload) },
      token,
    ),

  teacherDashboard: (token: string, classId: string) =>
    apiFetch<ClassDashboard>(`/api/teacher/classes/${encodeURIComponent(classId)}/dashboard`, { method: 'GET' }, token),
};
