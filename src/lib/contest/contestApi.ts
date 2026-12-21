// Gọi API Đội tuyển (đề giáo viên ghép, đề giao cho lớp). Máy chủ: server/contestRoutes.ts.
import { ApiHttpError } from '../apiClient.ts';
import type {
  ContestAssignmentInfo,
  ContestResultInfo,
  ResultProblem,
  ScoreboardRow,
  TeacherContestSet,
  TeacherSetProblem,
} from './assignment.ts';
import type { ContestScoring } from '../../data/contest/types.ts';

async function request<T>(method: string, url: string, token: string, body?: unknown): Promise<T> {
  const headers = new Headers({ Authorization: `Bearer ${token}` });
  if (body !== undefined) headers.set('Content-Type', 'application/json');
  let res: Response;
  try {
    res = await fetch(url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new ApiHttpError(0, 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.');
  }
  const data = (await res.json().catch(() => ({ success: false, error: 'Lỗi đọc phản hồi máy chủ.' }))) as T & {
    success: boolean;
    error?: string;
  };
  if (!res.ok || !data.success) throw new ApiHttpError(res.status, data.error || `Lỗi máy chủ (${res.status})`, data as Record<string, unknown>);
  return data;
}

export interface TeacherSetInput {
  title: string;
  durationMin: number;
  scoring: ContestScoring;
  problems: TeacherSetProblem[];
}

export interface AssignInput {
  setRef: string;
  classroomIds: string[];
  title?: string;
  opensAt?: string | null;
  closesAt?: string | null;
  hideResults?: boolean;
}

export const contestApi = {
  teacherSets: (token: string) => request<{ sets: TeacherContestSet[] }>('GET', '/api/teacher/contests', token),
  createSet: (token: string, input: TeacherSetInput) => request<{ set: TeacherContestSet }>('POST', '/api/teacher/contests', token, input),
  updateSet: (token: string, id: string, input: TeacherSetInput) =>
    request<{ set: TeacherContestSet }>('PUT', `/api/teacher/contests/${id}`, token, input),
  deleteSet: (token: string, id: string) => request<object>('DELETE', `/api/teacher/contests/${id}`, token),

  teacherAssignments: (token: string) =>
    request<{ assignments: ContestAssignmentInfo[] }>('GET', '/api/teacher/contest-assignments', token),
  assign: (token: string, input: AssignInput) =>
    request<{ assignments: ContestAssignmentInfo[] }>('POST', '/api/teacher/contest-assignments', token, input),
  deleteAssignment: (token: string, id: string) => request<object>('DELETE', `/api/teacher/contest-assignments/${id}`, token),
  scoreboard: (token: string, id: string) =>
    request<{ assignment: ContestAssignmentInfo; rows: ScoreboardRow[] }>('GET', `/api/teacher/contest-assignments/${id}/results`, token),

  studentAssignments: (token: string) =>
    request<{ assignments: ContestAssignmentInfo[]; now: string }>('GET', '/api/student/contests', token),
  start: (token: string, id: string) => request<{ result: ContestResultInfo }>('POST', `/api/student/contests/${id}/start`, token),
  submitResult: (token: string, id: string, problems: ResultProblem[], ended: boolean) =>
    request<{ result: ContestResultInfo }>('PUT', `/api/student/contests/${id}/result`, token, { problems, ended }),
};

/** Lớp của giáo viên, dùng API sẵn có */
export async function teacherClasses(token: string): Promise<{ id: string; name: string; studentCount: number }[]> {
  const data = await request<{ classes: { id: string; name: string; studentCount: number }[] }>('GET', '/api/teacher/classes', token);
  return data.classes;
}
