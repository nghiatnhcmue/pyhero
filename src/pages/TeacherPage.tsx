import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  BarChart3,
  BookOpenCheck,
  Code2,
  Copy,
  Download,
  FileEdit,
  KeyRound,
  LogOut,
  Plus,
  ShieldCheck,
  Trash2,
  Trophy,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  getCachedSystemBankForUnit,
  loadSystemBankForUnit,
  type ResolvedBankItem,
} from '../data/bank/loader.ts';
import { conceptLabel } from '../data/curriculum/conceptLabels.ts';
import { CURRICULUM_UNITS, TOTAL_NODES_COUNT, getExerciseById, getNodeById } from '../data/curriculum/index.ts';
import {
  ApiHttpError,
  apiClient,
  isPendingApprovalMessage,
  type AssignmentInfo,
  type ClassroomInfo,
} from '../lib/apiClient.ts';
import { itemTitle, type PublicBankItem, type TeacherBankItem } from '../lib/bank/itemContent.ts';
import type { Exercise, ExerciseLevel } from '../types/curriculum.ts';
import { useAppStore } from '../store/useAppStore.tsx';
import { AssignmentResultsModal } from '../components/teacher/AssignmentResultsModal.tsx';
import { TeacherBankTab } from '../components/teacher/TeacherBankTab.tsx';
import { TeacherContestPanel } from '../components/teacher/TeacherContestPanel.tsx';
import { GoogleSignInButton, useAuthConfig } from '../components/auth/GoogleSignInButton.tsx';
import { StudentAvatarMedallion } from '../components/icons/HeroAvatars.tsx';
import {
  BoltGem3DIcon,
  Lock3DIcon,
  NavClassroom3DIcon,
  NavTeacher3DIcon,
  NodeCrownSword3DIcon,
  Unlock3DIcon,
} from '../components/icons/PyHeroIcons.tsx';
import { BibiMascot } from '../components/ui/BibiMascot.tsx';
import { DuoButton } from '../components/ui/DuoButton.tsx';
import { MacCodeWindow } from '../components/ui/MacCodeWindow.tsx';

type TeacherClassSummary = ClassroomInfo & { studentCount: number; assignmentCount: number };

interface DashboardData {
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
}

const ToggleSwitch: React.FC<{
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
}> = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className="inline-flex items-center gap-2.5 cursor-pointer select-none group"
  >
    <span
      className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 transition-colors ${
        checked
          ? 'bg-[#58CC02] border-[#46A302]'
          : 'bg-slate-200 border-slate-300 dark:bg-slate-700 dark:border-slate-600'
      }`}
    >
      <span
        className={`inline-block h-4.5 w-4.5 rounded-full bg-white shadow-sm transition-transform mt-[1px] ${
          checked ? 'translate-x-5 ml-0.5' : 'translate-x-0.5'
        }`}
      />
    </span>
    {label && <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200">{label}</span>}
  </button>
);

export const TeacherPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const authConfig = useAuthConfig();
  const requestedClassId = searchParams.get('classId');
  const { state, setTeacherSession, signOutTeacher } = useAppStore();
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [classes, setClasses] = useState<TeacherClassSummary[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [dashTab, setDashTab] = useState<'roster' | 'assign' | 'mistakes' | 'students' | 'bank' | 'contest'>('roster');
  const [notice, setNotice] = useState<string | null>(null);

  // Modal Tạo lớp mới
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newClassName, setNewClassName] = useState('');
  const [newClassCode, setNewClassCode] = useState('');

  // Form giao bài
  const [assignTitle, setAssignTitle] = useState('');
  const [assignUnits, setAssignUnits] = useState<string[]>(['unit-1']);
  const [assignItemIds, setAssignItemIds] = useState<string[]>([]);
  const [assignBankUnit, setAssignBankUnit] = useState<string>('unit-1');
  const [assignBankLevel, setAssignBankLevel] = useState<'all' | ExerciseLevel>('all');
  const [assignPublicItems, setAssignPublicItems] = useState<PublicBankItem[]>([]);
  const [assignOwnItems, setAssignOwnItems] = useState<TeacherBankItem[]>([]);
  const [assignSystemItems, setAssignSystemItems] = useState<ResolvedBankItem[]>(
    () => getCachedSystemBankForUnit('unit-1') ?? [],
  );
  const [assignRequireBoss, setAssignRequireBoss] = useState(true);
  const [assignAlsoUnlock, setAssignAlsoUnlock] = useState(true);
  const [assignDueAt, setAssignDueAt] = useState('');
  const [inspectAssignment, setInspectAssignment] = useState<AssignmentInfo | null>(null);

  // Form thêm học sinh
  const [stName, setStName] = useState('');
  const [stUsername, setStUsername] = useState('');
  const [stPin, setStPin] = useState('');

  // Các modal riêng thay cho window.prompt / window.confirm
  const [inspectStudent, setInspectStudent] = useState<DashboardData['students'][0] | null>(null);
  const [pinTarget, setPinTarget] = useState<{ id: string; name: string } | null>(null);
  const [pinDraft, setPinDraft] = useState('1234');
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);

  const loadClasses = useCallback(async () => {
    if (!state.teacherSession) return;
    try {
      const res = await apiClient.teacherClasses(state.teacherSession.token);
      setClasses(res.classes);
      if (requestedClassId && res.classes.some((c) => c.id === requestedClassId)) {
        setSelectedClassId(requestedClassId);
      } else if (res.classes.length > 0 && !selectedClassId) {
        setSelectedClassId(res.classes[0].id);
      }
    } catch (err) {
      if (err instanceof ApiHttpError && err.status === 401) {
        setTeacherSession(null);
      }
    }
  }, [state.teacherSession, requestedClassId, selectedClassId, setTeacherSession]);

  const loadDashboard = useCallback(
    async (classId: string) => {
      if (!state.teacherSession) return;
      try {
        const res = await apiClient.teacherDashboard(state.teacherSession.token, classId);
        setDashboard(res);
      } catch (err) {
        if (err instanceof ApiHttpError && err.status === 401) {
          setTeacherSession(null);
          return;
        }
        setNotice(err instanceof Error ? err.message : 'Không tải được dữ liệu lớp.');
      }
    },
    [state.teacherSession, setTeacherSession],
  );

  useEffect(() => {
    void loadClasses();
  }, [loadClasses]);

  useEffect(() => {
    if (selectedClassId) void loadDashboard(selectedClassId);
  }, [selectedClassId, loadDashboard]);

  const refreshBankForAssign = useCallback(async () => {
    if (!state.teacherSession) return;
    try {
      const [sysItems, pubRes, ownRes] = await Promise.all([
        loadSystemBankForUnit(assignBankUnit),
        apiClient.bankPublicItems(assignBankUnit),
        apiClient.teacherBankList(state.teacherSession.token),
      ]);
      setAssignSystemItems(sysItems);
      setAssignPublicItems(pubRes.items || []);
      setAssignOwnItems(ownRes.items || []);
    } catch {
      // Giữ danh sách hiện có nếu không tải được Kho mở rộng
    }
  }, [state.teacherSession, assignBankUnit]);

  useEffect(() => {
    if (dashTab === 'assign') {
      const cached = getCachedSystemBankForUnit(assignBankUnit);
      if (cached) setAssignSystemItems(cached);
      void refreshBankForAssign();
    }
  }, [dashTab, assignBankUnit, refreshBankForAssign]);

  const assignBankCandidates = useMemo(() => {
    const map = new Map<string, { id: string; level: ExerciseLevel; source: string; exercise: Exercise }>();
    for (const it of assignSystemItems) {
      if (it.unitId === assignBankUnit) {
        map.set(it.id, { id: it.id, level: it.level, source: 'Hệ thống', exercise: it.exercise });
      }
    }
    for (const it of assignOwnItems) {
      if (it.unitId === assignBankUnit && it.status !== 'archived') {
        map.set(it.id, { id: it.id, level: it.level, source: 'Bài GV soạn', exercise: it.exercise });
      }
    }
    for (const it of assignPublicItems) {
      if (!map.has(it.id)) {
        map.set(it.id, { id: it.id, level: it.level, source: it.authorName, exercise: it.exercise });
      }
    }
    return [...map.values()].filter((it) => assignBankLevel === 'all' || it.level === assignBankLevel);
  }, [assignBankUnit, assignBankLevel, assignSystemItems, assignOwnItems, assignPublicItems]);

  const handleTeacherAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setBusy(true);
    try {
      if (authTab === 'register') {
        // Đăng ký GV chỉ tạo yêu cầu chờ Admin duyệt, chưa được vào cổng giáo viên
        const res = await apiClient.teacherRegister({
          username: username.trim(),
          displayName: displayName.trim(),
          password,
          inviteCode: inviteCode.trim() || undefined,
        });
        setAuthError(res.message);
        setAuthTab('login');
        setPassword('');
      } else {
        const res = await apiClient.teacherLogin({ username: username.trim(), password });
        setTeacherSession({ token: res.token, teacher: res.teacher });
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Xác thực thất bại.');
    } finally {
      setBusy(false);
    }
  };

  const handleDemoTeacher = async () => {
    setAuthError(null);
    setBusy(true);
    try {
      const res = await apiClient.teacherLogin({ username: 'gv', password: 'gv123456' });
      setTeacherSession({ token: res.token, teacher: res.teacher });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Không đăng nhập được GV mẫu.');
    } finally {
      setBusy(false);
    }
  };

  const handleDemoAdmin = async () => {
    setAuthError(null);
    setBusy(true);
    try {
      const res = await apiClient.adminLogin({ username: 'admin', password: 'admin12345' });
      setTeacherSession({ token: res.token, teacher: res.teacher });
      navigate('/admin');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Không đăng nhập được Admin mẫu.');
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleTeacher = async (credential: string) => {
    setAuthError(null);
    setBusy(true);
    try {
      const res = await apiClient.googleAuth({ idToken: credential, role: 'teacher' });
      if (res.teacher) {
        setTeacherSession({ token: res.token, teacher: res.teacher });
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Đăng nhập Google thất bại.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    await signOutTeacher();
    setClasses([]);
    setSelectedClassId(null);
    setDashboard(null);
  };

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.teacherSession || !newClassName.trim()) return;
    setBusy(true);
    setNotice(null);
    try {
      const res = await apiClient.teacherCreateClass(state.teacherSession.token, {
        name: newClassName.trim(),
        customCode: newClassCode.trim() || undefined,
      });
      setNewClassName('');
      setNewClassCode('');
      setShowCreateModal(false);
      await loadClasses();
      setSelectedClassId(res.classroom.id);
      setNotice(`Đã tạo lớp ${res.classroom.name} (Mã lớp: ${res.classroom.code})`);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Không thể tạo lớp.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleUnlockUnit = async (unitId: string) => {
    if (!state.teacherSession || !dashboard) return;
    const current = dashboard.classroom.unlockedUnits;
    const next = current.includes(unitId) ? current.filter((u) => u !== unitId) : [...current, unitId];
    const res = await apiClient.teacherUpdateClass(state.teacherSession.token, dashboard.classroom.id, {
      unlockedUnits: next,
    });
    setDashboard({ ...dashboard, classroom: res.classroom });
  };

  const handleToggleSelfJoin = async (nextVal: boolean) => {
    if (!state.teacherSession || !dashboard) return;
    const res = await apiClient.teacherUpdateClass(state.teacherSession.token, dashboard.classroom.id, {
      allowSelfJoin: nextVal,
    });
    setDashboard({ ...dashboard, classroom: res.classroom });
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.teacherSession || !dashboard) return;
    setBusy(true);
    try {
      await apiClient.teacherCreateAssignment(state.teacherSession.token, dashboard.classroom.id, {
        title: assignTitle.trim(),
        unitIds: assignUnits,
        itemIds: assignItemIds,
        requireBoss: assignRequireBoss,
        alsoUnlockUnits: assignAlsoUnlock,
        dueAt: assignDueAt.trim() || undefined,
      });
      setAssignTitle('');
      setAssignItemIds([]);
      await loadDashboard(dashboard.classroom.id);
      setNotice('Đã giao bài tập cho cả lớp!');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Lỗi giao bài.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.teacherSession || !dashboard) return;
    setBusy(true);
    try {
      await apiClient.teacherAddStudent(state.teacherSession.token, dashboard.classroom.id, {
        displayName: stName.trim(),
        username: stUsername.trim(),
        pin: stPin.trim(),
      });
      setStName('');
      setStUsername('');
      setStPin('');
      await loadDashboard(dashboard.classroom.id);
      setNotice('Đã thêm học sinh vào lớp!');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Không thêm được học sinh.');
    } finally {
      setBusy(false);
    }
  };

  const submitResetPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.teacherSession || !pinTarget || !pinDraft.trim()) return;
    setBusy(true);
    try {
      await apiClient.teacherResetStudentPin(state.teacherSession.token, pinTarget.id, pinDraft.trim());
      setNotice(`Đã đặt lại mã PIN mới cho ${pinTarget.name}.`);
      setPinTarget(null);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Lỗi đặt lại PIN.');
    } finally {
      setBusy(false);
    }
  };

  const confirmDeleteStudent = async () => {
    if (!state.teacherSession || !dashboard || !deleteTarget) return;
    setBusy(true);
    try {
      await apiClient.teacherDeleteStudent(state.teacherSession.token, deleteTarget.id);
      setNotice(`Đã xóa học sinh ${deleteTarget.name} khỏi lớp.`);
      setDeleteTarget(null);
      await loadDashboard(dashboard.classroom.id);
    } finally {
      setBusy(false);
    }
  };

  const handleExportCsv = () => {
    if (!dashboard) return;
    const header = ['STT', 'Họ và tên', 'Tên đăng nhập', 'XP', 'Streak', 'Chặng hoàn thành', 'Ải Boss đạt', 'Cập nhật'];
    const rows = dashboard.students.map((st, idx) => [
      String(idx + 1),
      `"${st.displayName.replace(/"/g, '""')}"`,
      st.username,
      String(st.xp),
      String(st.streak),
      `${st.completedCount}/${TOTAL_NODES_COUNT}`,
      `${st.bossPassedCount}/${CURRICULUM_UNITS.length}`,
      st.updatedAt.slice(0, 10),
    ]);
    const csv = '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bang-diem-${dashboard.classroom.code}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!state.teacherSession && state.studentSession) {
    return (
      <div className="max-w-md mx-auto">
        <div className="rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-6 space-y-4 text-center shadow-[0_5px_0_#E2E8F0] dark:shadow-[0_5px_0_#090F1A]">
          <NavTeacher3DIcon size={48} className="mx-auto" />
          <h1 className="text-xl font-black">Khu vực dành cho Giáo viên</h1>
          <p className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 leading-relaxed">
            Bạn đang đăng nhập bằng tài khoản Học sinh (<strong>{state.studentSession.student.displayName}</strong>).
            Học sinh không có quyền truy cập Cổng Giáo viên. Nếu bạn là giáo viên, hãy đăng xuất rồi đăng nhập ở mục Giáo viên (tài khoản mới cần Admin duyệt).
          </p>
          <div className="flex justify-center gap-2">
            <DuoButton variant="green" size="sm" onClick={() => navigate('/')}>
              Về bản đồ học
            </DuoButton>
          </div>
        </div>
      </div>
    );
  }

  if (!state.teacherSession) {
    return (
      <div className="max-w-md mx-auto">
        <div className="rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-6 space-y-5 shadow-[0_5px_0_#E2E8F0] dark:shadow-[0_5px_0_#090F1A]">
          <div className="flex items-center gap-3.5">
            <NavTeacher3DIcon size={48} />
            <div>
              <h1 className="text-xl font-black">Cổng Giáo Viên PyHero</h1>
              <p className="text-xs font-semibold text-slate-500">
                Tạo lớp, giao bài Python, theo dõi lỗi sai và xem code Ải Boss.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-[#0B1220]">
            <button
              type="button"
              onClick={() => setAuthTab('login')}
              className={`py-2.5 rounded-xl text-xs font-black cursor-pointer ${
                authTab === 'login' ? 'bg-white dark:bg-[#131F2E] shadow-sm' : 'text-slate-500'
              }`}
            >
              Đăng nhập GV
            </button>
            <button
              type="button"
              onClick={() => setAuthTab('register')}
              className={`py-2.5 rounded-xl text-xs font-black cursor-pointer ${
                authTab === 'register' ? 'bg-white dark:bg-[#131F2E] shadow-sm' : 'text-slate-500'
              }`}
            >
              Đăng ký tài khoản GV
            </button>
          </div>

          {authError && (
            <div
              className={`rounded-xl border-2 px-3 py-2 text-xs font-bold ${
                isPendingApprovalMessage(authError)
                  ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 text-amber-800 dark:text-amber-200'
                  : 'bg-rose-50 dark:bg-rose-950/60 border-rose-300 text-rose-700 dark:text-rose-200'
              }`}
            >
              {authError}
            </div>
          )}

          <GoogleSignInButton
            label="Đăng nhập GV bằng Google"
            disabled={busy}
            onCredential={handleGoogleTeacher}
            onError={setAuthError}
          />

          <div className="relative flex items-center gap-3 text-[11px] font-black uppercase text-slate-400">
            <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
            <span>hoặc tài khoản GV</span>
            <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
          </div>

          <form onSubmit={handleTeacherAuth} className="space-y-3">
            <div>
              <label className="block text-xs font-black uppercase text-slate-500 mb-1">Tên đăng nhập</label>
              <input
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="VD: thaynghia"
                className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2.5 font-mono text-sm font-bold focus:outline-none focus:border-purple-500"
              />
            </div>

            {authTab === 'register' && (
              <div>
                <label className="block text-xs font-black uppercase text-slate-500 mb-1">Họ tên hiển thị</label>
                <input
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="VD: Thầy Nghĩa - Tin học"
                  className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2.5 text-sm font-bold focus:outline-none focus:border-purple-500"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-black uppercase text-slate-500 mb-1">
                Mật khẩu (tối thiểu 8 ký tự)
              </label>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2.5 text-sm font-bold focus:outline-none focus:border-purple-500"
              />
            </div>

            {authTab === 'register' && authConfig.requireTeacherInvite && (
              <div>
                <label className="block text-xs font-black uppercase text-slate-500 mb-1">
                  Mã mời giáo viên (bắt buộc)
                </label>
                <input
                  required
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  placeholder="Hỏi Admin để nhận mã mời"
                  className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2.5 font-mono text-sm focus:outline-none focus:border-purple-500"
                />
              </div>
            )}

            <DuoButton type="submit" variant="purple" size="lg" fullWidth disabled={busy}>
              {busy ? 'Đang xử lý...' : authTab === 'login' ? 'ĐĂNG NHẬP CỔNG GIÁO VIÊN' : 'GỬI YÊU CẦU LÀM GIÁO VIÊN'}
            </DuoButton>
          </form>

          {authConfig.demoAccountsEnabled && (
            <div className="rounded-2xl border-2 border-purple-200 dark:border-purple-800/80 bg-purple-50/70 dark:bg-purple-950/30 p-3.5 space-y-2.5">
              <div className="text-[11px] font-black uppercase tracking-wider text-purple-700 dark:text-purple-300">
                Tài khoản Mẫu (Test 1 chạm)
              </div>
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                <span>
                  GV: <code className="font-mono font-black text-purple-700 dark:text-purple-300">gv</code> /{' '}
                  <code className="font-mono font-black text-purple-700 dark:text-purple-300">gv123456</code>
                </span>
                <DuoButton type="button" size="sm" variant="purple" disabled={busy} onClick={handleDemoTeacher}>
                  Vào GV mẫu
                </DuoButton>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-600 dark:text-slate-300 pt-1.5 border-t border-purple-200/70 dark:border-purple-800/60">
                <span>
                  Admin: <code className="font-mono font-black text-amber-700 dark:text-amber-300">admin</code> /{' '}
                  <code className="font-mono font-black text-amber-700 dark:text-amber-300">admin12345</code>
                </span>
                <DuoButton type="button" size="sm" variant="amber" disabled={busy} onClick={handleDemoAdmin}>
                  Vào Admin
                </DuoButton>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  const avgXp =
    dashboard && dashboard.students.length > 0
      ? Math.round(dashboard.students.reduce((s, st) => s + st.xp, 0) / dashboard.students.length)
      : 0;
  const totalBossClears = dashboard
    ? dashboard.students.reduce((s, st) => s + st.bossPassedCount, 0)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header Giáo viên + Thanh chuyển nhanh Lớp học (Toàn chiều ngang thoáng rộng) */}
      <div className="rounded-3xl bg-white dark:bg-[#131F2E] border-2 border-slate-200 dark:border-slate-800 p-5 shadow-[0_4px_0_#E2E8F0] dark:shadow-[0_4px_0_#090F1A] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <NavTeacher3DIcon size={44} />
            <div>
              <div className="text-xs font-black uppercase tracking-wider text-purple-600 dark:text-purple-400">
                Cổng Quản lý Lớp học PyHero
              </div>
              <h1 className="text-xl sm:text-2xl font-black">
                Xin chào, {state.teacherSession.teacher.displayName}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {state.teacherSession.teacher.isAdmin && (
              <DuoButton variant="amber" size="sm" onClick={() => navigate('/admin')}>
                <ShieldCheck className="h-4 w-4" /> Cổng Admin
              </DuoButton>
            )}
            <DuoButton variant="green" size="sm" onClick={() => setShowCreateModal(true)}>
              <Plus className="h-4 w-4" /> Tạo lớp mới
            </DuoButton>
            <DuoButton variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4" /> Đăng xuất GV
            </DuoButton>
          </div>
        </div>

        {/* Thanh chọn lớp nằm ngang */}
        {classes.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            <span className="text-xs font-black uppercase text-slate-400 mr-1">Lớp của bạn:</span>
            {classes.map((c) => {
              const active = selectedClassId === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedClassId(c.id)}
                  className={`inline-flex items-center gap-2 rounded-2xl border-2 px-3.5 py-2 text-xs font-black transition cursor-pointer ${
                    active
                      ? 'bg-purple-50 border-purple-500 text-purple-900 shadow-[0_3px_0_#A855F7] dark:bg-purple-950/60 dark:border-purple-500 dark:text-purple-100 dark:shadow-[0_3px_0_#581C87]'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 dark:bg-[#0B1220] dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span>{c.name}</span>
                  <span className="font-mono rounded-lg bg-purple-100 dark:bg-purple-900/70 px-1.5 py-0.5 text-[11px] text-purple-800 dark:text-purple-200">
                    {c.code}
                  </span>
                  <span className="text-slate-400 font-bold">({c.studentCount})</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {notice && (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border-2 border-emerald-300 dark:border-emerald-800 px-4 py-3 text-sm font-bold text-emerald-800 dark:text-emerald-200 flex items-center justify-between">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)} className="cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {!dashboard ? (
        <div className="rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-8 text-center space-y-4">
          <BibiMascot
            mood="happy"
            size={96}
            className="justify-center"
            bubbleText="Bạn chưa có lớp học nào! Hãy bấm nút Tạo lớp mới để nhận Mã lớp 6 ký tự và bắt đầu giao bài cho học sinh."
          />
          <DuoButton variant="green" size="lg" onClick={() => setShowCreateModal(true)}>
            <Plus className="h-5 w-5" /> TẠO LỚP HỌC ĐẦU TIÊN
          </DuoButton>
        </div>
      ) : (
        <div className="space-y-6">
          {/* 4 Thẻ KPI Tổng quan lớp */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-4 flex items-center gap-3 shadow-[0_3px_0_#E2E8F0] dark:shadow-[0_3px_0_#090F1A]">
              <NavClassroom3DIcon size={36} />
              <div>
                <div className="text-[11px] font-black uppercase text-slate-400">Sĩ số lớp</div>
                <div className="text-2xl font-black">{dashboard.students.length}</div>
              </div>
            </div>
            <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-4 flex items-center gap-3 shadow-[0_3px_0_#E2E8F0] dark:shadow-[0_3px_0_#090F1A]">
              <BoltGem3DIcon size={34} />
              <div>
                <div className="text-[11px] font-black uppercase text-slate-400">XP Trung bình</div>
                <div className="text-2xl font-black text-sky-600 dark:text-sky-400">{avgXp}</div>
              </div>
            </div>
            <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-4 flex items-center gap-3 shadow-[0_3px_0_#E2E8F0] dark:shadow-[0_3px_0_#090F1A]">
              <NodeCrownSword3DIcon size={36} />
              <div>
                <div className="text-[11px] font-black uppercase text-slate-400">Lượt đạt Boss</div>
                <div className="text-2xl font-black text-purple-600 dark:text-purple-400">{totalBossClears}</div>
              </div>
            </div>
            <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-4 flex items-center gap-3 shadow-[0_3px_0_#E2E8F0] dark:shadow-[0_3px_0_#090F1A]">
              <Unlock3DIcon size={34} />
              <div>
                <div className="text-[11px] font-black uppercase text-slate-400">Unit mở sớm</div>
                <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                  {dashboard.classroom.unlockedUnits.length}/{CURRICULUM_UNITS.length}
                </div>
              </div>
            </div>
          </div>

          {/* Khung quản lý chính toàn chiều ngang */}
          <div className="rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-5 sm:p-6 space-y-5 shadow-[0_4px_0_#E2E8F0] dark:shadow-[0_4px_0_#090F1A]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-xl font-black">{dashboard.classroom.name}</h2>
                <div className="flex items-center gap-2 mt-1 text-xs font-bold text-slate-500">
                  <span>
                    Mã tham gia lớp:{' '}
                    <strong className="font-mono text-sm text-purple-600 dark:text-purple-400">
                      {dashboard.classroom.code}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(dashboard.classroom.code);
                      setNotice(`Đã sao chép mã lớp ${dashboard.classroom.code}`);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 hover:bg-slate-200 cursor-pointer"
                  >
                    <Copy className="h-3 w-3" /> Copy
                  </button>
                </div>
              </div>
              <DuoButton variant="outline" size="sm" onClick={handleExportCsv}>
                <Download className="h-4 w-4" /> Xuất bảng điểm CSV
              </DuoButton>
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap gap-2.5">
              {[
                { id: 'roster', label: 'Bảng điểm & Code Boss', icon: Users },
                { id: 'assign', label: 'Giao bài & Mở Chuyên đề', icon: BookOpenCheck },
                { id: 'bank', label: 'Soạn bài & Kho GV', icon: FileEdit },
                { id: 'contest', label: 'Đội tuyển (Đề thi)', icon: Trophy },
                { id: 'mistakes', label: 'Phân tích Lỗi sai', icon: BarChart3 },
                { id: 'students', label: 'Quản lý Học sinh', icon: UserPlus },
              ].map((t) => {
                const Icon = t.icon;
                const active = dashTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setDashTab(t.id as typeof dashTab)}
                    className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-black border-2 transition cursor-pointer ${
                      active
                        ? 'bg-purple-50 border-purple-500 text-purple-900 shadow-[0_3px_0_#A855F7] dark:bg-purple-950/50 dark:text-purple-100 dark:shadow-[0_3px_0_#581C87]'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 dark:bg-[#0B1220] dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <Icon className="h-4 w-4" /> {t.label}
                  </button>
                );
              })}
            </div>

            {/* Tab 1: Bảng điểm */}
            {dashTab === 'roster' && (
              <div className="overflow-x-auto">
                {dashboard.students.length === 0 ? (
                  <p className="text-sm font-semibold text-slate-500 py-4">
                    Chưa có học sinh nào trong lớp. Hãy gửi mã <strong>{dashboard.classroom.code}</strong> cho học sinh vào mục "Lớp học".
                  </p>
                ) : (
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b-2 border-slate-100 dark:border-slate-800 text-slate-500">
                        <th className="py-2.5 pr-3 font-black">Học sinh</th>
                        <th className="py-2.5 px-3 font-black">XP</th>
                        <th className="py-2.5 px-3 font-black">Tiến độ Chặng</th>
                        <th className="py-2.5 px-3 font-black">Ải Boss</th>
                        <th className="py-2.5 pl-3 font-black text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {dashboard.students.map((st) => {
                        const pct = Math.round((st.completedCount / TOTAL_NODES_COUNT) * 100);
                        return (
                          <tr key={st.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40">
                            <td className="py-3 pr-3">
                              <div className="flex items-center gap-2.5">
                                <StudentAvatarMedallion avatar={st.avatar} size={36} />
                                <div>
                                  <div className="font-black">{st.displayName}</div>
                                  <div className="font-mono text-[11px] text-slate-500">@{st.username}</div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-3 font-black text-sky-600 dark:text-sky-400">{st.xp}</td>
                            <td className="py-3 px-3">
                              <div className="flex items-center gap-2 min-w-[120px]">
                                <div className="flex-1 h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                                  <div className="h-full bg-[#58CC02] rounded-full" style={{ width: `${pct}%` }} />
                                </div>
                                <span className="font-bold text-xs">
                                  {st.completedCount}/{TOTAL_NODES_COUNT}
                                </span>
                              </div>
                            </td>
                            <td className="py-3 px-3">
                              <span className="rounded-lg bg-purple-100 dark:bg-purple-950/70 px-2.5 py-1 text-xs font-black text-purple-700 dark:text-purple-300">
                                {st.bossPassedCount}/{CURRICULUM_UNITS.length}
                              </span>
                            </td>
                            <td className="py-3 pl-3 text-right space-x-2 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setInspectStudent(st)}
                                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-bold hover:bg-slate-100 cursor-pointer"
                              >
                                <Code2 className="h-3.5 w-3.5" /> Code ({st.bossSubmissions.length})
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setPinDraft('1234');
                                  setPinTarget({ id: st.id, name: st.displayName });
                                }}
                                title="Đặt lại mã PIN"
                                className="inline-flex items-center gap-1 rounded-xl bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 px-2.5 py-1.5 text-xs font-bold text-amber-800 dark:text-amber-300 cursor-pointer"
                              >
                                <KeyRound className="h-3.5 w-3.5" /> PIN
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {/* Tab 2: Giao bài & Mở khóa Unit (Lưới rộng không bị cắt chữ) */}
            {dashTab === 'assign' && (
              <div className="space-y-6">
                <div className="space-y-3">
                  <div className="text-xs font-black uppercase tracking-wider text-slate-500">
                    Mở khóa thẳng Chuyên đề cho cả lớp (bỏ qua thứ tự cho tiết thực hành trên lớp):
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                    {CURRICULUM_UNITS.map((u) => {
                      const active = dashboard.classroom.unlockedUnits.includes(u.id);
                      return (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => handleToggleUnlockUnit(u.id)}
                          className={`rounded-2xl border-2 p-3.5 text-left transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                            active
                              ? 'bg-emerald-50 border-[#58CC02] text-emerald-900 shadow-[0_4px_0_#46A302] dark:bg-emerald-950/50 dark:border-emerald-500 dark:text-emerald-100 dark:shadow-[0_4px_0_#064E3B]'
                              : 'bg-slate-50 border-slate-200 text-slate-600 shadow-[0_3px_0_#E2E8F0] hover:bg-slate-100 dark:bg-[#0B1220] dark:border-slate-700 dark:text-slate-300 dark:shadow-[0_3px_0_#090F1A]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 text-xs font-black">
                              {active ? <Unlock3DIcon size={18} /> : <Lock3DIcon size={18} />}
                              <span>UNIT {u.number}</span>
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                                active
                                  ? 'bg-[#58CC02] text-white'
                                  : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                              }`}
                            >
                              {active ? 'ĐANG MỞ' : 'KHÓA'}
                            </span>
                          </div>
                          <div className="text-xs font-black leading-snug">{u.title}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <form
                  onSubmit={handleCreateAssignment}
                  className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E1726] p-5 space-y-4"
                >
                  <h3 className="text-base font-black">Giao bài tập mới cho lớp</h3>
                  <input
                    required
                    value={assignTitle}
                    onChange={(e) => setAssignTitle(e.target.value)}
                    placeholder="Tiêu đề (VD: Thực hành Tuần 6 — Vòng lặp for)"
                    className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] px-3.5 py-2.5 text-sm font-bold focus:outline-none focus:border-sky-500"
                  />

                  <div className="flex flex-wrap gap-2">
                    {CURRICULUM_UNITS.map((u) => {
                      const picked = assignUnits.includes(u.id);
                      return (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() =>
                            setAssignUnits((prev) =>
                              picked ? prev.filter((x) => x !== u.id) : [...prev, u.id],
                            )
                          }
                          className={`rounded-xl px-3 py-1.5 text-xs font-black border-2 transition cursor-pointer ${
                            picked
                              ? 'bg-sky-500 border-sky-600 text-white shadow-[0_2px_0_#0369A1]'
                              : 'bg-white border-slate-200 text-slate-600 dark:bg-[#131F2E] dark:border-slate-700 dark:text-slate-300'
                          }`}
                        >
                          Unit {u.number}: {u.title}
                        </button>
                      );
                    })}
                  </div>

                  <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] p-3.5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-black uppercase text-slate-500">
                          Hoặc chọn bài cụ thể từ Kho bài tập (hệ thống & bài GV soạn)
                        </div>
                        <div className="text-[11px] font-semibold text-slate-400">
                          Đã chọn {assignItemIds.length} bài tập riêng lẻ (tùy chọn).
                        </div>
                      </div>
                      {assignItemIds.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setAssignItemIds([])}
                          className="text-xs font-black text-rose-500 hover:underline cursor-pointer"
                        >
                          Bỏ chọn tất cả ({assignItemIds.length})
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={assignBankUnit}
                        onChange={(e) => setAssignBankUnit(e.target.value)}
                        className="rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-1.5 text-xs font-bold"
                      >
                        {CURRICULUM_UNITS.map((u) => (
                          <option key={u.id} value={u.id}>
                            Unit {u.number}: {u.title}
                          </option>
                        ))}
                      </select>
                      <select
                        value={assignBankLevel === 'all' ? 'all' : String(assignBankLevel)}
                        onChange={(e) =>
                          setAssignBankLevel(e.target.value === 'all' ? 'all' : (Number(e.target.value) as ExerciseLevel))
                        }
                        className="rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-1.5 text-xs font-bold"
                      >
                        <option value="all">Mọi mức độ (1–5)</option>
                        <option value="1">Mức 1 • Nhận biết</option>
                        <option value="2">Mức 2 • Thông hiểu</option>
                        <option value="3">Mức 3 • Vận dụng</option>
                        <option value="4">Mức 4 • Nâng cao</option>
                        <option value="5">Mức 5 • Thử thách</option>
                      </select>
                    </div>

                    <div className="max-h-56 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-2 pr-1">
                      {assignBankCandidates.map((it) => {
                        const checked = assignItemIds.includes(it.id);
                        return (
                          <button
                            key={it.id}
                            type="button"
                            onClick={() =>
                              setAssignItemIds((prev) =>
                                checked ? prev.filter((x) => x !== it.id) : [...prev, it.id],
                              )
                            }
                            className={`text-left rounded-xl border-2 px-3 py-2 text-xs transition cursor-pointer ${
                              checked
                                ? 'bg-indigo-50 border-indigo-500 text-indigo-950 dark:bg-indigo-950/50 dark:text-indigo-100'
                                : 'bg-slate-50/80 border-slate-200 text-slate-700 hover:border-slate-300 dark:bg-[#0B1220] dark:border-slate-700 dark:text-slate-200'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1 mb-0.5">
                              <span className="font-black text-[10px] uppercase text-indigo-600 dark:text-indigo-400">
                                Mức {it.level} • {it.exercise.type === 'code_boss' ? 'Code' : 'Trắc nghiệm'}
                              </span>
                              <span className="text-[10px] font-bold text-slate-400">{it.source}</span>
                            </div>
                            <div className="font-extrabold line-clamp-1">{itemTitle(it.exercise)}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-5 pt-1">
                    <ToggleSwitch
                      checked={assignRequireBoss}
                      onChange={setAssignRequireBoss}
                      label="Bắt buộc vượt Ải Boss"
                    />
                    <ToggleSwitch
                      checked={assignAlsoUnlock}
                      onChange={setAssignAlsoUnlock}
                      label="Tự động mở khóa các Unit đã chọn"
                    />
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold text-slate-500">Hạn nộp:</span>
                      <input
                        type="date"
                        value={assignDueAt}
                        onChange={(e) => setAssignDueAt(e.target.value)}
                        className="rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] px-3 py-1.5 text-xs font-bold"
                      />
                    </div>
                  </div>

                  <DuoButton
                    type="submit"
                    variant="blue"
                    size="md"
                    disabled={busy || (assignUnits.length === 0 && assignItemIds.length === 0)}
                  >
                    Giao bài cho lớp
                  </DuoButton>
                </form>

                {dashboard.assignments.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="text-xs font-black uppercase text-slate-500">Các bài đã giao</div>
                    {dashboard.assignments.map((asg) => (
                      <div
                        key={asg.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-slate-200 dark:border-slate-800 px-4 py-3 text-xs"
                      >
                        <div>
                          <div className="font-black text-sm">{asg.title}</div>
                          <div className="text-slate-500 font-semibold">
                            {asg.unitIds.map((id) => id.replace('unit-', 'Unit ')).join(', ')}
                            {(asg.itemIds?.length ?? 0) > 0
                              ? `${asg.unitIds.length > 0 ? ' • ' : ''}${asg.itemIds.length} bài Kho`
                              : ''}
                            {asg.dueAt ? ` • Hạn ${asg.dueAt}` : ''}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {(asg.itemIds?.length ?? 0) > 0 && (
                            <DuoButton
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setInspectAssignment(asg)}
                            >
                              <Code2 className="h-3.5 w-3.5" /> Kết quả & Code HS
                            </DuoButton>
                          )}
                          <button
                            type="button"
                            onClick={async () => {
                              if (!state.teacherSession) return;
                              await apiClient.teacherDeleteAssignment(state.teacherSession.token, asg.id);
                              await loadDashboard(dashboard.classroom.id);
                            }}
                            className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 rounded-xl cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: Phân tích lỗi sai */}
            {dashTab === 'mistakes' && (
              <div className="space-y-3">
                <p className="text-xs font-semibold text-slate-500">
                  Thống kê các câu hỏi học sinh trong lớp mắc lỗi nhiều nhất để thầy/cô ôn tập nhanh trên lớp:
                </p>
                {dashboard.commonMistakes.length === 0 ? (
                  <div className="text-sm font-bold text-slate-500 py-4">Chưa ghi nhận lỗi sai nào từ học sinh.</div>
                ) : (
                  dashboard.commonMistakes.map((m) => {
                    const info = getExerciseById(m.exerciseId);
                    return (
                      <div
                        key={m.exerciseId}
                        className="flex items-center justify-between gap-3 rounded-2xl border-2 border-slate-200 dark:border-slate-800 p-4"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs font-black">
                            <span className="rounded-lg bg-amber-100 dark:bg-amber-950 px-2.5 py-0.5 text-amber-800 dark:text-amber-300">
                              {info ? `Unit ${info.unit.number}` : 'Bài tập'}
                            </span>
                            <span className="text-slate-500">
                              {info ? conceptLabel(info.exercise.conceptTag) : m.exerciseId}
                            </span>
                          </div>
                          <div className="text-sm font-bold">{info?.exercise.prompt || m.exerciseId}</div>
                        </div>
                        <div className="shrink-0 rounded-xl bg-rose-100 dark:bg-rose-950 px-3 py-1.5 text-xs font-black text-rose-700 dark:text-rose-300">
                          {m.count} lượt sai
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* Tab 4: Quản lý danh sách học sinh */}
            {dashTab === 'students' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-4 rounded-2xl bg-slate-50 dark:bg-[#0E1726] border-2 border-slate-200 dark:border-slate-800 p-4">
                  <div>
                    <div className="text-sm font-black">Cho phép học sinh tự tham gia bằng Mã lớp</div>
                    <div className="text-xs font-semibold text-slate-500">
                      Tắt đi nếu bạn muốn chỉ những tài khoản do thầy/cô tạo mới được đăng nhập.
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={dashboard.classroom.allowSelfJoin}
                    onChange={handleToggleSelfJoin}
                    label={dashboard.classroom.allowSelfJoin ? 'Đang MỞ' : 'Đang KHÓA'}
                  />
                </div>

                <form
                  onSubmit={handleAddStudent}
                  className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 p-4 space-y-3"
                >
                  <h3 className="text-sm font-black">Tạo sẵn tài khoản học sinh</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      required
                      value={stName}
                      onChange={(e) => setStName(e.target.value)}
                      placeholder="Họ và tên"
                      className="rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2 text-sm font-bold"
                    />
                    <input
                      required
                      value={stUsername}
                      onChange={(e) => setStUsername(e.target.value)}
                      placeholder="Tên đăng nhập"
                      className="rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2 font-mono text-sm"
                    />
                    <input
                      required
                      value={stPin}
                      onChange={(e) => setStPin(e.target.value)}
                      placeholder="PIN (4-6 số)"
                      className="rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2 font-mono text-sm"
                    />
                  </div>
                  <DuoButton type="submit" variant="green" size="sm" disabled={busy}>
                    Thêm học sinh
                  </DuoButton>
                </form>

                <div className="space-y-2">
                  {dashboard.students.map((st) => (
                    <div
                      key={st.id}
                      className="flex items-center justify-between rounded-2xl border-2 border-slate-200 dark:border-slate-800 px-4 py-2.5 text-xs"
                    >
                      <span className="font-bold flex items-center gap-2.5">
                        <StudentAvatarMedallion avatar={st.avatar} size={30} />
                        <span>
                          {st.displayName} (<span className="font-mono">{st.username}</span>)
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ id: st.id, name: st.displayName })}
                        className="text-rose-500 hover:underline font-bold cursor-pointer"
                      >
                        Xóa khỏi lớp
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 5: Soạn bài & Kho GV */}
            {dashTab === 'bank' && state.teacherSession && (
              <TeacherBankTab
                token={state.teacherSession.token}
                onNotice={setNotice}
                onChanged={() => {
                  void refreshBankForAssign();
                }}
              />
            )}

            {/* Tab 6: Đội tuyển (Đề thi) */}
            {dashTab === 'contest' && state.teacherSession && (
              <TeacherContestPanel token={state.teacherSession.token} />
            )}
          </div>
        </div>
      )}

      {/* Modal Tạo lớp mới */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4">
          <form
            onSubmit={handleCreateClass}
            className="max-w-md w-full rounded-3xl bg-white dark:bg-[#131F2E] border-2 border-slate-200 dark:border-slate-700 p-6 space-y-4 shadow-2xl animate-pop"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black">Tạo Lớp học mới</h3>
              <button type="button" onClick={() => setShowCreateModal(false)} className="cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-black uppercase text-slate-500 mb-1">Tên lớp học</label>
              <input
                required
                value={newClassName}
                onChange={(e) => setNewClassName(e.target.value)}
                placeholder="VD: Tin học 10A1"
                className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3.5 py-2.5 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-black uppercase text-slate-500 mb-1">
                Mã lớp tùy chọn (để trống để tự sinh 6 ký tự)
              </label>
              <input
                value={newClassCode}
                onChange={(e) => setNewClassCode(e.target.value.toUpperCase())}
                placeholder="VD: PY10A1"
                className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3.5 py-2.5 font-mono text-sm uppercase"
              />
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <DuoButton type="button" variant="outline" size="sm" onClick={() => setShowCreateModal(false)}>
                Hủy
              </DuoButton>
              <DuoButton type="submit" variant="green" size="sm" disabled={busy}>
                Tạo lớp ngay
              </DuoButton>
            </div>
          </form>
        </div>
      )}

      {/* Modal Đặt lại PIN */}
      {pinTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4">
          <form
            onSubmit={submitResetPin}
            className="max-w-sm w-full rounded-3xl bg-white dark:bg-[#131F2E] border-2 border-slate-200 dark:border-slate-700 p-6 space-y-4 shadow-2xl animate-pop"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black">Đặt lại mã PIN</h3>
              <button type="button" onClick={() => setPinTarget(null)} className="cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs font-semibold text-slate-500">
              Cấp mã PIN mới (4–8 ký tự) cho học sinh <strong>{pinTarget.name}</strong>:
            </p>
            <input
              required
              value={pinDraft}
              onChange={(e) => setPinDraft(e.target.value)}
              className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3.5 py-2.5 font-mono text-sm font-bold"
            />
            <div className="flex justify-end gap-2.5">
              <DuoButton type="button" variant="outline" size="sm" onClick={() => setPinTarget(null)}>
                Hủy
              </DuoButton>
              <DuoButton type="submit" variant="amber" size="sm" disabled={busy}>
                Lưu PIN mới
              </DuoButton>
            </div>
          </form>
        </div>
      )}

      {/* Modal Xác nhận xóa học sinh */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4">
          <div className="max-w-sm w-full rounded-3xl bg-white dark:bg-[#131F2E] border-2 border-rose-300 dark:border-rose-800 p-6 space-y-4 shadow-2xl animate-pop">
            <h3 className="text-lg font-black text-rose-600 dark:text-rose-400">Xóa học sinh khỏi lớp?</h3>
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              Toàn bộ tiến độ đồng bộ trên lớp của <strong>{deleteTarget.name}</strong> sẽ bị gỡ khỏi lớp học này.
            </p>
            <div className="flex justify-end gap-2.5">
              <DuoButton type="button" variant="outline" size="sm" onClick={() => setDeleteTarget(null)}>
                Hủy
              </DuoButton>
              <DuoButton type="button" variant="red" size="sm" disabled={busy} onClick={confirmDeleteStudent}>
                Xóa học sinh
              </DuoButton>
            </div>
          </div>
        </div>
      )}

      {/* Modal xem bài code Ải Boss của học sinh */}
      {inspectStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4">
          <div className="max-w-2xl w-full max-h-[88vh] overflow-hidden flex flex-col rounded-3xl bg-white dark:bg-[#131F2E] border-2 border-slate-200 dark:border-slate-700 shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <StudentAvatarMedallion avatar={inspectStudent.avatar} size={34} />
                <h3 className="text-lg font-black">Bài nộp Ải Boss — {inspectStudent.displayName}</h3>
              </div>
              <button type="button" onClick={() => setInspectStudent(null)} className="cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-4">
              {inspectStudent.bossSubmissions.length === 0 ? (
                <p className="text-sm font-semibold text-slate-500">Học sinh này chưa nộp bài Ải Boss nào.</p>
              ) : (
                inspectStudent.bossSubmissions.map((sub) => (
                  <div key={sub.id} className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-black">
                      <span>{getNodeById(sub.nodeId)?.node.title ?? sub.nodeId}</span>
                      <span className={sub.passed ? 'text-emerald-600' : 'text-rose-600'}>
                        {sub.passed ? 'Đạt' : 'Chưa đạt'} ({sub.passedTests}/{sub.totalTests} test)
                      </span>
                    </div>
                    <MacCodeWindow filename={`${sub.nodeId}.py`} code={sub.code} />
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {inspectAssignment && state.teacherSession && (
        <AssignmentResultsModal
          token={state.teacherSession.token}
          assignment={inspectAssignment}
          onClose={() => setInspectAssignment(null)}
        />
      )}
    </div>
  );
};
