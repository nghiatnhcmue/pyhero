import React, { useState } from 'react';
import { CURRICULUM_UNITS } from '../../data/curriculum/index.ts';
import { liveNotes, MAX_NOTES, newNoteId, NOTE_LIMITS, putNote, type NoteDraft } from '../../lib/engine/notes.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { CodeEditorBox } from '../ui/CodeEditorBox.tsx';
import { Dialog, DialogHeader } from '../ui/Dialog.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';

const FIELD =
  'mt-1 w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3.5 py-2.5 text-sm font-semibold';

export const EMPTY_NOTE: NoteDraft = { title: '', text: '', code: '', unit: 0 };

/** Viết hoặc sửa một ghi chú. id là null thì tạo ghi chú mới. */
export const NoteDialog: React.FC<{
  id: string | null;
  start: NoteDraft;
  onSaved: () => void;
  onClose: () => void;
}> = ({ id, start, onSaved, onClose }) => {
  const { state, changeActivity } = useAppStore();
  const [draft, setDraft] = useState(start);
  const [withCode, setWithCode] = useState(start.code !== '');
  const full = id === null && liveNotes(state.activity.notes).length >= MAX_NOTES;
  const empty = !draft.title.trim() && !draft.text.trim() && !(withCode && draft.code.trim());
  const change = (part: Partial<NoteDraft>) => setDraft((d) => ({ ...d, ...part }));

  const save = () => {
    const now = new Date();
    const noteId = id ?? newNoteId(now);
    const note = { ...draft, code: withCode ? draft.code : '' };
    changeActivity((activity) => ({ activity: { ...activity, notes: putNote(activity.notes, noteId, note, now) }, xp: 0 }));
    onSaved();
    onClose();
  };

  return (
    <Dialog
      label={id ? 'Sửa ghi chú' : 'Ghi chú mới'}
      onClose={onClose}
      // Đang viết dở mà lỡ bấm Esc thì không mất chữ
      closeOnEscape={empty}
      placement="sheet"
      className="max-w-xl p-5 sm:p-6"
    >
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!empty && !full) save();
        }}
      >
        <DialogHeader title={id ? 'Sửa ghi chú' : 'Ghi chú mới'} onClose={onClose} />
        {full && (
          <p role="alert" className="text-sm font-bold text-rose-700 dark:text-rose-300">
            Sổ đã đủ {MAX_NOTES} ghi chú. Xóa bớt ghi chú cũ rồi viết tiếp.
          </p>
        )}
        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
          Tên ghi chú
          <input
            data-autofocus={start.title === '' ? true : undefined}
            value={draft.title}
            maxLength={NOTE_LIMITS.title}
            onChange={(e) => change({ title: e.target.value })}
            placeholder="Ví dụ: range không lấy số cuối"
            className={FIELD}
          />
        </label>
        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
          Nội dung
          <textarea
            data-autofocus={start.title !== '' ? true : undefined}
            value={draft.text}
            maxLength={NOTE_LIMITS.text}
            rows={5}
            onChange={(e) => change({ text: e.target.value })}
            placeholder="Viết theo cách hiểu của bạn, sau này đọc lại dễ nhớ hơn."
            className={FIELD}
          />
        </label>
        {withCode ? (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
              Đoạn code
              <button type="button" onClick={() => setWithCode(false)} className="underline underline-offset-4 cursor-pointer">
                Bỏ đoạn code
              </button>
            </div>
            <CodeEditorBox
              value={draft.code}
              onChange={(code) => change({ code: code.slice(0, NOTE_LIMITS.code) })}
              filename="ghi_chu.py"
              minHeightClass="min-h-[120px]"
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setWithCode(true)}
            className="text-xs font-black text-sky-700 dark:text-sky-300 underline underline-offset-4 cursor-pointer"
          >
            Thêm đoạn code
          </button>
        )}
        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
          Thuộc Unit
          <select value={draft.unit} onChange={(e) => change({ unit: Number(e.target.value) })} className={FIELD}>
            <option value={0}>Không gắn với Unit nào</option>
            {CURRICULUM_UNITS.map((u) => (
              <option key={u.id} value={u.number}>
                Unit {u.number}: {u.title}
              </option>
            ))}
          </select>
        </label>
        <div className="flex justify-end gap-2.5">
          <DuoButton type="button" variant="outline" onClick={onClose}>
            Hủy
          </DuoButton>
          <DuoButton type="submit" variant="green" disabled={empty || full}>
            Lưu ghi chú
          </DuoButton>
        </div>
      </form>
    </Dialog>
  );
};
