import React, { useState } from 'react';
import { Copy } from 'lucide-react';
import { apiClient } from '../../lib/apiClient.ts';
import { copyText } from '../../lib/clipboard.ts';
import { randomPassword } from '../../lib/secrets.ts';
import { Dialog, DialogHeader } from '../ui/Dialog.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';

const FIELD =
  'mt-1 w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2 text-sm font-bold';
const LABEL = 'block text-xs font-black text-slate-600 dark:text-slate-300';

type Notify = (text: string, ok?: boolean) => void;
type NotifyError = (err: unknown, fallback: string) => void;

/** Mật khẩu vừa cấp chỉ xem được lúc này, nên giữ hộp mở để Admin chép gửi cho giáo viên */
const IssuedLogin: React.FC<{
  title: string;
  username: string;
  password: string;
  notify: Notify;
  onClose: () => void;
}> = ({ title, username, password, notify, onClose }) => {
  const copy = async () => {
    const text = `Đăng nhập PyHero: ${window.location.origin}/teacher\nTên đăng nhập: ${username}\nMật khẩu: ${password}`;
    if (await copyText(text)) notify('Đã chép thông tin đăng nhập.');
    else notify('Trình duyệt không cho chép. Bạn bôi đen rồi chép bằng tay nhé.', false);
  };
  return (
    <div className="space-y-4">
      <DialogHeader
        title={title}
        note="Mật khẩu chỉ hiện lần này. Hãy chép lại trước khi đóng, và nhắc giáo viên đổi sau khi đăng nhập."
        onClose={onClose}
      />
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-2xl border-2 border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950 p-3.5 text-sm">
        <dt className="font-semibold text-slate-600 dark:text-slate-300">Tên đăng nhập</dt>
        <dd className="font-mono font-black break-all">{username}</dd>
        <dt className="font-semibold text-slate-600 dark:text-slate-300">Mật khẩu</dt>
        <dd className="font-mono font-black break-all">{password}</dd>
      </dl>
      <div className="flex justify-end gap-2.5">
        <DuoButton type="button" variant="outline" size="sm" onClick={() => void copy()} data-autofocus>
          <Copy className="h-4 w-4" /> Chép
        </DuoButton>
        <DuoButton type="button" variant="green" size="sm" onClick={onClose}>
          Xong
        </DuoButton>
      </div>
    </div>
  );
};

export const CreateTeacherDialog: React.FC<{
  token: string;
  notify: Notify;
  notifyError: NotifyError;
  onCreated: () => Promise<void>;
  onClose: () => void;
}> = ({ token, notify, notifyError, onCreated, onClose }) => {
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState(() => randomPassword());
  const [isAdmin, setIsAdmin] = useState(false);
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState<{ username: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await apiClient.adminCreateTeacher(token, {
        username: username.trim(),
        displayName: displayName.trim(),
        email: email.trim() || undefined,
        password,
        isAdmin,
      });
      setCreated(res.teacher);
      void onCreated();
    } catch (err) {
      notifyError(err, 'Không tạo được tài khoản.');
    } finally {
      setBusy(false);
    }
  };

  return (
    // Đang gõ dở thì Esc không đóng, tránh mất những gì đã nhập
    <Dialog label="Tạo tài khoản giáo viên" onClose={onClose} closeOnEscape={Boolean(created) || !username} className="max-w-md p-6">
      {created ? (
        <IssuedLogin title="Đã tạo tài khoản" username={created.username} password={password} notify={notify} onClose={onClose} />
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <DialogHeader title="Tạo tài khoản giáo viên" note="Tài khoản dùng được ngay, không cần duyệt." onClose={onClose} />
          <label className={LABEL}>
            Tên đăng nhập
            <input
              data-autofocus
              required
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="VD: co_lan"
              className={`${FIELD} font-mono`}
            />
          </label>
          <label className={LABEL}>
            Tên hiển thị
            <input
              required
              autoComplete="off"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="VD: Cô Lan"
              className={FIELD}
            />
          </label>
          <label className={LABEL}>
            Email Google (không bắt buộc)
            <input
              type="email"
              autoComplete="off"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="VD: colan@gmail.com"
              className={`${FIELD} font-mono`}
            />
            <span className="mt-1 block font-semibold text-slate-600 dark:text-slate-400">
              Có email thì giáo viên đăng nhập bằng nút Google cũng được.
            </span>
          </label>
          <label className={LABEL}>
            Mật khẩu (từ 8 ký tự)
            <input
              required
              minLength={8}
              autoComplete="off"
              spellCheck={false}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${FIELD} font-mono`}
            />
          </label>
          <label className="flex items-center gap-2.5 text-xs font-extrabold cursor-pointer">
            <input
              type="checkbox"
              checked={isAdmin}
              onChange={(e) => setIsAdmin(e.target.checked)}
              className="h-4 w-4 accent-amber-500"
            />
            Cấp quyền quản trị (Admin)
          </label>
          <div className="flex justify-end gap-2.5 pt-1">
            <DuoButton type="button" variant="outline" size="sm" onClick={onClose}>
              Hủy
            </DuoButton>
            <DuoButton type="submit" variant="green" size="sm" disabled={busy}>
              Tạo tài khoản
            </DuoButton>
          </div>
        </form>
      )}
    </Dialog>
  );
};

export const ResetPasswordDialog: React.FC<{
  token: string;
  teacher: { id: string; username: string; displayName: string };
  notify: Notify;
  notifyError: NotifyError;
  onClose: () => void;
}> = ({ token, teacher, notify, notifyError, onClose }) => {
  const [password, setPassword] = useState(() => randomPassword());
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await apiClient.adminUpdateTeacher(token, teacher.id, { password });
      setSaved(true);
    } catch (err) {
      notifyError(err, 'Không đổi được mật khẩu.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog label="Đặt lại mật khẩu" onClose={onClose} className="max-w-sm p-6">
      {saved ? (
        <IssuedLogin title="Đã đặt lại mật khẩu" username={teacher.username} password={password} notify={notify} onClose={onClose} />
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <DialogHeader title="Đặt lại mật khẩu" onClose={onClose} />
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
            Mật khẩu mới (từ 8 ký tự) cho <strong>{teacher.displayName}</strong> (
            <span className="font-mono">@{teacher.username}</span>)
            <input
              data-autofocus
              required
              minLength={8}
              autoComplete="off"
              spellCheck={false}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${FIELD} font-mono`}
            />
          </label>
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Các máy khác đang đăng nhập tài khoản này sẽ phải đăng nhập lại.
          </p>
          <div className="flex justify-end gap-2.5">
            <DuoButton type="button" variant="outline" size="sm" onClick={onClose}>
              Hủy
            </DuoButton>
            <DuoButton type="submit" variant="amber" size="sm" disabled={busy}>
              Lưu mật khẩu
            </DuoButton>
          </div>
        </form>
      )}
    </Dialog>
  );
};
