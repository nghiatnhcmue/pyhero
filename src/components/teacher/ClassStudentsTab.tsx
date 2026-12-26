import React, { useMemo, useState } from 'react';
import { Copy, Download, KeyRound, Pencil, Trash2, UserPlus } from 'lucide-react';
import { ApiHttpError, apiClient, type ClassDashboard, type ClassDashboardStudent } from '../../lib/apiClient.ts';
import { copyText } from '../../lib/clipboard.ts';
import { csvText, downloadCsv } from '../../lib/csv.ts';
import { parseRoster, SELF_STUDY_CODE } from '../../lib/roster.ts';
import { randomPin } from '../../lib/secrets.ts';
import { StudentAvatarMedallion } from '../icons/HeroAvatars.tsx';
import { ConfirmDialog, Dialog, DialogHeader } from '../ui/Dialog.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';
import { ToggleSwitch } from '../ui/ToggleSwitch.tsx';

const FIELD =
  'w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3.5 py-2.5 text-sm font-bold';
const SECTION = 'rounded-2xl border-2 border-slate-200 dark:border-slate-800 p-4 space-y-3';

interface NewAccount {
  displayName: string;
  username: string;
  pin: string;
}

interface ClassStudentsTabProps {
  token: string;
  dashboard: ClassDashboard;
  notify: (text: string, ok?: boolean) => void;
  notifyError: (err: unknown, fallback: string) => void;
  onSaveClass: (change: { name?: string; allowSelfJoin?: boolean }) => Promise<boolean>;
  onResetPin: (student: ClassDashboardStudent) => void;
  /** Danh sách học sinh vừa thay đổi */
  onChanged: () => Promise<void>;
  onClassDeleted: () => Promise<void>;
}

export const ClassStudentsTab: React.FC<ClassStudentsTabProps> = ({
  token,
  dashboard,
  notify,
  notifyError,
  onSaveClass,
  onResetPin,
  onChanged,
  onClassDeleted,
}) => {
  const { classroom, students } = dashboard;
  const [className, setClassName] = useState(classroom.name);
  const [list, setList] = useState('');
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [created, setCreated] = useState<NewAccount[]>([]);
  const [failed, setFailed] = useState<Record<string, string>>({});
  const [editTarget, setEditTarget] = useState<{ id: string; displayName: string; username: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ClassDashboardStudent | null>(null);
  const [confirmDeleteClass, setConfirmDeleteClass] = useState(false);
  const [busy, setBusy] = useState(false);

  const rows = useMemo(() => parseRoster(list, students.map((s) => s.username)), [list, students]);
  const ready = rows.filter((r) => !r.problem);

  const createAccounts = async () => {
    setFailed({});
    setProgress({ done: 0, total: ready.length });
    const added: NewAccount[] = [];
    const errors: Record<string, string> = {};
    for (const row of ready) {
      const account = { displayName: row.displayName, username: row.username, pin: row.pin || randomPin() };
      try {
        await apiClient.teacherAddStudent(token, classroom.id, account);
        added.push(account);
        setCreated((prev) => [...prev, account]);
      } catch (err) {
        // Sai dữ liệu của một em thì bỏ qua em đó; mất mạng, hết phiên hay máy chủ lỗi thì dừng cả lượt
        if (!(err instanceof ApiHttpError) || err.status === 401 || err.status >= 500) {
          notifyError(err, 'Mất kết nối giữa chừng. Các em chưa tạo được vẫn còn trong ô nhập.');
          break;
        }
        errors[row.line] = err.message;
      }
      setProgress({ done: added.length + Object.keys(errors).length, total: ready.length });
    }
    const addedNames = new Set(added.map((a) => a.username));
    setList(rows.filter((r) => !addedNames.has(r.username)).map((r) => r.line).join('\n'));
    setFailed(errors);
    setProgress(null);
    if (added.length > 0) await onChanged();
  };

  const accountLines = () =>
    created
      .map((a) => `${a.displayName}: mã lớp ${classroom.code}, tên đăng nhập ${a.username}, mã PIN ${a.pin}`)
      .join('\n');

  const saveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    setBusy(true);
    try {
      await apiClient.teacherUpdateStudent(token, editTarget.id, {
        displayName: editTarget.displayName.trim(),
        username: editTarget.username.trim(),
      });
      setEditTarget(null);
      await onChanged();
      notify('Đã lưu thông tin học sinh.');
    } catch (err) {
      notifyError(err, 'Không sửa được thông tin học sinh.');
    } finally {
      setBusy(false);
    }
  };

  const deleteStudent = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await apiClient.teacherDeleteStudent(token, deleteTarget.id);
      setDeleteTarget(null);
      await onChanged();
      notify(`Đã xóa tài khoản học sinh ${deleteTarget.displayName}.`);
    } catch (err) {
      notifyError(err, 'Không xóa được học sinh.');
    } finally {
      setBusy(false);
    }
  };

  const deleteClass = async () => {
    setBusy(true);
    try {
      await apiClient.teacherDeleteClass(token, classroom.id);
      setConfirmDeleteClass(false);
      notify(`Đã xóa lớp ${classroom.name}.`);
      await onClassDeleted();
    } catch (err) {
      notifyError(err, 'Không xóa được lớp.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-slate-50 dark:bg-[#0E1726] border-2 border-slate-200 dark:border-slate-800 p-4 space-y-4">
        <form
          className="flex flex-wrap items-end gap-2.5"
          onSubmit={(e) => {
            e.preventDefault();
            void onSaveClass({ name: className.trim() }).then((saved) => {
              if (saved) notify('Đã đổi tên lớp.');
              else setClassName(classroom.name);
            });
          }}
        >
          <label className="flex-1 min-w-52 text-xs font-black text-slate-600 dark:text-slate-300">
            Tên lớp
            <input
              required
              minLength={2}
              maxLength={80}
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              className={`${FIELD} mt-1 bg-white`}
            />
          </label>
          <DuoButton
            type="submit"
            variant="blue"
            size="sm"
            disabled={className.trim().length < 2 || className.trim() === classroom.name}
          >
            Lưu tên lớp
          </DuoButton>
        </form>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="max-w-xl">
            <div className="text-sm font-black">Cho phép học sinh tự tham gia bằng Mã lớp</div>
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Tắt đi nếu chỉ muốn các tài khoản do thầy/cô tạo được vào lớp.
            </div>
          </div>
          <ToggleSwitch
            checked={classroom.allowSelfJoin}
            onChange={(allowSelfJoin) => void onSaveClass({ allowSelfJoin })}
            label={classroom.allowSelfJoin ? 'Đang mở' : 'Đang khóa'}
          />
        </div>
      </div>

      <form
        className={SECTION}
        onSubmit={(e) => {
          e.preventDefault();
          void createAccounts();
        }}
      >
        <h3 className="text-sm font-black">Tạo tài khoản cho học sinh</h3>
        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400">
          Mỗi dòng một em, dán thẳng từ Excel được. Tên đăng nhập và mã PIN được tạo tự động; muốn tự đặt thì viết thêm sau
          dấu phẩy: <span className="font-mono">Họ tên, tên đăng nhập, mã PIN</span>.
          <textarea
            value={list}
            onChange={(e) => {
              setList(e.target.value);
              setFailed({});
            }}
            disabled={progress !== null}
            rows={5}
            placeholder={'Nguyễn Minh An\nTrần Bảo Châu, chau10a1, 2468'}
            className={`${FIELD} mt-2 font-semibold text-slate-900 dark:text-slate-100`}
          />
        </label>

        {rows.length > 0 && (
          <div className="max-h-64 overflow-auto rounded-xl border-2 border-slate-100 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-white dark:bg-[#131F2E] text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-3 py-2 font-black">Họ và tên</th>
                  <th className="px-3 py-2 font-black">Tên đăng nhập</th>
                  <th className="px-3 py-2 font-black">Mã PIN</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.map((r, idx) => {
                  const problem = r.problem ?? failed[r.line];
                  return (
                    <tr key={idx}>
                      <td className="px-3 py-2 font-bold">
                        {r.displayName || '(trống)'}
                        {problem && <div className="text-rose-600 dark:text-rose-400">{problem}</div>}
                      </td>
                      <td className="px-3 py-2 font-mono">{r.username}</td>
                      <td className="px-3 py-2 font-mono">
                        {r.pin || <span className="font-sans text-slate-500 dark:text-slate-400">tự tạo</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <DuoButton type="submit" variant="green" size="sm" disabled={progress !== null || ready.length === 0}>
          <UserPlus className="h-4 w-4" />
          {progress
            ? `Đang tạo ${progress.done}/${progress.total}…`
            : ready.length > 0
              ? `Tạo ${ready.length} tài khoản`
              : 'Tạo tài khoản'}
        </DuoButton>
      </form>

      {created.length > 0 && (
        <div className="rounded-2xl border-2 border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div>
              <h3 className="text-sm font-black text-emerald-900 dark:text-emerald-100">
                Đã tạo {created.length} tài khoản
              </h3>
              <p className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                Mã PIN chỉ hiện lần này. Hãy chép hoặc tải về trước khi rời trang.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <DuoButton
                type="button"
                variant="outline"
                size="sm"
                onClick={async () => {
                  const copied = await copyText(accountLines());
                  notify(copied ? 'Đã chép danh sách tài khoản.' : 'Trình duyệt không cho chép. Hãy bấm Tải CSV.', copied);
                }}
              >
                <Copy className="h-4 w-4" /> Chép
              </DuoButton>
              <DuoButton
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  downloadCsv(`tai-khoan-${classroom.code}.csv`, [
                    ['Họ và tên', 'Mã lớp', 'Tên đăng nhập', 'Mã PIN'],
                    ...created.map((a) => [csvText(a.displayName), classroom.code, csvText(a.username), a.pin]),
                  ])
                }
              >
                <Download className="h-4 w-4" /> Tải CSV
              </DuoButton>
            </div>
          </div>
          <div className="max-h-64 overflow-auto">
            <table className="w-full text-left text-xs">
              <tbody className="divide-y divide-emerald-200 dark:divide-emerald-900">
                {created.map((a) => (
                  <tr key={a.username}>
                    <td className="py-1.5 pr-3 font-bold">{a.displayName}</td>
                    <td className="py-1.5 pr-3 font-mono">{a.username}</td>
                    <td className="py-1.5 font-mono font-black">{a.pin}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <h3 className="text-sm font-black">Học sinh trong lớp ({students.length})</h3>
        {students.map((st) => (
          <div
            key={st.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-slate-200 dark:border-slate-800 px-4 py-2.5 text-xs"
          >
            <span className="font-bold flex items-center gap-2.5 min-w-0">
              <StudentAvatarMedallion avatar={st.avatar} size={30} />
              <span className="min-w-0 break-words">
                {st.displayName} (<span className="font-mono">{st.username}</span>)
              </span>
            </span>
            <span className="flex items-center gap-1">
              <IconAction label={`Sửa thông tin ${st.displayName}`} onClick={() => setEditTarget({ ...st })}>
                <Pencil className="h-4 w-4" /> Sửa
              </IconAction>
              <IconAction label={`Đặt lại mã PIN của ${st.displayName}`} onClick={() => onResetPin(st)}>
                <KeyRound className="h-4 w-4" /> PIN
              </IconAction>
              <IconAction label={`Xóa ${st.displayName}`} danger onClick={() => setDeleteTarget(st)}>
                <Trash2 className="h-4 w-4" /> Xóa
              </IconAction>
            </span>
          </div>
        ))}
      </div>

      {classroom.code !== SELF_STUDY_CODE && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-rose-200 dark:border-rose-900 p-4">
          <div className="max-w-xl">
            <div className="text-sm font-black">Xóa lớp</div>
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Xóa hẳn lớp cùng tài khoản học sinh, tiến độ, bài đã giao và kết quả thi.
            </div>
          </div>
          <DuoButton type="button" variant="red" size="sm" onClick={() => setConfirmDeleteClass(true)}>
            Xóa lớp này
          </DuoButton>
        </div>
      )}

      {editTarget && (
        <Dialog label="Sửa thông tin học sinh" onClose={() => setEditTarget(null)} className="max-w-sm p-6">
          <form onSubmit={saveStudent} className="space-y-4">
            <DialogHeader title="Sửa thông tin học sinh" onClose={() => setEditTarget(null)} />
            <label className="block text-xs font-black text-slate-600 dark:text-slate-300">
              Họ và tên
              <input
                data-autofocus
                required
                minLength={2}
                value={editTarget.displayName}
                onChange={(e) => setEditTarget({ ...editTarget, displayName: e.target.value })}
                className={`${FIELD} mt-1`}
              />
            </label>
            <label className="block text-xs font-black text-slate-600 dark:text-slate-300">
              Tên đăng nhập
              <input
                required
                minLength={2}
                value={editTarget.username}
                onChange={(e) => setEditTarget({ ...editTarget, username: e.target.value })}
                className={`${FIELD} mt-1 font-mono`}
              />
            </label>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Đổi tên đăng nhập thì nhớ báo cho học sinh, vì lần sau em phải đăng nhập bằng tên mới.
            </p>
            <div className="flex justify-end gap-2.5">
              <DuoButton type="button" variant="outline" size="sm" onClick={() => setEditTarget(null)}>
                Hủy
              </DuoButton>
              <DuoButton type="submit" variant="green" size="sm" disabled={busy}>
                Lưu
              </DuoButton>
            </div>
          </form>
        </Dialog>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Xóa tài khoản học sinh?"
          confirmLabel="Xóa học sinh"
          busy={busy}
          onConfirm={() => void deleteStudent()}
          onClose={() => setDeleteTarget(null)}
        >
          <p>
            Tài khoản của <strong>{deleteTarget.displayName}</strong> cùng toàn bộ tiến độ và bài nộp sẽ bị xóa hẳn, không lấy
            lại được.
          </p>
        </ConfirmDialog>
      )}

      {confirmDeleteClass && (
        <ConfirmDialog
          title={`Xóa lớp ${classroom.name}?`}
          confirmLabel="Xóa lớp"
          busy={busy}
          typeToConfirm={classroom.code}
          onConfirm={() => void deleteClass()}
          onClose={() => setConfirmDeleteClass(false)}
        >
          <p>
            {students.length > 0 ? `${students.length} tài khoản học sinh cùng tiến độ` : 'Lớp cùng tiến độ học sinh'}, bài đã
            giao và kết quả thi của lớp sẽ bị xóa hẳn, không lấy lại được.
          </p>
          {students.length > 0 && <p>Muốn giữ điểm thì đóng hộp này và bấm "Xuất bảng điểm CSV" trước.</p>}
        </ConfirmDialog>
      )}
    </div>
  );
};

const IconAction: React.FC<{ label: string; danger?: boolean; onClick: () => void; children: React.ReactNode }> = ({
  label,
  danger = false,
  onClick,
  children,
}) => (
  <button
    type="button"
    aria-label={label}
    onClick={onClick}
    className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 font-bold cursor-pointer ${
      danger
        ? 'text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950'
        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
    }`}
  >
    {children}
  </button>
);
