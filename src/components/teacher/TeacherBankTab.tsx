import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Edit3, Plus, Send, Trash2 } from 'lucide-react';
import { CURRICULUM_UNITS } from '../../data/curriculum/index.ts';
import { apiClient } from '../../lib/apiClient.ts';
import { compactOptions, type TeacherBankItem } from '../../lib/bank/itemContent.ts';
import type { ExerciseLevel } from '../../types/curriculum.ts';
import { Dialog, DialogHeader } from '../ui/Dialog.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';

const STATUS_BADGE: Record<TeacherBankItem['status'], { label: string; cls: string }> = {
  private: { label: 'Riêng tư', cls: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300' },
  pending: { label: 'Chờ Admin duyệt', cls: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' },
  approved: { label: 'Đã đăng Kho chung', cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' },
  rejected: { label: 'Cần sửa lại', cls: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300' },
  archived: { label: 'Đã lưu trữ', cls: 'bg-slate-200 text-slate-600' },
};

interface TestRowDraft {
  mode: 'io' | 'fn';
  inputOrCall: string;
  expected: string;
  isHidden: boolean;
  hintVi: string;
}

export const TeacherBankTab: React.FC<{
  token: string;
  onNotice: (msg: string, ok?: boolean) => void;
}> = ({ token, onNotice }) => {
  const [items, setItems] = useState<TeacherBankItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [showEditor, setShowEditor] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [kind, setKind] = useState<'code_boss' | 'multiple_choice'>('code_boss');
  const [unitId, setUnitId] = useState('unit-1');
  const [level, setLevel] = useState<ExerciseLevel>(2);
  const [topic, setTopic] = useState('');
  const [title, setTitle] = useState('');
  const [prompt, setPrompt] = useState('');
  const [explanationVi, setExplanationVi] = useState('');

  // Code Boss fields
  const [starterCode, setStarterCode] = useState('# Viết code ở đây\n');
  const [solutionCode, setSolutionCode] = useState('');
  const [hintsText, setHintsText] = useState('');
  const [tests, setTests] = useState<TestRowDraft[]>([
    { mode: 'io', inputOrCall: '', expected: '', isHidden: false, hintVi: '' },
    { mode: 'io', inputOrCall: '', expected: '', isHidden: true, hintVi: '' },
  ]);

  // MCQ fields
  const [mcCode, setMcCode] = useState('');
  const [mcOptions, setMcOptions] = useState<string[]>(['', '', '', '']);
  const [mcCorrectIndex, setMcCorrectIndex] = useState(0);
  const [formError, setFormError] = useState<string | null>(null);

  const loadBank = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.teacherBankList(token);
      setItems(res.items || []);
      setLoadFailed(false);
    } catch (err) {
      setLoadFailed(true);
      onNotice(err instanceof Error ? err.message : 'Không tải được kho bài của bạn.', false);
    } finally {
      setLoading(false);
    }
  }, [token, onNotice]);

  useEffect(() => {
    void loadBank();
  }, [loadBank]);

  const resetForm = () => {
    setEditingId(null);
    setKind('code_boss');
    setUnitId('unit-1');
    setLevel(2);
    setTopic('');
    setTitle('');
    setPrompt('');
    setExplanationVi('');
    setStarterCode('# Viết code ở đây\n');
    setSolutionCode('');
    setHintsText('');
    setTests([
      { mode: 'io', inputOrCall: '', expected: '', isHidden: false, hintVi: '' },
      { mode: 'io', inputOrCall: '', expected: '', isHidden: true, hintVi: 'Kiểm tra lại các trường hợp biên.' },
    ]);
    setMcCode('');
    setMcOptions(['', '', '', '']);
    setMcCorrectIndex(0);
    setFormError(null);
  };

  const openCreate = () => {
    resetForm();
    setShowEditor(true);
  };

  const openEdit = (item: TeacherBankItem) => {
    // Xóa dữ liệu của bài mở trước, để đổi loại bài không lẫn nội dung cũ
    resetForm();
    setEditingId(item.id);
    setUnitId(item.unitId);
    setLevel(item.level);
    setTopic(item.exercise.conceptTag || '');
    setPrompt(item.exercise.prompt);
    setExplanationVi(item.exercise.explanationVi);

    if (item.exercise.type === 'code_boss') {
      const ex = item.exercise;
      setKind('code_boss');
      setTitle(ex.title);
      setStarterCode(ex.starterCode);
      setSolutionCode(ex.solutionCode);
      setHintsText(ex.hints.join('\n'));
      setTests(
        ex.testCases.map((tc) => ({
          mode: tc.callExpr ? 'fn' : 'io',
          inputOrCall: tc.callExpr ?? tc.stdin ?? '',
          expected: tc.expectedReturnRepr ?? tc.expectedStdout ?? '',
          isHidden: Boolean(tc.isHidden),
          hintVi: tc.hintVi ?? '',
        })),
      );
    } else {
      const ex = item.exercise;
      setKind('multiple_choice');
      setTitle('');
      setMcCode(ex.code ?? '');
      const opts = [...ex.options];
      while (opts.length < 4) opts.push('');
      setMcOptions(opts.slice(0, 4));
      setMcCorrectIndex(ex.correctIndex);
    }
    setShowEditor(true);
  };

  const saveItem = async (submit: boolean) => {
    setFormError(null);
    setBusy(true);
    try {
      const content =
        kind === 'multiple_choice'
          ? {
              type: 'multiple_choice',
              conceptTag: topic.trim(),
              prompt: prompt.trim(),
              explanationVi: explanationVi.trim(),
              ...(mcCode.trim() ? { code: mcCode } : {}),
              ...compactOptions(mcOptions, mcCorrectIndex),
            }
          : {
              type: 'code_boss',
              conceptTag: topic.trim(),
              title: title.trim(),
              prompt: prompt.trim(),
              explanationVi: explanationVi.trim(),
              starterCode,
              solutionCode,
              hints: hintsText
                .split('\n')
                .map((s) => s.trim())
                .filter(Boolean),
              testCases: tests.map((t) => ({
                ...(t.mode === 'fn'
                  ? { callExpr: t.inputOrCall, expectedReturnRepr: t.expected }
                  : { stdin: t.inputOrCall, expectedStdout: t.expected }),
                ...(t.isHidden ? { isHidden: true, hintVi: t.hintVi.trim() } : {}),
              })),
            };

      if (editingId) {
        await apiClient.teacherBankUpdate(token, editingId, { unitId, level, content, submit });
        onNotice(submit ? 'Đã cập nhật và gửi Admin duyệt!' : 'Đã lưu bản sửa riêng tư.');
      } else {
        await apiClient.teacherBankCreate(token, { unitId, level, content, submit });
        onNotice(submit ? 'Đã tạo bài và gửi Admin duyệt lên Kho chung!' : 'Đã lưu bài vào Kho riêng của bạn.');
      }
      setShowEditor(false);
      await loadBank();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Không thể lưu bài tập.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (itemId: string) => {
    setConfirmDeleteId(null);
    setBusy(true);
    try {
      const res = await apiClient.teacherBankDelete(token, itemId);
      onNotice(res.archived ? 'Bài đang được giao nên đã ẩn khỏi kho mới.' : 'Đã xóa bài khỏi kho.');
      await loadBank();
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Không xóa được bài.', false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-black text-slate-900 dark:text-white">
            Kho bài thầy/cô tự soạn ({items.length})
          </h3>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Bài soạn xong có thể giao ngay cho lớp của bạn, hoặc gửi Admin duyệt để đóng góp vào Kho chung toàn hệ thống.
          </p>
        </div>
        <DuoButton variant="green" size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4" /> Soạn bài mới
        </DuoButton>
      </div>

      {loading && items.length === 0 ? (
        <div className="text-xs font-bold text-slate-500 dark:text-slate-400 py-4">Đang tải danh sách bài bạn soạn...</div>
      ) : loadFailed ? (
        <div className="flex flex-wrap items-center gap-3 py-4 text-sm font-bold text-slate-500 dark:text-slate-400">
          Chưa tải được kho bài của bạn.
          <DuoButton type="button" variant="blue" size="sm" onClick={() => void loadBank()}>
            Thử lại
          </DuoButton>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 p-6 text-center text-sm font-semibold text-slate-500 dark:text-slate-400">
          Bạn chưa tự soạn bài nào. Bấm <strong>Soạn bài mới</strong> để tạo bài viết code hoặc trắc nghiệm Python!
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((item) => {
            const st = STATUS_BADGE[item.status] || STATUS_BADGE.private;
            const label =
              item.exercise.type === 'code_boss'
                ? item.exercise.title
                : item.exercise.prompt.split('\n')[0].slice(0, 90);
            return (
              <div
                key={item.id}
                className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap text-2xs font-black">
                    <span className={`rounded-lg px-2 py-0.5 ${st.cls}`}>{st.label}</span>
                    <span className="rounded-lg bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 px-2 py-0.5">
                      {item.unitId.replace('unit-', 'Unit ')} • Mức {item.level}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {item.exercise.type === 'code_boss' ? 'Viết code' : 'Trắc nghiệm'}
                    </span>
                    {item.isPublished && (
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Đang hiện ở Kho chung
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-black text-slate-900 dark:text-white">{label}</div>
                  {item.reviewNote && (
                    <div className="text-xs font-bold text-rose-600 dark:text-rose-400">
                      Góp ý Admin: {item.reviewNote}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => openEdit(item)}
                    className="inline-flex items-center gap-1 rounded-xl border-2 border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-black hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" /> Sửa
                  </button>
                  {confirmDeleteId === item.id ? (
                    <>
                      <DuoButton type="button" variant="red" size="sm" disabled={busy} onClick={() => void handleDelete(item.id)}>
                        Xóa bài
                      </DuoButton>
                      <DuoButton type="button" variant="outline" size="sm" onClick={() => setConfirmDeleteId(null)}>
                        Thôi
                      </DuoButton>
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      aria-label={`Xóa ${label}`}
                      onClick={() => setConfirmDeleteId(item.id)}
                      className="inline-flex items-center gap-1 rounded-xl border-2 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 px-2.5 py-1.5 text-xs font-black hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showEditor && (
        <Dialog
          label={editingId ? 'Chỉnh sửa bài tập' : 'Soạn bài tập mới'}
          onClose={() => setShowEditor(false)}
          closeOnEscape={false}
          className="max-w-2xl flex flex-col"
        >
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <DialogHeader
              title={editingId ? 'Chỉnh sửa bài tập' : 'Soạn bài tập mới'}
              onClose={() => setShowEditor(false)}
            />
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-4 text-xs sm:text-sm">
            {formError && (
              <div className="rounded-xl bg-rose-50 dark:bg-rose-950/60 border-2 border-rose-300 px-3 py-2 text-xs font-bold text-rose-700 dark:text-rose-200">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-2xs font-black uppercase text-slate-500 dark:text-slate-400 mb-1">Loại bài</label>
                <select
                  value={kind}
                  onChange={(e) => setKind(e.target.value as typeof kind)}
                  className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2 text-xs font-bold"
                >
                  <option value="code_boss">Viết code Python</option>
                  <option value="multiple_choice">Trắc nghiệm</option>
                </select>
              </div>
              <div>
                <label className="block text-2xs font-black uppercase text-slate-500 dark:text-slate-400 mb-1">Chuyên đề</label>
                <select
                  value={unitId}
                  onChange={(e) => setUnitId(e.target.value)}
                  className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2 text-xs font-bold"
                >
                  {CURRICULUM_UNITS.map((u) => (
                    <option key={u.id} value={u.id}>
                      Unit {u.number}: {u.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-2xs font-black uppercase text-slate-500 dark:text-slate-400 mb-1">Mức độ (1–5)</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(Number(e.target.value) as ExerciseLevel)}
                  className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2 text-xs font-bold"
                >
                  {[1, 2, 3, 4, 5].map((lv) => (
                    <option key={lv} value={lv}>
                      Mức {lv}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-2xs font-black uppercase text-slate-500 dark:text-slate-400 mb-1">Chủ đề ngắn</label>
                <input
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="VD: Vòng lặp for"
                  className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2 text-xs font-bold"
                />
              </div>
              {kind === 'code_boss' && (
                <div>
                  <label className="block text-2xs font-black uppercase text-slate-500 dark:text-slate-400 mb-1">Tên bài</label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="VD: Đếm số chẵn trong dãy"
                    className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2 text-xs font-bold"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-2xs font-black uppercase text-slate-500 dark:text-slate-400 mb-1">Đề bài</label>
              <textarea
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Mô tả rõ dữ liệu vào và kết quả cần in..."
                className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2 text-xs font-semibold"
              />
            </div>

            {kind === 'code_boss' ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-2xs font-black uppercase text-slate-500 dark:text-slate-400 mb-1">
                      Code khởi đầu (Starter)
                    </label>
                    <textarea
                      rows={4}
                      value={starterCode}
                      onChange={(e) => setStarterCode(e.target.value)}
                      className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-2xs font-black uppercase text-slate-500 dark:text-slate-400 mb-1">
                      Lời giải mẫu (Solution)
                    </label>
                    <textarea
                      rows={4}
                      value={solutionCode}
                      onChange={(e) => setSolutionCode(e.target.value)}
                      placeholder="n = int(input())..."
                      className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2 font-mono text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-2xs font-black uppercase text-slate-500 dark:text-slate-400">Test chấm tự động</label>
                    <button
                      type="button"
                      onClick={() =>
                        setTests((prev) => [
                          ...prev,
                          { mode: 'io', inputOrCall: '', expected: '', isHidden: true, hintVi: '' },
                        ])
                      }
                      className="text-xs font-black text-sky-700 dark:text-sky-300 hover:underline cursor-pointer"
                    >
                      + Thêm test
                    </button>
                  </div>
                  {tests.map((tc, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0E1726] p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2 text-2xs font-black">
                        <span>Test {idx + 1}</span>
                        <div className="flex items-center gap-3">
                          <label className="inline-flex items-center gap-1 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={tc.mode === 'fn'}
                              onChange={(e) =>
                                setTests((prev) =>
                                  prev.map((row, i) =>
                                    i === idx ? { ...row, mode: e.target.checked ? 'fn' : 'io' } : row,
                                  ),
                                )
                              }
                            />
                            Gọi hàm
                          </label>
                          <label className="inline-flex items-center gap-1 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={tc.isHidden}
                              onChange={(e) =>
                                setTests((prev) =>
                                  prev.map((row, i) => (i === idx ? { ...row, isHidden: e.target.checked } : row)),
                                )
                              }
                            />
                            Test ẩn
                          </label>
                          {tests.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setTests((prev) => prev.filter((_, i) => i !== idx))}
                              className="text-rose-500 cursor-pointer"
                            >
                              Xóa
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <textarea
                          rows={tc.mode === 'fn' ? 1 : 3}
                          value={tc.inputOrCall}
                          onChange={(e) =>
                            setTests((prev) =>
                              prev.map((row, i) => (i === idx ? { ...row, inputOrCall: e.target.value } : row)),
                            )
                          }
                          placeholder={tc.mode === 'fn' ? 'ten_ham(2, 3)' : 'Dữ liệu cho input(), mỗi lần đọc một dòng'}
                          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1220] px-2.5 py-1.5 font-mono text-xs"
                        />
                        <textarea
                          rows={tc.mode === 'fn' ? 1 : 3}
                          value={tc.expected}
                          onChange={(e) =>
                            setTests((prev) =>
                              prev.map((row, i) => (i === idx ? { ...row, expected: e.target.value } : row)),
                            )
                          }
                          placeholder={tc.mode === 'fn' ? 'repr kết quả (VD: 5)' : 'Toàn bộ những gì print() in ra'}
                          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1220] px-2.5 py-1.5 font-mono text-xs"
                        />
                      </div>
                      {tc.isHidden && (
                        <input
                          value={tc.hintVi}
                          onChange={(e) =>
                            setTests((prev) =>
                              prev.map((row, i) => (i === idx ? { ...row, hintVi: e.target.value } : row)),
                            )
                          }
                          placeholder="Gợi ý khi sai test ẩn này (tuỳ chọn)"
                          className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1220] px-2.5 py-1.5 text-xs"
                        />
                      )}
                    </div>
                  ))}
                </div>

                <div>
                  <label className="block text-2xs font-black uppercase text-slate-500 dark:text-slate-400 mb-1">
                    Gợi ý cho học sinh (mỗi dòng 1 gợi ý)
                  </label>
                  <textarea
                    rows={2}
                    value={hintsText}
                    onChange={(e) => setHintsText(e.target.value)}
                    placeholder="Dùng vòng lặp for..."
                    className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2 text-xs"
                  />
                </div>
              </>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="block text-2xs font-black uppercase text-slate-500 dark:text-slate-400 mb-1">
                    Đoạn code minh họa (tùy chọn)
                  </label>
                  <textarea
                    rows={3}
                    value={mcCode}
                    onChange={(e) => setMcCode(e.target.value)}
                    className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2 font-mono text-xs"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-2xs font-black uppercase text-slate-500 dark:text-slate-400">
                    Các phương án (chọn nút tròn bên trái để đánh dấu đáp án đúng)
                  </label>
                  {mcOptions.map((opt, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="mc-correct"
                        checked={mcCorrectIndex === idx}
                        onChange={() => setMcCorrectIndex(idx)}
                      />
                      <input
                        value={opt}
                        onChange={(e) =>
                          setMcOptions((prev) => prev.map((o, i) => (i === idx ? e.target.value : o)))
                        }
                        placeholder={`Phương án ${idx + 1}`}
                        className="flex-1 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-1.5 text-xs font-bold"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="block text-2xs font-black uppercase text-slate-500 dark:text-slate-400 mb-1">Giải thích đáp án</label>
              <textarea
                rows={2}
                value={explanationVi}
                onChange={(e) => setExplanationVi(e.target.value)}
                placeholder="Giải thích ngắn gọn để học sinh hiểu sau khi làm..."
                className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-end gap-2.5 bg-slate-50 dark:bg-[#0E1726]">
            <DuoButton type="button" variant="outline" size="sm" onClick={() => setShowEditor(false)}>
              Hủy
            </DuoButton>
            <DuoButton type="button" variant="blue" size="sm" disabled={busy} onClick={() => void saveItem(false)}>
              Lưu riêng tư
            </DuoButton>
            <DuoButton type="button" variant="green" size="sm" disabled={busy} onClick={() => void saveItem(true)}>
              <Send className="h-3.5 w-3.5" /> Lưu &amp; Gửi Admin duyệt
            </DuoButton>
          </div>
        </Dialog>
      )}
    </div>
  );
};
