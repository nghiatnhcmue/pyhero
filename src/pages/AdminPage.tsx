import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Eye,
  KeyRound,
  Layers,
  LogOut,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  School,
  Settings2,
  Shield,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  X,
  Zap,
} from 'lucide-react';
import {
  apiClient,
  type AdminOverviewData,
  type AdminSettingsData,
} from '../lib/apiClient.ts';
import { useAppStore } from '../store/useAppStore.tsx';
import {
  GoogleSignInButton,
  invalidateAuthConfigCache,
  useAuthConfig,
} from '../components/auth/GoogleSignInButton.tsx';
import {
  BoltGem3DIcon,
  NavAdmin3DIcon,
  NavClassroom3DIcon,
  NavTeacher3DIcon,
  NodeCrownSword3DIcon,
} from '../components/icons/PyHeroIcons.tsx';
import { AdminBankTab } from '../components/admin/AdminBankTab.tsx';
import { DuoButton } from '../components/ui/DuoButton.tsx';

export const AdminPage: React.FC = () => {
  const navigate = useNavigate();
  const authConfig = useAuthConfig();
  const { state, setTeacherSession, signOutTeacher } = useAppStore();
  const isAdminSession = Boolean(state.teacherSession?.teacher.isAdmin);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [tab, setTab] = useState<'teachers' | 'classes' | 'bank' | 'settings'>('teachers');
  const [notice, setNotice] = useState<string | null>(null);

  // Modal Tạo GV / Admin
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newDisplayName, setNewDisplayName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newIsAdmin, setNewIsAdmin] = useState(false);

  // Custom 3D modals thay window.prompt / window.confirm
  const [pwdTarget, setPwdTarget] = useState<{ id: string; username: string; displayName: string } | null>(null);
  const [pwdDraft, setPwdDraft] = useState('pyhero2026');
  const [deleteTeacherTarget, setDeleteTeacherTarget] = useState<{ id: string; username: string } | null>(null);
  const [deleteClassTarget, setDeleteClassTarget] = useState<{ id: string; code: string; name: string } | null>(null);

  // State Cấu hình Google & Hệ thống
  const [settingsForm, setSettingsForm] = useState<AdminSettingsData>({
    googleClientId: '',
    firebaseApiKey: '',
    firebaseProjectId: '',
    firebaseAuthDomain: '',
    adminEmails: '',
    teacherInviteCode: '',
    demoAccountsEnabled: true,
  });
  const [firebasePaste, setFirebasePaste] = useState('');
  const [testResult, setTestResult] = useState<{ ok: boolean; msg: string } | null>(null);
  const [testingKey, setTestingKey] = useState(false);

  const loadOverview = useCallback(async () => {
    if (!state.teacherSession || !state.teacherSession.teacher.isAdmin) return;
    try {
      const [ovRes, cfgRes] = await Promise.all([
        apiClient.adminOverview(state.teacherSession.token),
        apiClient.adminGetSettings(state.teacherSession.token),
      ]);
      setOverview({ stats: ovRes.stats, teachers: ovRes.teachers, classrooms: ovRes.classrooms });
      setSettingsForm(cfgRes.settings);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Không tải được dữ liệu quản trị.');
    }
  }, [state.teacherSession]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setBusy(true);
    try {
      const res = await apiClient.adminLogin({ username: username.trim(), password });
      setTeacherSession({ token: res.token, teacher: res.teacher });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Đăng nhập Admin thất bại.');
    } finally {
      setBusy(false);
    }
  };

  const handleDemoAdminLogin = async () => {
    setAuthError(null);
    setBusy(true);
    try {
      const res = await apiClient.adminLogin({ username: 'admin', password: 'admin12345' });
      setTeacherSession({ token: res.token, teacher: res.teacher });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Không đăng nhập được Admin mẫu.');
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleAdmin = async (credential: string) => {
    setAuthError(null);
    setBusy(true);
    try {
      const res = await apiClient.googleAuth({ idToken: credential, role: 'admin' });
      if (res.teacher) {
        setTeacherSession({ token: res.token, teacher: res.teacher });
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Đăng nhập Google Admin thất bại.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    await signOutTeacher();
    setOverview(null);
  };

  const handleCreateTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.teacherSession) return;
    setBusy(true);
    try {
      const res = await apiClient.adminCreateTeacher(state.teacherSession.token, {
        username: newUsername.trim(),
        displayName: newDisplayName.trim(),
        email: newEmail.trim() || undefined,
        password: newPassword,
        isAdmin: newIsAdmin,
      });
      setShowCreateModal(false);
      setNewUsername('');
      setNewDisplayName('');
      setNewEmail('');
      setNewPassword('');
      setNewIsAdmin(false);
      setNotice(`Đã tạo tài khoản ${res.teacher.isAdmin ? 'Admin' : 'Giáo viên'} @${res.teacher.username}.`);
      await loadOverview();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Không tạo được tài khoản.');
    } finally {
      setBusy(false);
    }
  };

  const handleSetStatus = async (
    teacherId: string,
    status: 'active' | 'suspended',
    successMessage: string,
  ) => {
    if (!state.teacherSession) return;
    try {
      await apiClient.adminUpdateTeacher(state.teacherSession.token, teacherId, { status });
      setNotice(successMessage);
      await loadOverview();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Không cập nhật được trạng thái tài khoản.');
    }
  };

  const handleToggleAdmin = async (teacherId: string, nextIsAdmin: boolean) => {
    if (!state.teacherSession) return;
    try {
      await apiClient.adminUpdateTeacher(state.teacherSession.token, teacherId, { isAdmin: nextIsAdmin });
      setNotice(nextIsAdmin ? 'Đã cấp quyền Admin.' : 'Đã thu hồi quyền Admin.');
      await loadOverview();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Không cập nhật được quyền.');
    }
  };

  const submitResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.teacherSession || !pwdTarget) return;
    setBusy(true);
    try {
      await apiClient.adminUpdateTeacher(state.teacherSession.token, pwdTarget.id, { password: pwdDraft });
      setNotice(`Đã đặt lại mật khẩu cho @${pwdTarget.username}.`);
      setPwdTarget(null);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Không đổi được mật khẩu.');
    } finally {
      setBusy(false);
    }
  };

  const confirmDeleteTeacher = async () => {
    if (!state.teacherSession || !deleteTeacherTarget) return;
    setBusy(true);
    try {
      await apiClient.adminDeleteTeacher(state.teacherSession.token, deleteTeacherTarget.id);
      setNotice(`Đã xóa tài khoản @${deleteTeacherTarget.username}.`);
      setDeleteTeacherTarget(null);
      await loadOverview();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Không xóa được tài khoản.');
    } finally {
      setBusy(false);
    }
  };

  const confirmDeleteClass = async () => {
    if (!state.teacherSession || !deleteClassTarget) return;
    setBusy(true);
    try {
      await apiClient.adminDeleteClass(state.teacherSession.token, deleteClassTarget.id);
      setNotice(`Đã xóa lớp ${deleteClassTarget.code}.`);
      setDeleteClassTarget(null);
      await loadOverview();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Không xóa được lớp học.');
    } finally {
      setBusy(false);
    }
  };

  const handleResetDemo = async () => {
    if (!state.teacherSession) return;
    setBusy(true);
    try {
      await apiClient.adminResetDemo(state.teacherSession.token);
      setNotice('Đã khôi phục đầy đủ dữ liệu tài khoản mẫu (admin, gv, hs, lớp DEMO10).');
      await loadOverview();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Không khôi phục được dữ liệu mẫu.');
    } finally {
      setBusy(false);
    }
  };

  const handleFirebasePaste = (raw: string) => {
    setFirebasePaste(raw);
    const apiKeyMatch = raw.match(/apiKey["']?\s*:\s*["']([^"']+)["']/);
    const projectIdMatch = raw.match(/projectId["']?\s*:\s*["']([^"']+)["']/);
    const authDomainMatch = raw.match(/authDomain["']?\s*:\s*["']([^"']+)["']/);
    if (apiKeyMatch || projectIdMatch || authDomainMatch) {
      setSettingsForm((prev) => ({
        ...prev,
        ...(apiKeyMatch ? { firebaseApiKey: apiKeyMatch[1].trim() } : {}),
        ...(projectIdMatch ? { firebaseProjectId: projectIdMatch[1].trim() } : {}),
        ...(authDomainMatch
          ? { firebaseAuthDomain: authDomainMatch[1].trim() }
          : projectIdMatch
            ? { firebaseAuthDomain: `${projectIdMatch[1].trim()}.firebaseapp.com` }
            : {}),
      }));
      setNotice('Đã trích xuất cấu hình Firebase vào biểu mẫu bên dưới.');
    }
  };

  const handleTestFirebaseKey = async () => {
    const key = settingsForm.firebaseApiKey.trim();
    if (!key) {
      setTestResult({ ok: false, msg: 'Vui lòng nhập Firebase Web API Key trước khi kiểm tra.' });
      return;
    }
    setTestingKey(true);
    setTestResult(null);
    try {
      const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:createAuthUri?key=${encodeURIComponent(key)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ continueUri: window.location.origin, providerId: 'google.com' }),
      });
      const data = (await res.json()) as { error?: { message?: string }; providerId?: string };
      if (!res.ok || data.error) {
        setTestResult({ ok: false, msg: data.error?.message || `Google từ chối API Key (${res.status}).` });
      } else {
        setTestResult({
          ok: true,
          msg: 'Kết nối Google Identity Toolkit thành công! Cửa sổ đăng nhập Google sẵn sàng hoạt động.',
        });
      }
    } catch {
      setTestResult({ ok: false, msg: 'Không kết nối được tới Google Identity Toolkit (lỗi mạng).' });
    } finally {
      setTestingKey(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.teacherSession) return;
    setBusy(true);
    setNotice(null);
    try {
      const res = await apiClient.adminUpdateSettings(state.teacherSession.token, settingsForm);
      setSettingsForm(res.settings);
      invalidateAuthConfigCache();
      setNotice('Đã lưu cấu hình Google & Hệ thống lên D1! Toàn bộ ứng dụng đã áp dụng ngay.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Không lưu được cấu hình.');
    } finally {
      setBusy(false);
    }
  };

  if (!state.teacherSession && state.studentSession) {
    return (
      <div className="max-w-md mx-auto">
        <div className="rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-6 space-y-4 text-center shadow-[0_5px_0_#E2E8F0] dark:shadow-[0_5px_0_#090F1A]">
          <NavAdmin3DIcon size={48} className="mx-auto" />
          <h1 className="text-xl font-black">Khu vực dành cho Quản trị viên</h1>
          <p className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 leading-relaxed">
            Bạn đang đăng nhập bằng tài khoản Học sinh (<strong>{state.studentSession.student.displayName}</strong>).
            Chỉ tài khoản Admin mới được truy cập trang này.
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

  if (!state.teacherSession || !isAdminSession) {
    return (
      <div className="max-w-md mx-auto">
        <div className="rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-6 space-y-5 shadow-[0_5px_0_#E2E8F0] dark:shadow-[0_5px_0_#090F1A]">
          <div className="flex items-center gap-3.5">
            <NavAdmin3DIcon size={48} />
            <div>
              <h1 className="text-xl font-black">Cổng Quản Trị Hệ Thống</h1>
              <p className="text-xs font-semibold text-slate-500">
                Quản lý tài khoản Giáo viên, lớp học và phân quyền Admin PyHero.
              </p>
            </div>
          </div>

          {state.teacherSession && !isAdminSession && (
            <div className="rounded-2xl border-2 border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-3 text-xs font-bold text-amber-800 dark:text-amber-200 space-y-2">
              <div>
                Bạn đang đăng nhập bằng tài khoản Giáo viên{' '}
                <strong className="font-mono">@{state.teacherSession.teacher.username}</strong> (không phải Admin).
              </div>
              <DuoButton size="sm" variant="outline" onClick={handleLogout}>
                Đăng xuất để vào Admin
              </DuoButton>
            </div>
          )}

          {authError && (
            <div className="rounded-xl bg-rose-50 dark:bg-rose-950/60 border-2 border-rose-300 px-3 py-2 text-xs font-bold text-rose-700 dark:text-rose-200">
              {authError}
            </div>
          )}

          <GoogleSignInButton
            label="Đăng nhập Admin bằng Google"
            disabled={busy}
            onCredential={handleGoogleAdmin}
            onError={setAuthError}
          />

          <div className="relative flex items-center gap-3 text-[11px] font-black uppercase text-slate-400">
            <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
            <span>hoặc tài khoản Admin</span>
            <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-3">
            <div>
              <label className="block text-xs font-black uppercase text-slate-500 mb-1">Tên đăng nhập Admin</label>
              <input
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="VD: admin"
                className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2.5 font-mono text-sm font-bold focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-slate-500 mb-1">Mật khẩu Admin</label>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2.5 text-sm font-bold focus:outline-none focus:border-amber-500"
              />
            </div>

            <DuoButton type="submit" variant="amber" size="lg" fullWidth disabled={busy}>
              {busy ? 'Đang xác thực...' : 'ĐĂNG NHẬP QUẢN TRỊ VIÊN'}
            </DuoButton>
          </form>

          {authConfig.demoAccountsEnabled && (
            <div className="rounded-2xl border-2 border-amber-200 dark:border-amber-800/80 bg-amber-50/70 dark:bg-amber-950/30 p-3.5 space-y-2">
              <div className="text-[11px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-300">
                Tài khoản Admin Mẫu (Test nhanh)
              </div>
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                <span>
                  User: <code className="font-mono font-black text-amber-700 dark:text-amber-300">admin</code> • Pass:{' '}
                  <code className="font-mono font-black text-amber-700 dark:text-amber-300">admin12345</code>
                </span>
                <DuoButton type="button" size="sm" variant="amber" disabled={busy} onClick={handleDemoAdminLogin}>
                  Vào ngay
                </DuoButton>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Admin */}
      <div className="rounded-3xl bg-white dark:bg-[#131F2E] border-2 border-slate-200 dark:border-slate-800 p-5 shadow-[0_4px_0_#E2E8F0] dark:shadow-[0_4px_0_#090F1A] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <NavAdmin3DIcon size={46} />
          <div>
            <div className="text-xs font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Hệ thống Quản trị PyHero
            </div>
            <h1 className="text-xl sm:text-2xl font-black">{state.teacherSession.teacher.displayName}</h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <DuoButton variant="green" size="sm" onClick={() => setShowCreateModal(true)}>
            <Plus className="h-4 w-4" /> Tạo GV / Admin
          </DuoButton>
          <DuoButton variant="blue" size="sm" onClick={handleResetDemo} disabled={busy}>
            <RotateCcw className="h-4 w-4" /> Reset Dữ liệu Mẫu
          </DuoButton>
          <DuoButton variant="outline" size="sm" onClick={() => navigate('/teacher')}>
            <NavTeacher3DIcon size={16} /> Cổng GV
          </DuoButton>
          <DuoButton variant="outline" size="sm" onClick={loadOverview}>
            <RefreshCw className="h-4 w-4" /> Tải lại
          </DuoButton>
          <DuoButton variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4" /> Đăng xuất
          </DuoButton>
        </div>
      </div>

      {notice && (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border-2 border-emerald-300 dark:border-emerald-800 px-4 py-3 text-sm font-bold text-emerald-800 dark:text-emerald-200 flex items-center justify-between">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)} className="cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* 6 KPI Tổng quan hệ thống */}
      {overview && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-3.5 shadow-[0_3px_0_#E2E8F0] dark:shadow-[0_3px_0_#090F1A]">
              <div className="text-[11px] font-black uppercase text-slate-400">Giáo viên / Admin</div>
              <div className="text-2xl font-black mt-1 text-purple-600 dark:text-purple-400">
                {overview.stats.teacherCount}
              </div>
              {Boolean(overview.stats.pendingTeacherCount) && (
                <div className="mt-1 text-[11px] font-black text-amber-600 dark:text-amber-400">
                  {overview.stats.pendingTeacherCount} chờ duyệt
                </div>
              )}
            </div>
            <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-3.5 shadow-[0_3px_0_#E2E8F0] dark:shadow-[0_3px_0_#090F1A]">
              <div className="text-[11px] font-black uppercase text-slate-400">Lớp học</div>
              <div className="text-2xl font-black mt-1 text-sky-600 dark:text-sky-400">
                {overview.stats.classCount}
              </div>
            </div>
            <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-3.5 shadow-[0_3px_0_#E2E8F0] dark:shadow-[0_3px_0_#090F1A]">
              <div className="text-[11px] font-black uppercase text-slate-400">Học sinh</div>
              <div className="text-2xl font-black mt-1 text-emerald-600 dark:text-emerald-400">
                {overview.stats.studentCount}
              </div>
            </div>
            <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-3.5 shadow-[0_3px_0_#E2E8F0] dark:shadow-[0_3px_0_#090F1A]">
              <div className="flex items-center gap-1 text-[11px] font-black uppercase text-slate-400">
                <BoltGem3DIcon size={14} /> Tổng XP
              </div>
              <div className="text-2xl font-black mt-1 text-amber-600 dark:text-amber-400">
                {overview.stats.totalXp}
              </div>
            </div>
            <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-3.5 shadow-[0_3px_0_#E2E8F0] dark:shadow-[0_3px_0_#090F1A]">
              <div className="flex items-center gap-1 text-[11px] font-black uppercase text-slate-400">
                <NodeCrownSword3DIcon size={15} /> Bài nộp Boss
              </div>
              <div className="text-2xl font-black mt-1">{overview.stats.bossSubmissionCount}</div>
            </div>
            <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-3.5 shadow-[0_3px_0_#E2E8F0] dark:shadow-[0_3px_0_#090F1A]">
              <div className="text-[11px] font-black uppercase text-slate-400">Phiên hoạt động</div>
              <div className="text-2xl font-black mt-1">{overview.stats.activeSessionCount}</div>
            </div>
          </div>

          <div className="rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-5 sm:p-6 space-y-5 shadow-[0_4px_0_#E2E8F0] dark:shadow-[0_4px_0_#090F1A]">
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setTab('teachers')}
                className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-black border-2 cursor-pointer ${
                  tab === 'teachers'
                    ? 'bg-amber-50 border-amber-500 text-amber-900 shadow-[0_3px_0_#D97706] dark:bg-amber-950/50 dark:text-amber-100'
                    : 'bg-slate-50 border-slate-200 text-slate-600 dark:bg-[#0B1220] dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                <Users className="h-4 w-4" /> Tài khoản Giáo viên & Admin ({overview.teachers.length})
                {Boolean(overview.stats.pendingTeacherCount) && (
                  <span className="rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-black text-white">
                    {overview.stats.pendingTeacherCount} chờ duyệt
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setTab('classes')}
                className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-black border-2 cursor-pointer ${
                  tab === 'classes'
                    ? 'bg-sky-50 border-sky-500 text-sky-900 shadow-[0_3px_0_#0284C7] dark:bg-sky-950/50 dark:text-sky-100'
                    : 'bg-slate-50 border-slate-200 text-slate-600 dark:bg-[#0B1220] dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                <School className="h-4 w-4" /> Tất cả Lớp học ({overview.classrooms.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('bank')}
                className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-black border-2 cursor-pointer ${
                  tab === 'bank'
                    ? 'bg-sky-50 border-sky-500 text-sky-900 shadow-[0_3px_0_#0284C7] dark:bg-sky-950/50 dark:text-sky-100'
                    : 'bg-slate-50 border-slate-200 text-slate-600 dark:bg-[#0B1220] dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                <Layers className="h-4 w-4" /> Duyệt Kho bài tập
              </button>
              <button
                type="button"
                onClick={() => setTab('settings')}
                className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-black border-2 cursor-pointer ${
                  tab === 'settings'
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-900 shadow-[0_3px_0_#16A34A] dark:bg-emerald-950/50 dark:text-emerald-100'
                    : 'bg-slate-50 border-slate-200 text-slate-600 dark:bg-[#0B1220] dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                <Settings2 className="h-4 w-4" /> Cấu hình Google & Hệ thống
              </button>
            </div>

            {tab === 'teachers' && Boolean(overview.stats.pendingTeacherCount) && (
              <div className="rounded-2xl border-2 border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-xs font-bold text-amber-900 dark:text-amber-100">
                Có {overview.stats.pendingTeacherCount} tài khoản đang xin làm giáo viên. Chỉ những tài khoản được bạn
                bấm <strong>Duyệt</strong> mới vào được Cổng Giáo viên. Nếu người đó chỉ là học sinh bấm nhầm, hãy bấm <strong>Từ chối</strong>.
              </div>
            )}

            {tab === 'teachers' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b-2 border-slate-100 dark:border-slate-800 text-slate-500">
                      <th className="py-2.5 pr-3 font-black">Tài khoản</th>
                      <th className="py-2.5 px-3 font-black">Vai trò</th>
                      <th className="py-2.5 px-3 font-black">Email</th>
                      <th className="py-2.5 px-3 font-black">Số lớp / HS</th>
                      <th className="py-2.5 pl-3 font-black text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {overview.teachers.map((t) => {
                      const isSelf = t.id === state.teacherSession?.teacher.id;
                      return (
                        <tr key={t.id} className="border-b border-slate-100 dark:border-slate-800/80">
                          <td className="py-3 pr-3">
                            <div className="font-black text-slate-900 dark:text-white">{t.displayName}</div>
                            <div className="font-mono text-xs text-slate-500">@{t.username}</div>
                          </td>
                          <td className="py-3 px-3">
                            {t.isAdmin ? (
                              <span className="inline-flex items-center gap-1 rounded-xl bg-amber-100 dark:bg-amber-950/70 px-2.5 py-1 text-xs font-black text-amber-800 dark:text-amber-300">
                                <ShieldCheck className="h-3.5 w-3.5" /> Admin
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-xl bg-purple-100 dark:bg-purple-950/70 px-2.5 py-1 text-xs font-black text-purple-800 dark:text-purple-300">
                                <Shield className="h-3.5 w-3.5" /> Giáo viên
                              </span>
                            )}
                            {t.status === 'pending' && (
                              <span className="ml-1.5 inline-flex rounded-xl bg-amber-500 px-2 py-1 text-[11px] font-black text-white">
                                Chờ duyệt
                              </span>
                            )}
                            {t.status === 'suspended' && (
                              <span className="ml-1.5 inline-flex rounded-xl bg-rose-500 px-2 py-1 text-[11px] font-black text-white">
                                Đã khóa
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                            {t.email || '—'}
                          </td>
                          <td className="py-3 px-3 font-bold">
                            {t.classCount} lớp • {t.studentCount} HS
                          </td>
                          <td className="py-3 pl-3">
                            <div className="flex items-center justify-end gap-2 flex-wrap">
                              {t.status === 'pending' && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleSetStatus(t.id, 'active', `Đã duyệt @${t.username} làm giáo viên.`)
                                    }
                                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 hover:bg-emerald-600 px-2.5 py-1 text-xs font-black text-white cursor-pointer"
                                  >
                                    <CheckCircle2 className="h-3.5 w-3.5" /> Duyệt
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setDeleteTeacherTarget({ id: t.id, username: t.username })}
                                    className="rounded-xl border-2 border-rose-200 dark:border-rose-800 text-rose-600 px-2.5 py-1 text-xs font-black hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                                  >
                                    Từ chối
                                  </button>
                                </>
                              )}
                              {t.status === 'suspended' && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleSetStatus(t.id, 'active', `Đã mở khóa @${t.username}.`)
                                  }
                                  className="rounded-xl border-2 border-emerald-300 text-emerald-700 dark:text-emerald-300 px-2.5 py-1 text-xs font-black hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer"
                                >
                                  Mở khóa
                                </button>
                              )}
                              {(t.status === 'active' || !t.status) && !isSelf && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleSetStatus(t.id, 'suspended', `Đã khóa @${t.username}, các phiên đăng nhập đã bị thu hồi.`)
                                  }
                                  className="rounded-xl border-2 border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-black hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                                >
                                  Khóa
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={isSelf}
                                onClick={() => handleToggleAdmin(t.id, !t.isAdmin)}
                                className="rounded-xl border-2 border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-black hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                              >
                                {t.isAdmin ? 'Hạ xuống GV' : 'Cấp Admin'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setPwdDraft('pyhero2026');
                                  setPwdTarget({ id: t.id, username: t.username, displayName: t.displayName });
                                }}
                                title="Đặt lại mật khẩu"
                                className="rounded-xl border-2 border-slate-200 dark:border-slate-700 p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                              >
                                <KeyRound className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={isSelf}
                                onClick={() => setDeleteTeacherTarget({ id: t.id, username: t.username })}
                                title="Xóa tài khoản"
                                className="rounded-xl border-2 border-rose-200 dark:border-rose-800 text-rose-600 p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/40 disabled:opacity-40 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'classes' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b-2 border-slate-100 dark:border-slate-800 text-slate-500">
                      <th className="py-2.5 pr-3 font-black">Lớp học</th>
                      <th className="py-2.5 px-3 font-black">Mã lớp</th>
                      <th className="py-2.5 px-3 font-black">Giáo viên</th>
                      <th className="py-2.5 px-3 font-black">Sĩ số / Tổng XP</th>
                      <th className="py-2.5 pl-3 font-black text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {overview.classrooms.map((c) => (
                      <tr key={c.id} className="border-b border-slate-100 dark:border-slate-800/80">
                        <td className="py-3 pr-3 font-black text-slate-900 dark:text-white">{c.name}</td>
                        <td className="py-3 px-3">
                          <span className="font-mono font-black rounded-lg bg-sky-100 dark:bg-sky-900/60 px-2 py-0.5 text-sky-800 dark:text-sky-200">
                            {c.code}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-bold text-slate-600 dark:text-slate-300">
                          {c.teacherName} (<span className="font-mono">@{c.teacherUsername}</span>)
                        </td>
                        <td className="py-3 px-3 font-bold">
                          {c.studentCount} HS • <span className="text-sky-600 dark:text-sky-400">{c.totalXp} XP</span>
                        </td>
                        <td className="py-3 pl-3 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => navigate(`/teacher?classId=${encodeURIComponent(c.id)}`)}
                              className="inline-flex items-center gap-1 rounded-xl border-2 border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300 px-2.5 py-1 text-xs font-black hover:bg-sky-50 dark:hover:bg-sky-950/40 cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5" /> Xem lớp
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteClassTarget({ id: c.id, code: c.code, name: c.name })}
                              className="inline-flex items-center gap-1 rounded-xl border-2 border-rose-200 dark:border-rose-800 text-rose-600 px-2.5 py-1 text-xs font-black hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" /> Xóa
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'settings' && (
              <form onSubmit={handleSaveSettings} className="space-y-5 max-w-3xl">
                <div className="rounded-2xl border-2 border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                    <Sparkles className="h-4 w-4" /> Đồng bộ tức thì lên Cloudflare D1
                  </div>
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 leading-relaxed">
                    Thay đổi tại đây được lưu trong bảng <code className="font-mono">app_settings</code> và áp dụng
                    ngay cho cả màn hình Học sinh, Giáo viên và Admin mà không cần sửa file hay deploy lại Worker.
                    Lưu ý tên miền đang chạy (<code className="font-mono">{window.location.hostname}</code>) cần nằm
                    trong danh sách <strong>Authorized Domains</strong> của dự án Firebase.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-black uppercase text-slate-500 mb-1">
                    Dán nhanh JSON cấu hình Firebase (tùy chọn)
                  </label>
                  <textarea
                    rows={3}
                    value={firebasePaste}
                    onChange={(e) => handleFirebasePaste(e.target.value)}
                    placeholder={'{ apiKey: "AIzaSy...", authDomain: "...firebaseapp.com", projectId: "..." }'}
                    className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2 font-mono text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-black uppercase text-slate-500 mb-1">
                      Firebase Web API Key
                    </label>
                    <div className="flex gap-2">
                      <input
                        value={settingsForm.firebaseApiKey}
                        onChange={(e) =>
                          setSettingsForm((prev) => ({ ...prev, firebaseApiKey: e.target.value }))
                        }
                        placeholder="AIzaSy..."
                        className="flex-1 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2 font-mono text-xs font-bold focus:outline-none focus:border-emerald-500"
                      />
                      <DuoButton
                        type="button"
                        size="sm"
                        variant="blue"
                        disabled={testingKey}
                        onClick={handleTestFirebaseKey}
                      >
                        <Zap className="h-3.5 w-3.5" /> {testingKey ? 'Đang test...' : 'Kiểm tra kết nối'}
                      </DuoButton>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase text-slate-500 mb-1">
                      Firebase Project ID
                    </label>
                    <input
                      value={settingsForm.firebaseProjectId}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({ ...prev, firebaseProjectId: e.target.value }))
                      }
                      placeholder="on-tap-nghiaedu-tin-hoc"
                      className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2 font-mono text-xs font-bold focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase text-slate-500 mb-1">
                      Firebase Auth Domain
                    </label>
                    <input
                      value={settingsForm.firebaseAuthDomain}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({ ...prev, firebaseAuthDomain: e.target.value }))
                      }
                      placeholder="on-tap-nghiaedu-tin-hoc.firebaseapp.com"
                      className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2 font-mono text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase text-slate-500 mb-1">
                      Google OAuth Client ID (tuỳ chọn cho GIS trực tiếp)
                    </label>
                    <input
                      value={settingsForm.googleClientId}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({ ...prev, googleClientId: e.target.value }))
                      }
                      placeholder="....apps.googleusercontent.com"
                      className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2 font-mono text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase text-slate-500 mb-1">
                      Email cấp quyền Admin (cách nhau dấu phẩy)
                    </label>
                    <input
                      value={settingsForm.adminEmails}
                      onChange={(e) => setSettingsForm((prev) => ({ ...prev, adminEmails: e.target.value }))}
                      placeholder="nghiatnhcmue@gmail.com"
                      className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2 font-mono text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase text-slate-500 mb-1">
                      Mã mời tùy chọn (thêm 1 lớp chặn spam; mọi tài khoản GV mới vẫn phải chờ Admin duyệt)
                    </label>
                    <input
                      value={settingsForm.teacherInviteCode}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({ ...prev, teacherInviteCode: e.target.value }))
                      }
                      placeholder="VD: PYHERO-GV"
                      className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2 font-mono text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {testResult && (
                  <div
                    className={`rounded-xl border-2 px-3.5 py-2.5 text-xs font-bold flex items-center gap-2 ${
                      testResult.ok
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200'
                        : 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-700 dark:bg-rose-950/50 dark:text-rose-200'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{testResult.msg}</span>
                  </div>
                )}

                <label className="flex items-center gap-3 rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E1726] px-4 py-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settingsForm.demoAccountsEnabled}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({ ...prev, demoAccountsEnabled: e.target.checked }))
                    }
                    className="h-4 w-4 accent-emerald-500"
                  />
                  <div>
                    <div className="text-xs font-black text-slate-900 dark:text-white">
                      Bật các Tài khoản Mẫu 1 chạm (admin, gv, hs, DEMO10)
                    </div>
                    <div className="text-[11px] font-semibold text-slate-500">
                      Tắt khi dạy học chính thức để ẩn nút đăng nhập nhanh, khóa đăng nhập bằng mật khẩu mẫu và thu hồi phiên mẫu đang mở (nên đăng nhập bằng Google Admin trước khi tắt).
                    </div>
                  </div>
                </label>

                <DuoButton type="submit" variant="green" size="md" disabled={busy}>
                  <Save className="h-4 w-4" /> {busy ? 'Đang lưu...' : 'Lưu cấu hình lên Hệ thống'}
                </DuoButton>
              </form>
            )}

            {tab === 'bank' && state.teacherSession && (
              <AdminBankTab token={state.teacherSession.token} onNotice={setNotice} />
            )}
          </div>
        </>
      )}

      {/* Modal Tạo Giáo viên / Admin */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <form
            onSubmit={handleCreateTeacher}
            className="w-full max-w-md rounded-3xl bg-white dark:bg-[#131F2E] border-2 border-slate-200 dark:border-slate-700 p-6 space-y-4 shadow-2xl animate-pop"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <NavClassroom3DIcon size={28} />
                <h2 className="text-lg font-black">Tạo Tài khoản GV / Admin</h2>
              </div>
              <button type="button" onClick={() => setShowCreateModal(false)} className="cursor-pointer">
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-slate-500 mb-1">Tên đăng nhập</label>
              <input
                required
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="VD: co_lan"
                className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2 font-mono text-sm font-bold focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-slate-500 mb-1">Họ tên hiển thị</label>
              <input
                required
                value={newDisplayName}
                onChange={(e) => setNewDisplayName(e.target.value)}
                placeholder="VD: Cô Lan — Tin học 10"
                className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2 text-sm font-bold focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-slate-500 mb-1">Email Google (tùy chọn)</label>
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="VD: colan@gmail.com"
                className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2 font-mono text-sm focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-slate-500 mb-1">Mật khẩu (≥ 8 ký tự)</label>
              <input
                required
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2 text-sm font-bold focus:outline-none focus:border-amber-500"
              />
            </div>

            <label className="flex items-center gap-2.5 text-xs font-extrabold cursor-pointer">
              <input
                type="checkbox"
                checked={newIsAdmin}
                onChange={(e) => setNewIsAdmin(e.target.checked)}
                className="h-4 w-4 accent-amber-500"
              />
              <span>Cấp quyền Quản trị viên (Admin)</span>
            </label>

            <div className="flex gap-2.5 pt-2">
              <DuoButton type="button" variant="outline" fullWidth onClick={() => setShowCreateModal(false)}>
                Hủy
              </DuoButton>
              <DuoButton type="submit" variant="green" fullWidth disabled={busy}>
                Tạo tài khoản
              </DuoButton>
            </div>
          </form>
        </div>
      )}

      {/* Modal Đặt lại mật khẩu GV / Admin */}
      {pwdTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <form
            onSubmit={submitResetPassword}
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#131F2E] border-2 border-slate-200 dark:border-slate-700 p-6 space-y-4 shadow-2xl animate-pop"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black">Đặt lại mật khẩu</h3>
              <button type="button" onClick={() => setPwdTarget(null)} className="cursor-pointer">
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <p className="text-xs font-semibold text-slate-500">
              Nhập mật khẩu mới (tối thiểu 8 ký tự) cho <strong>{pwdTarget.displayName}</strong> (
              <span className="font-mono">@{pwdTarget.username}</span>):
            </p>
            <input
              required
              minLength={8}
              value={pwdDraft}
              onChange={(e) => setPwdDraft(e.target.value)}
              className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3.5 py-2.5 font-mono text-sm font-bold focus:outline-none focus:border-amber-500"
            />
            <div className="flex justify-end gap-2.5">
              <DuoButton type="button" variant="outline" size="sm" onClick={() => setPwdTarget(null)}>
                Hủy
              </DuoButton>
              <DuoButton type="submit" variant="amber" size="sm" disabled={busy}>
                Lưu mật khẩu
              </DuoButton>
            </div>
          </form>
        </div>
      )}

      {/* Modal Xác nhận xóa GV */}
      {deleteTeacherTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#131F2E] border-2 border-rose-300 dark:border-rose-800 p-6 space-y-4 shadow-2xl animate-pop">
            <h3 className="text-lg font-black text-rose-600 dark:text-rose-400">Xóa tài khoản giáo viên?</h3>
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              Tài khoản <strong className="font-mono">@{deleteTeacherTarget.username}</strong> cùng toàn bộ lớp học
              và dữ liệu học sinh của giáo viên này sẽ bị xóa vĩnh viễn.
            </p>
            <div className="flex justify-end gap-2.5">
              <DuoButton type="button" variant="outline" size="sm" onClick={() => setDeleteTeacherTarget(null)}>
                Hủy
              </DuoButton>
              <DuoButton type="button" variant="red" size="sm" disabled={busy} onClick={confirmDeleteTeacher}>
                Xóa tài khoản
              </DuoButton>
            </div>
          </div>
        </div>
      )}

      {/* Modal Xác nhận xóa Lớp */}
      {deleteClassTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#131F2E] border-2 border-rose-300 dark:border-rose-800 p-6 space-y-4 shadow-2xl animate-pop">
            <h3 className="text-lg font-black text-rose-600 dark:text-rose-400">Xóa lớp học?</h3>
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              Lớp <strong>{deleteClassTarget.name}</strong> (
              <span className="font-mono font-black">{deleteClassTarget.code}</span>) cùng toàn bộ học sinh và bài
              nộp Boss sẽ bị xóa hoàn toàn.
            </p>
            <div className="flex justify-end gap-2.5">
              <DuoButton type="button" variant="outline" size="sm" onClick={() => setDeleteClassTarget(null)}>
                Hủy
              </DuoButton>
              <DuoButton type="button" variant="red" size="sm" disabled={busy} onClick={confirmDeleteClass}>
                Xóa lớp học
              </DuoButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
