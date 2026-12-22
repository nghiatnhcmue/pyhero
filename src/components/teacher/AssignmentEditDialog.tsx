import React, { useState } from 'react';
import { apiClient, type AssignmentInfo } from '../../lib/apiClient.ts';
import { describeAssignment } from '../../lib/engine/assignments.ts';
import { Dialog, DialogHeader } from '../ui/Dialog.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';
import { ToggleSwitch } from '../ui/ToggleSwitch.tsx';

const FIELD =
  'mt-1 w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3.5 py-2.5 text-sm font-bold';

export const AssignmentEditDialog: React.FC<{
  token: string;
  assignment: AssignmentInfo;
  notifyError: (err: unknown, fallback: string) => void;
  onClose: () => void;
  onSaved: () => Promise<void>;
}> = ({ token, assignment, notifyError, onClose, onSaved }) => {
  const [title, setTitle] = useState(assignment.title);
  const [dueAt, setDueAt] = useState(assignment.dueAt?.slice(0, 10) ?? '');
  const [requireBoss, setRequireBoss] = useState(assignment.requireBoss);
  const [busy, setBusy] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await apiClient.teacherUpdateAssignment(token, assignment.id, {
        title: title.trim(),
        dueAt: dueAt || null,
        requireBoss,
      });
      await onSaved();
    } catch (err) {
      notifyError(err, 'Không lưu được bài giao.');
      setBusy(false);
    }
  };

  return (
    <Dialog label="Sửa bài giao" onClose={onClose}>
      <form onSubmit={save} className="space-y-4">
        <DialogHeader title="Sửa bài giao" note={describeAssignment(assignment)} onClose={onClose} />
        <label className="block text-xs font-black text-slate-600 dark:text-slate-300">
          Tiêu đề
          <input
            data-autofocus
            required
            minLength={2}
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={FIELD}
          />
        </label>
        <div>
          <label className="block text-xs font-black text-slate-600 dark:text-slate-300">
            Hạn nộp
            <input type="date" value={dueAt} onChange={(e) => setDueAt(e.target.value)} className={FIELD} />
          </label>
          {dueAt ? (
            <button
              type="button"
              onClick={() => setDueAt('')}
              className="mt-1.5 text-xs font-black text-sky-700 dark:text-sky-300 underline cursor-pointer"
            >
              Bỏ hạn nộp
            </button>
          ) : (
            <p className="mt-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">Để trống nghĩa là không có hạn.</p>
          )}
        </div>
        {assignment.unitIds.length > 0 && (
          <ToggleSwitch checked={requireBoss} onChange={setRequireBoss} label="Bắt buộc vượt Ải Boss" />
        )}
        <div className="flex justify-end gap-2.5">
          <DuoButton type="button" variant="outline" size="sm" onClick={onClose}>
            Hủy
          </DuoButton>
          <DuoButton type="submit" variant="green" size="sm" disabled={busy}>
            Lưu
          </DuoButton>
        </div>
      </form>
    </Dialog>
  );
};
