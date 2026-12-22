import React, { useState } from 'react';
import { apiClient } from '../../lib/apiClient.ts';
import { randomPin } from '../../lib/secrets.ts';
import { Dialog, DialogHeader } from '../ui/Dialog.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';

export const ResetPinDialog: React.FC<{
  token: string;
  student: { id: string; displayName: string; username: string };
  notify: (text: string, ok?: boolean) => void;
  notifyError: (err: unknown, fallback: string) => void;
  onClose: () => void;
}> = ({ token, student, notify, notifyError, onClose }) => {
  const [pin, setPin] = useState(randomPin);
  const [busy, setBusy] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await apiClient.teacherResetStudentPin(token, student.id, pin.trim());
      notify(`Mã PIN mới của ${student.displayName} là ${pin.trim()}.`);
      onClose();
    } catch (err) {
      notifyError(err, 'Không đặt lại được mã PIN.');
      setBusy(false);
    }
  };

  return (
    <Dialog label="Đặt lại mã PIN" onClose={onClose} className="max-w-sm p-6">
      <form onSubmit={save} className="space-y-4">
        <DialogHeader title="Đặt lại mã PIN" onClose={onClose} />
        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
          Mã PIN mới (4–8 chữ hoặc số) cho <strong>{student.displayName}</strong> (
          <span className="font-mono">{student.username}</span>). Ghi lại để đưa cho học sinh.
          <input
            data-autofocus
            required
            pattern="[A-Za-z0-9]{4,8}"
            title="4–8 chữ không dấu hoặc số"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            className="mt-2 w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3.5 py-2.5 font-mono text-lg font-black"
          />
        </label>
        <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
          Máy đang đăng nhập tài khoản này sẽ phải đăng nhập lại.
        </p>
        <div className="flex justify-end gap-2.5">
          <DuoButton type="button" variant="outline" size="sm" onClick={onClose}>
            Hủy
          </DuoButton>
          <DuoButton type="submit" variant="amber" size="sm" disabled={busy}>
            Lưu PIN mới
          </DuoButton>
        </div>
      </form>
    </Dialog>
  );
};
