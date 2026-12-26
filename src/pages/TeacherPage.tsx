import React, { useCallback, useEffect, useRef, useState } from 'react';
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
  MessageCircleQuestion,
  Plus,
  ShieldCheck,
  TrendingUp,
  Trophy,
  UserPlus,
  Users,
} from 'lucide-react';
import { conceptLabel } from '../data/curriculum/conceptLabels.ts';
import { CURRICULUM_UNITS, TOTAL_NODES_COUNT, getUnitById } from '../data/curriculum/index.ts';
import {
  ApiHttpError,
  apiClient,
  type ClassDashboard,
  type ClassDashboardStudent,
  type TeacherClassSummary,
} from '../lib/apiClient.ts';
import { useSystemItems } from '../lib/bank/useSystemItems.ts';
import { copyText } from '../lib/clipboard.ts';
import { csvText, downloadCsv } from '../lib/csv.ts';
import { toDateStr } from '../lib/engine/progress.ts';
import { useAppStore } from '../store/useAppStore.tsx';
import { AssignTab } from '../components/teacher/AssignTab.tsx';
import { BossCodeDialog } from '../components/teacher/BossCodeDialog.tsx';
import { ClassStudentsTab } from '../components/teacher/ClassStudentsTab.tsx';
import { QuestionsTab } from '../components/teacher/QuestionsTab.tsx';
import { ResetPinDialog } from '../components/teacher/ResetPinDialog.tsx';
import { StudentProgressDialog } from '../components/teacher/StudentProgressDialog.tsx';
import { TeacherBankTab } from '../components/teacher/TeacherBankTab.tsx';
import { TeacherContestPanel } from '../components/teacher/TeacherContestPanel.tsx';
import { StudentAvatarMedallion } from '../components/icons/HeroAvatars.tsx';
import {
  BoltGem3DIcon,
  NavClassroom3DIcon,
  NavTeacher3DIcon,
  NodeCrownSword3DIcon,
  Unlock3DIcon,
} from '../components/icons/PyHeroIcons.tsx';
import { BibiMascot } from '../components/ui/BibiMascot.tsx';
import { Dialog, DialogHeader } from '../components/ui/Dialog.tsx';
import { DuoButton } from '../components/ui/DuoButton.tsx';
import { Toast, type ToastMessage } from '../components/ui/Toast.tsx';

const TABS = [
  { id: 'roster', label: 'Bảng điểm & Code Boss', icon: Users },
  { id: 'questions', label: 'Câu hỏi', icon: MessageCircleQuestion },
  { id: 'assign', label: 'Giao bài & Mở Chuyên đề', icon: BookOpenCheck },
  { id: 'bank', label: 'Soạn bài & Kho GV', icon: FileEdit },
  { id: 'contest', label: 'Đội tuyển (Đề thi)', icon: Trophy },
  { id: 'mistakes', label: 'Phân tích Lỗi sai', icon: BarChart3 },
  { id: 'students', label: 'Quản lý Lớp & Học sinh', icon: UserPlus },
] as const;

const WaitingBadge: React.FC<{ count: number }> = ({ count }) =>
  count > 0 && (
    <span aria-label={`${count} câu hỏi đang chờ`} className="rounded-full bg-rose-600 px-1.5 py-0.5 text-2xs font-black leading-none text-white">
      {count}
    </span>
  );

export const TeacherPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedClassId = searchParams.get('classId');
  const { state, setTeacherSession, signOutTeacher } = useAppStore();
  const token = state.teacherSession?.token ?? null;
  const [busy, setBusy] = useState(false);

  /** null = chưa tải xong */
  const [classes, setClasses] = useState<TeacherClassSummary[] | null>(null);
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [dashboard, setDashboard] = useState<ClassDashboard | null>(null);
  const { items: mistakeItems } = useSystemItems(dashboard?.commonMistakes.map((m) => m.exerciseId) ?? []);
  const [dashTab, setDashTab] = useState<(typeof TABS)[number]['id']>('roster');
  const [loadFailed, setLoadFailed] = useState(false);
  const [notice, setNotice] = useState<ToastMessage | null>(null);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newClassName, setNewClassName] = useState('');
  const [newClassCode, setNewClassCode] = useState('');
  const [codeStudent, setCodeStudent] = useState<ClassDashboardStudent | null>(null);
  const [progressStudent, setProgressStudent] = useState<ClassDashboardStudent | null>(null);
  const [pinStudent, setPinStudent] = useState<ClassDashboardStudent | null>(null);

  const notify = useCallback((text: string, ok = true) => setNotice({ text, ok }), []);
  const closeNotice = useCallback(() => setNotice(null), []);
  /** Phiên hết hạn thì về màn hình đăng nhập, lỗi khác thì hiện cho giáo viên biết */
  const notifyError = useCallback(
    (err: unknown, fallback: string) => {
      if (err instanceof ApiHttpError && err.status === 401) setTeacherSession(null);
      else notify(err instanceof Error ? err.message : fallback, false);
    },
    [notify, setTeacherSession],
  );

  const loadClasses = useCallback(async () => {
    if (!token) return;
    try {
      const { classes: list } = await apiClient.teacherClasses(token);
      setClasses(list);
      setLoadFailed(false);
      // ?classId= chỉ chọn lớp lúc mở trang, sau đó giữ lớp giáo viên đang xem
      setSelectedClassId(
        (current) => [current, requestedClassId].find((id) => list.some((c) => c.id === id)) ?? list[0]?.id ?? null,
      );
    } catch (err) {
      setLoadFailed(true);
      notifyError(err, 'Không tải được danh sách lớp.');
    }
  }, [token, requestedClassId, notifyError]);

  const selectedRef = useRef<string | null>(null);
  const loadDashboard = useCallback(
    async (classId: string) => {
      if (!token) return;
      setLoadFailed(false);
      try {
        const res = await apiClient.teacherDashboard(token, classId);
        // Đã chuyển sang lớp khác trong lúc chờ thì bỏ dữ liệu này
        if (selectedRef.current === classId) setDashboard(res);
      } catch (err) {
        if (selectedRef.current !== classId) return;
        setLoadFailed(true);
        notifyError(err, 'Không tải được dữ liệu lớp.');
      }
    },
    [token, notifyError],
  );

  useEffect(() => {
    void loadClasses();
  }, [loadClasses]);

  useEffect(() => {
    selectedRef.current = selectedClassId;
    if (selectedClassId) void loadDashboard(selectedClassId);
  }, [selectedClassId, loadDashboard]);

  const handleLogout = async () => {
    await signOutTeacher();
    setClasses(null);
    setSelectedClassId(null);
    setDashboard(null);
  };

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !newClassName.trim()) return;
    setBusy(true);
    try {
      const res = await apiClient.teacherCreateClass(token, {
        name: newClassName.trim(),
        customCode: newClassCode.trim() || undefined,
      });
      setNewClassName('');
      setNewClassCode('');
      setShowCreateModal(false);
      await loadClasses();
      setSelectedClassId(res.classroom.id);
      notify(`Đã tạo lớp ${res.classroom.name} (Mã lớp: ${res.classroom.code})`);
    } catch (err) {
      notifyError(err, 'Không thể tạo lớp.');
    } finally {
      setBusy(false);
    }
  };

  const dashboardId = dashboard?.classroom.id;
  const waitingQuestions = classes?.find((c) => c.id === dashboardId)?.waitingQuestions ?? 0;
  const saveWaitingCount = useCallback(
    (count: number) =>
      setClasses((list) => list?.map((c) => (c.id === dashboardId ? { ...c, waitingQuestions: count } : c)) ?? null),
    [dashboardId],
  );

  const classSaves = useRef<Promise<unknown>>(Promise.resolve());
  /** Hiện thay đổi ngay rồi gửi lần lượt, để bấm nhanh nhiều Unit không mất lần bấm nào. Trả về false nếu chưa lưu được. */
  const saveClassChange = async (change: {
    name?: string;
    unlockedUnits?: string[];
    allowSelfJoin?: boolean;
  }): Promise<boolean> => {
    if (!token || !dashboard) return false;
    const before = dashboard.classroom;
    const classId = before.id;
    setDashboard({ ...dashboard, classroom: { ...before, ...change } });
    const save = classSaves.current.then(() => apiClient.teacherUpdateClass(token, classId, change));
    classSaves.current = save.catch(() => undefined);
    try {
      await save;
      if (change.name) setClasses((list) => list?.map((c) => (c.id === classId ? { ...c, name: change.name! } : c)) ?? null);
      return true;
    } catch (err) {
      notifyError(err, 'Chưa lưu được thay đổi của lớp.');
      setDashboard((d) => (d?.classroom.id === classId ? { ...d, classroom: before } : d));
      void loadDashboard(classId);
      return false;
    }
  };

  const handleToggleUnlockUnit = (unitId: string) => {
    if (!dashboard) return;
    const current = dashboard.classroom.unlockedUnits;
    void saveClassChange({
      unlockedUnits: current.includes(unitId) ? current.filter((u) => u !== unitId) : [...current, unitId],
    });
  };

  const handleClassDeleted = async () => {
    setDashboard(null);
    setSelectedClassId(null);
    setDashTab('roster');
    await loadClasses();
  };

  const handleExportCsv = () => {
    if (!dashboard) return;
    // Ghi số riêng, không ghi dạng "3/23" vì Excel tự đổi thành ngày tháng
    const header = [
      'STT',
      'Họ và tên',
      'Tên đăng nhập',
      'XP',
      'Streak',
      `Chặng hoàn thành (trên ${TOTAL_NODES_COUNT})`,
      `Ải Boss đạt (trên ${CURRICULUM_UNITS.length})`,
      'Cập nhật',
    ];
    const rows = dashboard.students.map((st, idx) => [
      idx + 1,
      csvText(st.displayName),
      csvText(st.username),
      st.xp,
      st.streak,
      st.completedCount,
      st.bossPassedCount,
      toDateStr(new Date(st.updatedAt)),
    ]);
    downloadCsv(`bang-diem-${dashboard.classroom.code}.csv`, [header, ...rows]);
  };

  if (!state.teacherSession || !token) {
    return (
      <div className="max-w-md mx-auto">
        <div className="rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-6 space-y-4 text-center shadow-[0_5px_0_#E2E8F0] dark:shadow-[0_5px_0_#090F1A]">
          <NavTeacher3DIcon size={48} className="mx-auto" />
          <h1 className="text-xl font-black">Khu vực dành cho Giáo viên</h1>
          <p className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 leading-relaxed">
            Bạn đang đăng nhập bằng tài khoản Học sinh (<strong>{state.studentSession?.student.displayName}</strong>).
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

  const avgXp =
    dashboard && dashboard.students.length > 0
      ? Math.round(dashboard.students.reduce((s, st) => s + st.xp, 0) / dashboard.students.length)
      : 0;
  const totalBossClears = dashboard
    ? dashboard.students.reduce((s, st) => s + st.bossPassedCount, 0)
    : 0;
  const switchingClass = Boolean(dashboard) && dashboard?.classroom.id !== selectedClassId;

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
        {classes && classes.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            <span className="text-xs font-black uppercase text-slate-500 dark:text-slate-400 mr-1">Lớp của bạn:</span>
            {classes.map((c) => {
              const active = selectedClassId === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => (active ? void loadDashboard(c.id) : setSelectedClassId(c.id))}
                  title={active ? 'Bấm để tải lại dữ liệu lớp' : undefined}
                  className={`inline-flex items-center gap-2 rounded-2xl border-2 px-3.5 py-2 text-xs font-black transition cursor-pointer ${
                    active
                      ? 'bg-purple-50 border-purple-500 text-purple-900 shadow-[0_3px_0_#A855F7] dark:bg-purple-950/60 dark:border-purple-500 dark:text-purple-100 dark:shadow-[0_3px_0_#581C87]'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 dark:bg-[#0B1220] dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span>{c.name}</span>
                  <span className="font-mono rounded-lg bg-purple-100 dark:bg-purple-900/70 px-1.5 py-0.5 text-2xs text-purple-800 dark:text-purple-200">
                    {c.code}
                  </span>
                  <span className="text-slate-600 dark:text-slate-300 font-bold">({c.studentCount})</span>
                  <WaitingBadge count={c.waitingQuestions} />
                </button>
              );
            })}
          </div>
        )}
      </div>

      <Toast message={notice} onClose={closeNotice} />

      {!dashboard && (classes === null || classes.length > 0) ? (
        <div className="rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-8 text-center space-y-4">
          <p className="text-sm font-bold text-slate-500 dark:text-slate-400">
            {loadFailed ? 'Chưa tải được dữ liệu lớp.' : 'Đang tải lớp học…'}
          </p>
          {loadFailed && (
            <DuoButton
              variant="blue"
              size="md"
              onClick={() => {
                setLoadFailed(false);
                void (selectedClassId ? loadDashboard(selectedClassId) : loadClasses());
              }}
            >
              Thử lại
            </DuoButton>
          )}
        </div>
      ) : !dashboard ? (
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
        <div
          aria-busy={switchingClass}
          className={`space-y-6 transition-opacity ${switchingClass ? 'opacity-40 pointer-events-none' : ''}`}
        >
          {/* 4 Thẻ KPI Tổng quan lớp */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-4 flex items-center gap-3 shadow-[0_3px_0_#E2E8F0] dark:shadow-[0_3px_0_#090F1A]">
              <NavClassroom3DIcon size={36} />
              <div>
                <div className="text-2xs font-black uppercase text-slate-500 dark:text-slate-400">Sĩ số lớp</div>
                <div className="text-2xl font-black">{dashboard.students.length}</div>
              </div>
            </div>
            <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-4 flex items-center gap-3 shadow-[0_3px_0_#E2E8F0] dark:shadow-[0_3px_0_#090F1A]">
              <BoltGem3DIcon size={34} />
              <div>
                <div className="text-2xs font-black uppercase text-slate-500 dark:text-slate-400">XP Trung bình</div>
                <div className="text-2xl font-black text-sky-700 dark:text-sky-400">{avgXp}</div>
              </div>
            </div>
            <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-4 flex items-center gap-3 shadow-[0_3px_0_#E2E8F0] dark:shadow-[0_3px_0_#090F1A]">
              <NodeCrownSword3DIcon size={36} />
              <div>
                <div className="text-2xs font-black uppercase text-slate-500 dark:text-slate-400">Lượt đạt Boss</div>
                <div className="text-2xl font-black text-purple-600 dark:text-purple-400">{totalBossClears}</div>
              </div>
            </div>
            <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-4 flex items-center gap-3 shadow-[0_3px_0_#E2E8F0] dark:shadow-[0_3px_0_#090F1A]">
              <Unlock3DIcon size={34} />
              <div>
                <div className="text-2xs font-black uppercase text-slate-500 dark:text-slate-400">Unit mở sớm</div>
                <div className="text-2xl font-black text-emerald-700 dark:text-emerald-400">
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
                <div className="flex items-center gap-2 mt-1 text-xs font-bold text-slate-500 dark:text-slate-400">
                  <span>
                    Mã tham gia lớp:{' '}
                    <strong className="font-mono text-sm text-purple-600 dark:text-purple-400">
                      {dashboard.classroom.code}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      const { code } = dashboard.classroom;
                      const copied = await copyText(code);
                      notify(copied ? `Đã sao chép mã lớp ${code}` : `Trình duyệt không cho sao chép. Mã lớp là ${code}`, copied);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                  >
                    <Copy className="h-3 w-3" /> Chép
                  </button>
                </div>
              </div>
              <DuoButton variant="outline" size="sm" onClick={handleExportCsv}>
                <Download className="h-4 w-4" /> Xuất bảng điểm CSV
              </DuoButton>
            </div>

            {/* Tabs */}
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-2.5">
              {TABS.map((t) => {
                const Icon = t.icon;
                const active = dashTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDashTab(t.id)}
                    className={`inline-flex items-center gap-2 rounded-2xl px-3 sm:px-4 py-2.5 text-left text-xs font-black border-2 transition cursor-pointer ${
                      active
                        ? 'bg-purple-50 border-purple-500 text-purple-900 shadow-[0_3px_0_#A855F7] dark:bg-purple-950/50 dark:text-purple-100 dark:shadow-[0_3px_0_#581C87]'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 dark:bg-[#0B1220] dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" /> {t.label}
                    {t.id === 'questions' && <WaitingBadge count={waitingQuestions} />}
                  </button>
                );
              })}
            </div>

            {dashTab === 'roster' && (
              <div className="overflow-x-auto">
                {dashboard.students.length === 0 ? (
                  <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 py-4">
                    Chưa có học sinh nào trong lớp. Gửi mã lớp <strong>{dashboard.classroom.code}</strong> để học sinh tự vào,
                    hoặc tạo tài khoản cho cả lớp ở thẻ "Quản lý Lớp &amp; Học sinh".
                  </p>
                ) : (
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b-2 border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                        <th className="py-2.5 pr-3 font-black">Học sinh</th>
                        <th className="py-2.5 px-3 font-black">XP</th>
                        <th className="hidden sm:table-cell py-2.5 px-3 font-black">Tiến độ Chặng</th>
                        <th className="hidden sm:table-cell py-2.5 px-3 font-black">Ải Boss</th>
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
                                <span className="hidden sm:inline-flex shrink-0">
                                  <StudentAvatarMedallion avatar={st.avatar} size={36} />
                                </span>
                                <div>
                                  <div className="font-black">{st.displayName}</div>
                                  <div className="font-mono text-2xs text-slate-500 dark:text-slate-400">@{st.username}</div>
                                  {/* Màn hẹp không đủ chỗ cho hai cột này nên gộp vào dưới tên */}
                                  <div className="sm:hidden text-2xs font-bold text-slate-600 dark:text-slate-300">
                                    {st.completedCount}/{TOTAL_NODES_COUNT} chặng • {st.bossPassedCount}/{CURRICULUM_UNITS.length} Boss
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-3 font-black text-sky-700 dark:text-sky-400">{st.xp}</td>
                            <td className="hidden sm:table-cell py-3 px-3">
                              <div className="flex items-center gap-2 min-w-[120px]">
                                <div className="flex-1 h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                                  <div className="h-full bg-[#58CC02] rounded-full" style={{ width: `${pct}%` }} />
                                </div>
                                <span className="font-bold text-xs">
                                  {st.completedCount}/{TOTAL_NODES_COUNT}
                                </span>
                              </div>
                            </td>
                            <td className="hidden sm:table-cell py-3 px-3">
                              <span className="rounded-lg bg-purple-100 dark:bg-purple-950/70 px-2.5 py-1 text-xs font-black text-purple-700 dark:text-purple-300">
                                {st.bossPassedCount}/{CURRICULUM_UNITS.length}
                              </span>
                            </td>
                            <td className="py-3 pl-1 sm:pl-3 text-right space-x-1.5 sm:space-x-2 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setProgressStudent(st)}
                                aria-label={`Xem tiến bộ của ${st.displayName}`}
                                className="inline-flex items-center gap-1 rounded-xl border border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/60 px-2 sm:px-3 py-1.5 text-xs font-bold text-sky-800 dark:text-sky-200 cursor-pointer"
                              >
                                <TrendingUp className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Tiến bộ</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setCodeStudent(st)}
                                aria-label={`Xem code Boss của ${st.displayName} (${st.bossSubmissionCount})`}
                                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 sm:px-3 py-1.5 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                              >
                                <Code2 className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Code</span> ({st.bossSubmissionCount})
                              </button>
                              <button
                                type="button"
                                onClick={() => setPinStudent(st)}
                                aria-label={`Đặt lại mã PIN của ${st.displayName}`}
                                className="inline-flex items-center gap-1 rounded-xl bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 px-2 sm:px-2.5 py-1.5 text-xs font-bold text-amber-800 dark:text-amber-300 cursor-pointer"
                              >
                                <KeyRound className="h-3.5 w-3.5" /> <span className="hidden sm:inline">PIN</span>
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

            {/* Hai thẻ có nhiều nội dung đang nhập nên chỉ ẩn đi, không gỡ khỏi trang */}
            <div hidden={dashTab !== 'assign'}>
              <AssignTab
                token={token}
                dashboard={dashboard}
                active={dashTab === 'assign'}
                notify={notify}
                notifyError={notifyError}
                onToggleUnlock={handleToggleUnlockUnit}
                onChanged={() => loadDashboard(dashboard.classroom.id)}
              />
            </div>
            <div hidden={dashTab !== 'students'}>
              <ClassStudentsTab
                key={dashboard.classroom.id}
                token={token}
                dashboard={dashboard}
                notify={notify}
                notifyError={notifyError}
                onSaveClass={saveClassChange}
                onResetPin={setPinStudent}
                onChanged={async () => {
                  await Promise.all([loadDashboard(dashboard.classroom.id), loadClasses()]);
                }}
                onClassDeleted={handleClassDeleted}
              />
            </div>

            {/* Phân tích lỗi sai */}
            {dashTab === 'mistakes' && (
              <div className="space-y-3">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Thống kê các câu hỏi học sinh trong lớp mắc lỗi nhiều nhất để thầy/cô ôn tập nhanh trên lớp:
                </p>
                {dashboard.commonMistakes.length === 0 ? (
                  <div className="text-sm font-bold text-slate-500 dark:text-slate-400 py-4">Chưa ghi nhận lỗi sai nào từ học sinh.</div>
                ) : (
                  dashboard.commonMistakes.map((m) => {
                    const info = mistakeItems.get(m.exerciseId);
                    return (
                      <div
                        key={m.exerciseId}
                        className="flex items-center justify-between gap-3 rounded-2xl border-2 border-slate-200 dark:border-slate-800 p-4"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs font-black">
                            <span className="shrink-0 whitespace-nowrap rounded-lg bg-amber-100 dark:bg-amber-950 px-2.5 py-0.5 text-amber-800 dark:text-amber-300">
                              {info ? `Unit ${getUnitById(info.unitId)?.number}` : 'Bài tập'}
                            </span>
                            <span className="text-slate-500 dark:text-slate-400">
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

            {dashTab === 'questions' && (
              <QuestionsTab
                key={dashboard.classroom.id}
                token={token}
                classId={dashboard.classroom.id}
                notify={notify}
                notifyError={notifyError}
                onWaitingChange={saveWaitingCount}
              />
            )}
            {dashTab === 'bank' && <TeacherBankTab token={token} onNotice={notify} />}
            {dashTab === 'contest' && <TeacherContestPanel token={token} />}
          </div>
        </div>
      )}

      {showCreateModal && (
        <Dialog label="Tạo lớp học mới" onClose={() => setShowCreateModal(false)}>
          <form onSubmit={handleCreateClass} className="space-y-4">
            <DialogHeader title="Tạo lớp học mới" onClose={() => setShowCreateModal(false)} />
            <label className="block text-xs font-black text-slate-600 dark:text-slate-300">
              Tên lớp học
              <input
                data-autofocus
                required
                minLength={2}
                value={newClassName}
                onChange={(e) => setNewClassName(e.target.value)}
                placeholder="VD: Tin học 10A1"
                className="mt-1 w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3.5 py-2.5 text-sm font-bold"
              />
            </label>
            <label className="block text-xs font-black text-slate-600 dark:text-slate-300">
              Mã lớp (để trống thì tự tạo 6 ký tự)
              <input
                value={newClassCode}
                onChange={(e) => setNewClassCode(e.target.value.toUpperCase())}
                placeholder="VD: PY10A1"
                className="mt-1 w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3.5 py-2.5 font-mono text-sm uppercase"
              />
            </label>
            <div className="flex justify-end gap-2.5 pt-2">
              <DuoButton type="button" variant="outline" size="sm" onClick={() => setShowCreateModal(false)}>
                Hủy
              </DuoButton>
              <DuoButton type="submit" variant="green" size="sm" disabled={busy}>
                Tạo lớp ngay
              </DuoButton>
            </div>
          </form>
        </Dialog>
      )}

      {pinStudent && (
        <ResetPinDialog
          token={token}
          student={pinStudent}
          notify={notify}
          notifyError={notifyError}
          onClose={() => setPinStudent(null)}
        />
      )}
      {codeStudent && <BossCodeDialog token={token} student={codeStudent} onClose={() => setCodeStudent(null)} />}
      {progressStudent && dashboard && (
        <StudentProgressDialog
          token={token}
          student={progressStudent}
          className={dashboard.classroom.name}
          onClose={() => setProgressStudent(null)}
        />
      )}
    </div>
  );
};
