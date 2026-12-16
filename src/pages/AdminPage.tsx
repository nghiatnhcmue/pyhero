import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  KeyRound,
  LogOut,
  Plus,
  RefreshCw,
  RotateCcw,
  School,
  Shield,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  apiClient,
  type AdminOverviewData,
} from '../lib/apiClient.ts';
import { useAppStore } from '../store/useAppStore.tsx';
import { GoogleSignInButton } from '../components/auth/GoogleSignInButton.tsx';
import {
  BoltGem3DIcon,
  NavAdmin3DIcon,
  NavClassroom3DIcon,
  NavTeacher3DIcon,
  NodeCrownSword3DIcon,
} from '../components/icons/PyHeroIcons.tsx';
import { DuoButton } from '../components/ui/DuoButton.tsx';

export const AdminPage: React.FC = () => {
  const navigate = useNavigate();
  const { state, setTeacherSession } = useAppStore();
  const isAdminSession = Boolean(state.teacherSession?.teacher.isAdmin);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [tab, setTab] = useState<'teachers' | 'classes'>('teachers');
  const [notice, setNotice] = useState<string | null>(null);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newDisplayName, setNewDisplayName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newIsAdmin, setNewIsAdmin] = useState(false);

  const loadOverview = useCallback(async () => {
    if (!state.teacherSession || !state.teacherSession.teacher.isAdmin) return;
    try {
      const res = await apiClient.adminOverview(state.teacherSession.token);
      setOverview({ stats: res.stats, teachers: res.teachers, classrooms: res.classrooms });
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
    if (state.teacherSession) {
      await apiClient.logout(state.teacherSession.token).catch(() => {});
    }
    setTeacherSession(null);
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

  const handleResetPassword = async (teacherId: string, teacherUsername: string) => {
    if (!state.teacherSession) return;
    const pwd = window.prompt(`Nhập mật khẩu mới (tối thiểu 8 ký tự) cho @${teacherUsername}:`, 'pyhero2026');
    if (!pwd) return;
    try {
      await apiClient.adminUpdateTeacher(state.teacherSession.token, teacherId, { password: pwd });
      setNotice(`Đã đặt lại mật khẩu cho @${teacherUsername}.`);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Không đổi được mật khẩu.');
    }
  };

  const handleDeleteTeacher = async (teacherId: string, teacherUsername: string) => {
    if (!state.teacherSession) return;
    if (!window.confirm(`Xóa tài khoản @${teacherUsername} và toàn bộ lớp học của giáo viên này?`)) return;
    try {
      await apiClient.adminDeleteTeacher(state.teacherSession.token, teacherId);
      setNotice(`Đã xóa tài khoản @${teacherUsername}.`);
      await loadOverview();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Không xóa được tài khoản.');
    }
  };

  const handleDeleteClass = async (classId: string, code: string) => {
    if (!state.teacherSession) return;
    if (!window.confirm(`Xóa hoàn toàn lớp ${code} cùng toàn bộ học sinh và bài nộp trong lớp?`)) return;
    try {
      await apiClient.adminDeleteClass(state.teacherSession.token, classId);
      setNotice(`Đã xóa lớp ${code}.`);
      await loadOverview();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Không xóa được lớp học.');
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

          {/* Nút test Admin 1 chạm */}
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
            </div>

            {tab === 'teachers' ? (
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
                          </td>
                          <td className="py-3 px-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                            {t.email || '—'}
                          </td>
                          <td className="py-3 px-3 font-bold">
                            {t.classCount} lớp • {t.studentCount} HS
                          </td>
                          <td className="py-3 pl-3">
                            <div className="flex items-center justify-end gap-2">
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
                                onClick={() => handleResetPassword(t.id, t.username)}
                                title="Đặt lại mật khẩu"
                                className="rounded-xl border-2 border-slate-200 dark:border-slate-700 p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                              >
                                <KeyRound className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={isSelf}
                                onClick={() => handleDeleteTeacher(t.id, t.username)}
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
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b-2 border-slate-100 dark:border-slate-800 text-slate-500">
                      <th className="py-2.5 pr-3 font-black">Lớp học</th>
                      <th className="py-2.5 px-3 font-black">Mã lớp</th>
                      <th className="py-2.5 px-3 font-black">Giáo viên</th>
                      <th className="py-2.5 px-3 font-black">Sĩ số / Tổng XP</th>
                      <th className="py-2.5 pl-3 font-black text-right">Xóa lớp</th>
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
                          <button
                            type="button"
                            onClick={() => handleDeleteClass(c.id, c.code)}
                            className="inline-flex items-center gap-1 rounded-xl border-2 border-rose-200 dark:border-rose-800 text-rose-600 px-2.5 py-1 text-xs font-black hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Xóa
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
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
    </div>
  );
};
