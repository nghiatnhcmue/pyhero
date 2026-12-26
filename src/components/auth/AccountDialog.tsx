import React, { useState } from 'react';
import { LogOut } from 'lucide-react';
import { apiClient } from '../../lib/apiClient.ts';
import { SELF_STUDY_CODE } from '../../lib/roster.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { Dialog, DialogHeader } from '../ui/Dialog.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';

const FIELD =
  'mt-1 w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3.5 py-2.5 text-sm font-bold';
const LABEL = 'block text-xs font-black text-slate-600 dark:text-slate-300';
const SECTION = 'space-y-3 border-t-2 border-slate-100 dark:border-slate-800 pt-4';

/** Xem thông tin đăng nhập, đổi tên hiển thị, đổi mã PIN hoặc mật khẩu của chính mình */
export const AccountDialog: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { state, setStudentSession, setTeacherSession, signOutStudent, signOutTeacher } = useAppStore();
  const student = state.studentSession;
  const teacher = state.teacherSession;
  const account = student?.student ?? teacher?.teacher;
  const token = student?.token ?? teacher?.token;

  const [displayName, setDisplayName] = useState(account?.displayName ?? '');
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [repeat, setRepeat] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  if (!account || !token) return null;

  const secretName = student ? 'mã PIN' : 'mật khẩu';
  const isGoogleStudent = Boolean(student && account.email);
  const canRename = !student || student.classroom.code === SELF_STUDY_CODE;

  const save = async (payload: Parameters<typeof apiClient.updateAccount>[1], done: string) => {
    setBusy(true);
    setMessage(null);
    try {
      const res = await apiClient.updateAccount(token, payload);
      if (student && res.student) setStudentSession({ ...student, student: res.student });
      if (teacher && res.teacher) setTeacherSession({ token, teacher: res.teacher });
      setMessage({ ok: true, text: done });
      return true;
    } catch (err) {
      setMessage({ ok: false, text: err instanceof Error ? err.message : 'Chưa lưu được. Bạn thử lại nhé.' });
      return false;
    } finally {
      setBusy(false);
    }
  };

  const saveSecret = async (e: React.FormEvent) => {
    e.preventDefault();
    if (next !== repeat) {
      setMessage({ ok: false, text: `Hai lần nhập ${secretName} mới chưa giống nhau.` });
      return;
    }
    if (await save({ currentSecret: current, newSecret: next }, `Đã đổi ${secretName}. Các máy khác phải đăng nhập lại.`)) {
      setCurrent('');
      setNext('');
      setRepeat('');
    }
  };

  return (
    <Dialog label="Tài khoản" onClose={onClose} className="max-w-sm p-6 space-y-4">
      <DialogHeader title="Tài khoản" onClose={onClose} />

      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
        <dt className="font-semibold text-slate-600 dark:text-slate-400">Tên</dt>
        <dd className="font-black break-words">{account.displayName}</dd>
        {isGoogleStudent ? (
          <>
            <dt className="font-semibold text-slate-600 dark:text-slate-400">Google</dt>
            <dd className="font-black break-all">{account.email}</dd>
          </>
        ) : (
          <>
            {student && (
              <>
                <dt className="font-semibold text-slate-600 dark:text-slate-400">Mã lớp</dt>
                <dd className="font-mono font-black">{student.classroom.code}</dd>
              </>
            )}
            <dt className="font-semibold text-slate-600 dark:text-slate-400">Tên đăng nhập</dt>
            <dd className="font-mono font-black break-all">{account.username}</dd>
          </>
        )}
      </dl>
      <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
        {isGoogleStudent
          ? 'Sang máy khác, bạn đăng nhập bằng đúng tài khoản Google này.'
          : student
            ? 'Sang máy khác, bạn cần mã lớp, tên đăng nhập và mã PIN để vào học tiếp.'
            : 'Quên mật khẩu thì nhờ Admin đặt lại.'}
        {student && !canRename && ' Muốn sửa tên thì nhờ thầy/cô.'}
      </p>

      {message && (
        <p
          role={message.ok ? 'status' : 'alert'}
          className={`rounded-xl border-2 px-3 py-2 text-xs font-bold ${
            message.ok
              ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
              : 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-200'
          }`}
        >
          {message.text}
        </p>
      )}

      {canRename && (
        <form
          className={SECTION}
          onSubmit={(e) => {
            e.preventDefault();
            void save({ displayName: displayName.trim() }, 'Đã đổi tên hiển thị.');
          }}
        >
          <label className={LABEL}>
            Tên hiển thị
            <input
              required
              minLength={2}
              maxLength={80}
              autoComplete="name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className={FIELD}
            />
          </label>
          <DuoButton
            type="submit"
            size="sm"
            variant="blue"
            disabled={busy || displayName.trim().length < 2 || displayName.trim() === account.displayName}
          >
            Lưu tên
          </DuoButton>
        </form>
      )}

      {!isGoogleStudent && (
        <form className={SECTION} onSubmit={saveSecret}>
          {/* Cho trình quản lý mật khẩu biết đang đổi mật khẩu của tài khoản nào */}
          <input type="text" autoComplete="username" value={account.username} readOnly hidden />
          <label className={LABEL}>
            {student ? 'Mã PIN hiện tại' : 'Mật khẩu hiện tại'}
            <input
              required
              type="password"
              autoComplete="current-password"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              className={FIELD}
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className={LABEL}>
              {student ? 'Mã PIN mới' : 'Mật khẩu mới'}
              <input
                required
                type="password"
                autoComplete="new-password"
                minLength={student ? 4 : 8}
                maxLength={student ? 8 : undefined}
                value={next}
                onChange={(e) => setNext(e.target.value)}
                className={FIELD}
              />
            </label>
            <label className={LABEL}>
              Nhập lại
              <input
                required
                type="password"
                autoComplete="new-password"
                value={repeat}
                onChange={(e) => setRepeat(e.target.value)}
                className={FIELD}
              />
            </label>
          </div>
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            {student ? 'Mã PIN gồm 4–8 chữ không dấu hoặc số.' : 'Mật khẩu cần ít nhất 8 ký tự.'}
          </p>
          <DuoButton type="submit" size="sm" variant="blue" disabled={busy}>
            Đổi {secretName}
          </DuoButton>
        </form>
      )}

      <div className={SECTION}>
        <DuoButton
          type="button"
          size="sm"
          variant="outline"
          fullWidth
          onClick={() => void (student ? signOutStudent() : signOutTeacher())}
        >
          <LogOut className="h-4 w-4" /> Đăng xuất
        </DuoButton>
      </div>
    </Dialog>
  );
};
