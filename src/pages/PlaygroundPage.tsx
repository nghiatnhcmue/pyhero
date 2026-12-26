import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Check,
  Clock,
  Download,
  FileCode2,
  FileText,
  FlaskConical,
  FolderOpen,
  Gauge,
  ListOrdered,
  Maximize2,
  Minimize2,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Share2,
  Sparkles,
  Terminal,
  X,
} from 'lucide-react';
import {
  PLAYGROUND_SAMPLES,
  type PlaygroundSample,
} from '../data/curriculum/playgroundSamples.ts';
import {
  runPythonCode,
  subscribePyodideStatus,
  warmupPyodide,
  type PyodideRuntimeStatus,
  type PythonExecResult,
} from '../lib/pyodide/pythonRunner.ts';
import { copyText } from '../lib/clipboard.ts';
import { downloadFile } from '../lib/download.ts';
import { showLine } from '../lib/editor/showLine.ts';
import type { Program } from '../lib/engine/programs.ts';
import { readLocal, readLocalJson, removeLocal, writeLocal } from '../lib/localStore.ts';
import { encodeSharePayload } from '../lib/playground/shareLink.ts';
import { playgroundKeys, type PlaygroundKeys } from '../lib/playground/storageKeys.ts';
import { useAppStore } from '../store/useAppStore.tsx';
import { NavPlayground3DIcon } from '../components/icons/PyHeroIcons.tsx';
import { CodeEditorBox } from '../components/ui/CodeEditorBox.tsx';
import { LiveCodeTips } from '../components/lesson/CodeTips.tsx';
import { DuoButton } from '../components/ui/DuoButton.tsx';
import {
  PlaygroundTestRunner,
  type PlaygroundTestCase,
} from '../components/playground/PlaygroundTestRunner.tsx';
import { PlaygroundBenchmark } from '../components/playground/PlaygroundBenchmark.tsx';
import { PlaygroundSideLibrary } from '../components/playground/PlaygroundSideLibrary.tsx';
import {
  PlaygroundHistoryPanel,
  type PlaygroundHistoryItem,
} from '../components/playground/PlaygroundHistoryPanel.tsx';
import { ProgramSteps } from '../components/trace/ProgramSteps.tsx';

interface PlaygroundFile {
  id: string;
  name: string;
  content: string;
}

type RightTabId = 'console' | 'steps' | 'tips' | 'tests' | 'benchmark' | 'files' | 'history';

/** Một lần bấm "Chạy từng bước" */
interface StepRun {
  id: number;
  fileId: string;
  filename: string;
  program: Program;
}

const BLANK_CODE = 'print("Xin chào PyHero!")\n';
const MAX_FILES = 8;
const MAX_HISTORY = 20;

const FEATURED_SAMPLE_IDS = [
  'sample-u1',
  'sample-u5',
  'sample-u13',
  'sample-u15',
  'sample-u23-xephang',
];

function sanitizeFilename(raw: string, fallback = 'main.py'): string {
  const base = raw
    .trim()
    .replace(/[/\\:*?"<>|]/g, '_')
    .replace(/\.py$/i, '')
    .slice(0, 45);
  return !base || base.includes('..') ? fallback : `${base}.py`;
}

function readShareParam(): string | null {
  // Liên kết mới đặt code sau dấu # để không phải gửi lên máy chủ; liên kết cũ dùng ?share=
  return (
    new URLSearchParams(window.location.hash.slice(1)).get('share') ??
    new URLSearchParams(window.location.search).get('share')
  );
}

/** Code tự viết, không phải code trống hay code mẫu còn nguyên */
function isOwnCode(content: string): boolean {
  const text = content.trim();
  return text !== '' && text !== BLANK_CODE.trim() && !PLAYGROUND_SAMPLES.some((s) => s.code.trim() === text);
}

function sanitizeIoBase(raw: string): string {
  return raw.replace(/[^A-Za-z0-9_-]/g, '').toUpperCase().slice(0, 24);
}

function decodeSharePayload(encoded: string): {
  files?: PlaygroundFile[];
  activeFile?: string;
  stdin?: string;
  ioFile?: string;
  useFileMode?: boolean;
} | null {
  try {
    const padded = encoded.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((encoded.length + 3) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed || typeof parsed !== 'object') return null;
    if (Array.isArray(parsed.files)) {
      const files = parsed.files
        .slice(0, MAX_FILES)
        .filter((f: unknown) => f && typeof f === 'object' && typeof (f as PlaygroundFile).content === 'string')
        .map((f: PlaygroundFile, idx: number) => ({
          id: `share_${idx}`,
          name: sanitizeFilename(String(f.name || `file_${idx + 1}.py`), `file_${idx + 1}.py`),
          content: String(f.content),
        }));
      return {
        files: files.length > 0 ? files : undefined,
        activeFile: typeof parsed.activeFile === 'string' ? parsed.activeFile : undefined,
        stdin: typeof parsed.stdin === 'string' ? parsed.stdin : '',
        ioFile: typeof parsed.ioFile === 'string' ? sanitizeIoBase(parsed.ioFile) : 'BAI1',
        useFileMode: Boolean(parsed.useFileMode),
      };
    }
    return null;
  } catch {
    return null;
  }
}

interface InitialWorkspace {
  files: PlaygroundFile[];
  activeFileId: string;
  stdinText: string;
  useFileMode: boolean;
  ioFile: string;
  tests: PlaygroundTestCase[];
  selectedSampleId: string | null;
}

function parseWorkspace(raw: string | null): InitialWorkspace | null {
  try {
    const parsed = raw ? JSON.parse(raw) : null;
    if (!Array.isArray(parsed?.files)) return null;
    const files: PlaygroundFile[] = parsed.files
      .filter((f: PlaygroundFile) => typeof f?.content === 'string' && typeof f?.name === 'string')
      .slice(0, MAX_FILES);
    if (files.length === 0) return null;
    return {
      files,
      activeFileId: files.some((f) => f.id === parsed.activeFileId) ? parsed.activeFileId : files[0].id,
      stdinText: typeof parsed.stdinText === 'string' ? parsed.stdinText : '',
      useFileMode: Boolean(parsed.useFileMode),
      ioFile: sanitizeIoBase(String(parsed.ioFile || 'BAI1')) || 'BAI1',
      tests: Array.isArray(parsed.tests) ? parsed.tests : [],
      selectedSampleId: typeof parsed.selectedSampleId === 'string' ? parsed.selectedSampleId : null,
    };
  } catch {
    // Dữ liệu cũ hỏng thì coi như chưa có
    return null;
  }
}

type ShareState = 'none' | 'loaded' | 'broken';

function loadInitialWorkspace(keys: PlaygroundKeys): { workspace: InitialWorkspace; share: ShareState; savedRaw: string | null } {
  const defaultSample = PLAYGROUND_SAMPLES[0];
  const savedRaw = readLocal(keys.workspace);
  const own: InitialWorkspace = parseWorkspace(savedRaw) ?? {
    files: [{ id: 'f_main', name: 'main.py', content: defaultSample.code }],
    activeFileId: 'f_main',
    stdinText: defaultSample.stdin,
    useFileMode: Boolean(defaultSample.ioFile),
    ioFile: defaultSample.ioFile || 'BAI1',
    tests: [],
    selectedSampleId: defaultSample.id,
  };

  const shareParam = readShareParam();
  if (!shareParam) return { workspace: own, share: 'none', savedRaw };
  const decoded = decodeSharePayload(shareParam);
  if (!decoded?.files?.length) return { workspace: own, share: 'broken', savedRaw };
  const target = decoded.files.find((f) => f.name === decoded.activeFile) || decoded.files[0];
  return {
    workspace: {
      files: decoded.files,
      activeFileId: target.id,
      stdinText: decoded.stdin ?? '',
      useFileMode: Boolean(decoded.useFileMode),
      ioFile: decoded.ioFile || 'BAI1',
      tests: [],
      selectedSampleId: null,
    },
    share: 'loaded',
    savedRaw,
  };
}

function loadInitialHistory(keys: PlaygroundKeys): PlaygroundHistoryItem[] {
  const saved = readLocalJson(keys.history);
  return Array.isArray(saved) ? saved.slice(0, MAX_HISTORY) : [];
}

export const PlaygroundPage: React.FC = () => {
  const navigate = useNavigate();
  const { accountId } = useAppStore();
  const keys = useMemo(() => playgroundKeys(accountId), [accountId]);
  const [{ workspace: init, share: initialShare, savedRaw }] = useState(() => loadInitialWorkspace(keys));
  const [files, setFiles] = useState<PlaygroundFile[]>(init.files);
  const [activeFileId, setActiveFileId] = useState<string>(init.activeFileId);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');

  const [stdinText, setStdinText] = useState(init.stdinText);
  const [useFileMode, setUseFileMode] = useState(init.useFileMode);
  const [ioFile, setIoFile] = useState(init.ioFile);
  const [tests, setTests] = useState<PlaygroundTestCase[]>(init.tests);
  const [selectedSampleId, setSelectedSampleId] = useState<string | null>(init.selectedSampleId);
  const [shareNotice, setShareNotice] = useState<ShareState>(initialShare);
  const [ownWorkspace, setOwnWorkspace] = useState<InitialWorkspace | null>(() =>
    parseWorkspace(readLocal(keys.beforeShare)),
  );

  const [history, setHistory] = useState<PlaygroundHistoryItem[]>(() => loadInitialHistory(keys));
  const [status, setStatus] = useState<PyodideRuntimeStatus>('idle');
  const [running, setRunning] = useState(false);
  const [execMs, setExecMs] = useState<number | null>(null);
  const [result, setResult] = useState<PythonExecResult | null>(null);
  const [stepRun, setStepRun] = useState<StepRun | null>(null);
  /** Dòng của bước đang xem */
  const [stepAt, setStepAt] = useState<{ line: number; failed: boolean } | null>(null);
  const followStep = useCallback((line: number, failed: boolean) => setStepAt({ line, failed }), []);

  const [rightTab, setRightTab] = useState<RightTabId>('console');
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [fileNotice, setFileNotice] = useState<string | null>(null);
  const [splitPct, setSplitPct] = useState(56);

  const editorRef = useRef<HTMLTextAreaElement | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const splitContainerRef = useRef<HTMLDivElement | null>(null);
  const draggingSplit = useRef(false);

  const activeFile = useMemo(
    () => files.find((f) => f.id === activeFileId) || files[0],
    [files, activeFileId],
  );

  const otherFiles = useMemo(() => {
    const map: Record<string, string> = {};
    for (const f of files) {
      if (f.id !== activeFile.id) map[f.name] = f.content;
    }
    return map;
  }, [files, activeFile.id]);

  const featuredSamples = useMemo(
    () =>
      FEATURED_SAMPLE_IDS.map((id) => PLAYGROUND_SAMPLES.find((s) => s.id === id)).filter(
        Boolean,
      ) as PlaygroundSample[],
    [],
  );

  useEffect(() => {
    const unsub = subscribePyodideStatus(setStatus);
    warmupPyodide();
    return unsub;
  }, []);

  useEffect(() => {
    if (initialShare === 'none') return;
    const saved = parseWorkspace(savedRaw);
    // Đang có bản cất từ trước thì giữ bản đó: phần đang mở lúc này là code được chia sẻ lần trước
    if (initialShare === 'loaded' && saved?.files.some((f) => isOwnCode(f.content)) && !readLocal(keys.beforeShare)) {
      writeLocal(keys.beforeShare, savedRaw!);
      setOwnWorkspace(saved);
    }
    // Bỏ mã chia sẻ khỏi địa chỉ, nếu không thì tải lại trang sẽ xóa phần vừa sửa
    navigate('/playground', { replace: true });
  }, [initialShare, savedRaw, navigate, keys]);

  useEffect(() => {
    writeLocal(
      keys.workspace,
      JSON.stringify({ files, activeFileId, stdinText, useFileMode, ioFile, tests, selectedSampleId }),
    );
  }, [keys, files, activeFileId, stdinText, useFileMode, ioFile, tests, selectedSampleId]);

  useEffect(() => {
    writeLocal(keys.history, JSON.stringify(history));
  }, [keys, history]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!draggingSplit.current || !splitContainerRef.current) return;
      const rect = splitContainerRef.current.getBoundingClientRect();
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setSplitPct(Math.max(38, Math.min(72, pct)));
    };
    const onUp = () => {
      draggingSplit.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  /** Code vừa đổi thì các bước đã ghi không còn khớp nữa */
  const forgetSteps = () => {
    setStepRun(null);
    setStepAt(null);
  };

  const updateActiveCode = (nextCode: string) => {
    setFiles((prev) => prev.map((f) => (f.id === activeFile.id ? { ...f, content: nextCode } : f)));
    forgetSteps();
  };

  const jumpToLine = (line: number) => {
    const el = editorRef.current;
    if (!el || line < 1) return;
    const text = activeFile.content;
    const lines = text.split('\n');
    const idx = Math.min(line - 1, lines.length - 1);
    let start = 0;
    for (let i = 0; i < idx; i++) start += lines[i].length + 1;
    const end = start + lines[idx].length;
    el.focus();
    el.setSelectionRange(start, end);
    showLine(el, line);
  };

  /** Code tự viết mà bị thay thì không lấy lại được, nên hỏi trước */
  const okToReplace = (content: string): boolean =>
    !isOwnCode(content) || window.confirm(`Code đang có trong ${activeFile.name} sẽ bị thay. Bạn muốn tiếp tục?`);

  const handleSelectSample = (sample: PlaygroundSample) => {
    if (!okToReplace(activeFile.content)) return;
    setSelectedSampleId(sample.id);
    setFiles((prev) =>
      prev.map((f) => (f.id === activeFile.id ? { ...f, content: sample.code } : f)),
    );
    setStdinText(sample.stdin);
    if (sample.ioFile) {
      setUseFileMode(true);
      setIoFile(sample.ioFile);
    } else {
      setUseFileMode(false);
    }
    setResult(null);
    forgetSteps();
    setExecMs(null);
    setRightTab('console');
  };

  const handleInsertSnippet = (snippet: string) => {
    const el = editorRef.current;
    const cur = activeFile.content;
    if (!el) {
      updateActiveCode(cur + (cur.endsWith('\n') || !cur ? '' : '\n') + snippet);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const next = cur.slice(0, start) + snippet + cur.slice(end);
    updateActiveCode(next);
    window.requestAnimationFrame(() => {
      el.focus();
      const pos = start + snippet.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const activeIo = useFileMode ? sanitizeIoBase(ioFile) || 'BAI1' : undefined;
  const runOptions = {
    stdin: stdinText,
    ioFile: activeIo,
    virtualFiles: Object.keys(otherFiles).length > 0 ? otherFiles : undefined,
    keepFiles: true,
  };

  const handleRun = async () => {
    if (running) return;
    setRunning(true);
    setRightTab('console');
    const t0 = performance.now();
    const res = await runPythonCode(activeFile.content, { ...runOptions, echoPrompt: !activeIo });
    const ms = Math.round((res.durationMs ?? performance.now() - t0) * 10) / 10;
    setExecMs(ms);
    setResult(res);
    setRunning(false);

    const now = new Date();
    const hhmm = now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setHistory((prev) =>
      [
        {
          id: `run_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          time: hhmm,
          filename: activeFile.name,
          ok: res.ok,
          durationMs: ms,
          code: activeFile.content,
          stdin: stdinText,
          ioFile: activeIo || '',
          useFileMode: Boolean(activeIo),
          stdout: res.stdout,
        },
        ...prev,
      ].slice(0, MAX_HISTORY),
    );
  };

  const runSteps = () => {
    setRightTab('steps');
    setStepAt(null);
    setStepRun({
      id: Date.now(),
      fileId: activeFile.id,
      filename: activeFile.name,
      program: { ...runOptions, code: activeFile.content },
    });
  };

  const addFileTab = () => {
    if (files.length >= MAX_FILES) return;
    let n = files.length + 1;
    while (files.some((f) => f.name === `module_${n}.py`)) n++;
    const nextFile: PlaygroundFile = {
      id: `f_${Date.now()}`,
      name: `module_${n}.py`,
      content: `# Tệp phụ trợ ${n}\ndef chao(ten):\n    return f"Xin chào {ten}!"\n`,
    };
    setFiles((prev) => [...prev, nextFile]);
    setActiveFileId(nextFile.id);
  };

  const closeFileTab = (id: string) => {
    const target = files.find((f) => f.id === id);
    if (files.length <= 1 || !target) return;
    if (target.content.trim() && !window.confirm(`Đóng ${target.name}? Code trong tab này sẽ mất.`)) return;
    const next = files.filter((f) => f.id !== id);
    setFiles(next);
    if (activeFileId === id) setActiveFileId(next[0].id);
  };

  const commitRename = (id: string) => {
    const cleaned = sanitizeFilename(renameDraft, files.find((f) => f.id === id)?.name);
    if (!files.some((f) => f.id !== id && f.name === cleaned)) {
      setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, name: cleaned } : f)));
    }
    setRenamingId(null);
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const content = (await file.text()).replace(/\r\n?/g, '\n');
    const fname = sanitizeFilename(file.name, 'imported.py');
    const existing = files.find((f) => f.name === fname);
    setFileNotice(null);
    if (existing) {
      if (existing.content !== content && !window.confirm(`Đã có tab ${fname}. Thay code trong tab đó bằng tệp vừa chọn?`)) {
        return;
      }
      setFiles((prev) => prev.map((f) => (f.id === existing.id ? { ...f, content } : f)));
      setActiveFileId(existing.id);
    } else if (files.length < MAX_FILES) {
      const nf: PlaygroundFile = { id: `f_${Date.now()}`, name: fname, content };
      setFiles((prev) => [...prev, nf]);
      setActiveFileId(nf.id);
    } else {
      setFileNotice(`Đang mở đủ ${MAX_FILES} tab. Hãy đóng bớt một tab rồi mở lại tệp ${file.name}.`);
      return;
    }
    setResult(null);
    forgetSteps();
  };

  const handleShare = async () => {
    const encoded = encodeSharePayload({
      files: files.map((f) => ({ name: f.name, content: f.content })),
      activeFile: activeFile.name,
      stdin: stdinText,
      ioFile,
      useFileMode,
    });
    const url = `${window.location.origin}${window.location.pathname}#share=${encoded}`;
    if (!(await copyText(url))) {
      window.prompt('Trình duyệt không cho chép tự động. Bạn chép liên kết này nhé:', url);
      return;
    }
    setCopiedShare(true);
    window.setTimeout(() => setCopiedShare(false), 1800);
  };

  const restoreOwnWorkspace = () => {
    if (!ownWorkspace) return;
    setFiles(ownWorkspace.files);
    setActiveFileId(ownWorkspace.activeFileId);
    setStdinText(ownWorkspace.stdinText);
    setUseFileMode(ownWorkspace.useFileMode);
    setIoFile(ownWorkspace.ioFile);
    setTests(ownWorkspace.tests);
    setSelectedSampleId(ownWorkspace.selectedSampleId);
    setResult(null);
    forgetSteps();
    setExecMs(null);
    forgetOwnWorkspace();
  };

  const forgetOwnWorkspace = () => {
    removeLocal(keys.beforeShare);
    setOwnWorkspace(null);
    setShareNotice('none');
  };

  const outputFileEntries = Object.entries(result?.outputFiles || {});
  // Đang xem một tệp khác thì khung bên trái không phải code của các bước này
  const stepsBesideCode = stepRun?.fileId === activeFile.id;
  const stepShown = rightTab === 'steps' && stepsBesideCode ? stepAt : null;
  const activeErrorLine =
    rightTab === 'console' && result && !result.ok
      ? result.translatedError?.lineNumber ?? result.errorLine
      : stepShown?.failed
        ? stepShown.line
        : null;

  const statusMeta = {
    ready: { dot: 'bg-emerald-500', label: 'Python sẵn sàng' },
    loading: { dot: 'bg-amber-400 animate-pulse', label: 'Đang mở Python...' },
    error: { dot: 'bg-rose-500', label: 'Chưa mở được Python' },
    idle: { dot: 'bg-slate-400', label: 'Sẵn sàng' },
  }[status];

  const RIGHT_TABS: Array<{ id: RightTabId; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: 'console', label: 'Kết quả', icon: <Terminal className="h-3.5 w-3.5" /> },
    { id: 'steps', label: 'Từng bước', icon: <ListOrdered className="h-3.5 w-3.5" /> },
    { id: 'tips', label: 'Góp ý', icon: <Sparkles className="h-3.5 w-3.5" /> },
    { id: 'tests', label: 'Tự kiểm tra', icon: <FlaskConical className="h-3.5 w-3.5" />, badge: tests.length || undefined },
    { id: 'benchmark', label: 'So tốc độ', icon: <Gauge className="h-3.5 w-3.5" /> },
    { id: 'files', label: 'Tệp', icon: <FileText className="h-3.5 w-3.5" />, badge: outputFileEntries.length || undefined },
    { id: 'history', label: 'Lịch sử', icon: <Clock className="h-3.5 w-3.5" />, badge: history.length || undefined },
  ];

  return (
    <div
      className={
        fullscreen
          ? 'fixed inset-0 z-50 bg-[#F7F9FC] dark:bg-[#0B1220] p-3 sm:p-5 overflow-auto space-y-3'
          : 'space-y-4'
      }
    >
      {/* Thanh tiêu đề & công cụ nhanh */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <NavPlayground3DIcon size={38} className="shrink-0" />
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-tight truncate">
              Viết code Python 3
            </h1>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
              Chạy thử, xem từng bước, tự kiểm tra và so tốc độ
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] px-2.5 py-1.5 text-2xs font-extrabold">
            <span className={`h-2 w-2 rounded-full ${statusMeta.dot}`} />
            <span className="sr-only sm:not-sr-only">{statusMeta.label}</span>
          </div>

          <button
            type="button"
            onClick={() => setLibraryOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#58CC02] bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-200 px-3 py-1.5 text-xs font-black text-emerald-800 cursor-pointer"
          >
            <BookOpen className="h-3.5 w-3.5" /> Thư viện ({PLAYGROUND_SAMPLES.length})
          </button>

          <button
            type="button"
            onClick={() => void handleShare()}
            title="Sao chép liên kết chia sẻ code"
            className="inline-flex items-center gap-1 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] hover:bg-slate-50 dark:hover:bg-slate-800 px-2.5 py-1.5 text-xs font-extrabold cursor-pointer"
          >
            {copiedShare ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Share2 className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{copiedShare ? 'Đã chép link!' : 'Chia sẻ'}</span>
          </button>

          <input
            ref={uploadInputRef}
            type="file"
            accept=".py,.txt"
            onChange={(e) => void handleUploadFile(e)}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => uploadInputRef.current?.click()}
            title="Mở tệp .py từ máy"
            className="inline-flex items-center gap-1 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] hover:bg-slate-50 dark:hover:bg-slate-800 px-2.5 py-1.5 text-xs font-extrabold cursor-pointer"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Mở .py</span>
          </button>

          <button
            type="button"
            onClick={() => downloadFile(activeFile.name, activeFile.content, 'text/x-python')}
            title={`Tải ${activeFile.name}`}
            className="inline-flex items-center gap-1 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] hover:bg-slate-50 dark:hover:bg-slate-800 px-2.5 py-1.5 text-xs font-extrabold cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Tải .py</span>
          </button>

          <button
            type="button"
            onClick={() => setFullscreen((v) => !v)}
            title={fullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
            className="inline-flex items-center gap-1 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] hover:bg-slate-50 dark:hover:bg-slate-800 p-1.5 cursor-pointer"
          >
            {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {(shareNotice !== 'none' || ownWorkspace) && (
        <div
          className={`flex ${ownWorkspace ? 'flex-wrap' : ''} items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-bold ${
            shareNotice === 'broken'
              ? 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200'
              : 'border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-200'
          }`}
        >
          <span>
            {shareNotice === 'broken'
              ? 'Liên kết chia sẻ bị hỏng hoặc bị cắt mất một phần, nên đây vẫn là code của bạn.'
              : 'Code gửi sang đây đã mở sẵn, bạn sửa và chạy thử thoải mái.'}
          </span>
          <span className="inline-flex items-center gap-2">
            {ownWorkspace && (
              <button
                type="button"
                onClick={restoreOwnWorkspace}
                className="rounded-lg border border-sky-300 dark:border-sky-700 bg-white dark:bg-[#131F2E] px-2 py-1 font-black cursor-pointer"
              >
                Quay lại code của mình
              </button>
            )}
            <button
              type="button"
              aria-label="Đóng thông báo"
              onClick={ownWorkspace ? forgetOwnWorkspace : () => setShareNotice('none')}
              className="cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </span>
        </div>
      )}

      {fileNotice && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-3 py-2 text-xs font-bold text-amber-900 dark:text-amber-200"
        >
          <span>{fileNotice}</span>
          <button type="button" aria-label="Đóng thông báo" onClick={() => setFileNotice(null)} className="cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Hàng mẫu nổi bật gọn gàng */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {featuredSamples.map((sample) => {
          const active = selectedSampleId === sample.id;
          return (
            <button
              key={sample.id}
              type="button"
              onClick={() => handleSelectSample(sample)}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-black transition-all cursor-pointer ${
                active
                  ? 'border-[#58CC02] bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-100'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 dark:border-slate-700 dark:bg-[#131F2E] dark:text-slate-200'
              }`}
            >
              <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-2xs font-black uppercase text-slate-600 dark:text-slate-300">
                {sample.unitLabel}
              </span>
              <span>{sample.title}</span>
              {sample.ioFile && <span className="text-2xs text-amber-700 dark:text-amber-300">.INP</span>}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setLibraryOpen(true)}
          className="shrink-0 inline-flex items-center gap-1 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 px-3 py-1.5 text-xs font-black text-slate-600 dark:text-slate-300 hover:border-[#58CC02] hover:text-[#58CC02] cursor-pointer"
        >
          Xem đủ {PLAYGROUND_SAMPLES.length} mẫu & Sổ tay →
        </button>
      </div>

      {/* Khung làm việc chia đôi kéo được trên desktop */}
      <div ref={splitContainerRef} className="flex flex-col lg:flex-row gap-4 lg:gap-0 items-stretch">
        {/* Cột trái: Tabs file + Editor + Thanh chạy */}
        <div
          className="flex flex-col gap-2.5 min-w-0 lg:pr-2 lg:shrink-0 lg:basis-[var(--pg-split)]"
          style={{ '--pg-split': `${splitPct}%` } as React.CSSProperties}
        >
          {/* Thanh tab đa tệp */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {files.map((f) => {
              const active = f.id === activeFile.id;
              return (
                <div
                  key={f.id}
                  onClick={() => setActiveFileId(f.id)}
                  className={`group shrink-0 inline-flex items-center gap-1.5 rounded-t-xl rounded-b-md border-2 px-2.5 py-1 text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'border-slate-700 bg-slate-900 text-emerald-300'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <FileCode2 className="h-3.5 w-3.5 shrink-0" />
                  {renamingId === f.id ? (
                    <input
                      autoFocus
                      value={renameDraft}
                      onChange={(e) => setRenameDraft(e.target.value)}
                      onBlur={() => commitRename(f.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') commitRename(f.id);
                        if (e.key === 'Escape') setRenamingId(null);
                      }}
                      onClick={(e) => e.stopPropagation()}
                      className="w-24 bg-slate-800 px-1 rounded font-mono text-xs text-white focus:outline-none"
                    />
                  ) : (
                    <span
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        setRenamingId(f.id);
                        setRenameDraft(f.name);
                      }}
                      className="font-mono"
                    >
                      {f.name}
                    </span>
                  )}

                  {active && renamingId !== f.id && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setRenamingId(f.id);
                        setRenameDraft(f.name);
                      }}
                      title="Đổi tên tệp"
                      className="p-2 -m-2 text-slate-400 hover:text-amber-300 cursor-pointer"
                    >
                      <Pencil className="h-2.5 w-2.5" />
                    </button>
                  )}

                  {files.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        closeFileTab(f.id);
                      }}
                      title="Đóng tệp"
                      className="p-2 -m-2 text-slate-400 hover:text-rose-400 cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              );
            })}

            {files.length < MAX_FILES && (
              <button
                type="button"
                onClick={addFileTab}
                title="Thêm một tệp Python, tệp khác gọi được bằng lệnh import"
                className="shrink-0 inline-flex items-center gap-1 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 px-2 py-1 text-2xs font-black text-slate-500 dark:text-slate-400 hover:border-sky-400 hover:text-sky-500 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Tệp
              </button>
            )}
          </div>

          <CodeEditorBox
            value={activeFile.content}
            onChange={updateActiveCode}
            filename={activeFile.name}
            minHeightClass={fullscreen ? 'min-h-[480px]' : 'min-h-[380px]'}
            maxHeightClass={fullscreen ? 'max-h-[calc(100vh-270px)]' : 'max-h-[560px]'}
            highlightLine={stepShown && !stepShown.failed ? stepShown.line : null}
            errorLine={activeErrorLine}
            onRunShortcut={() => void handleRun()}
            showActions
            editorRef={editorRef}
          />

          {/* Thanh hành động dưới trình soạn thảo */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <DuoButton
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  if (!okToReplace(activeFile.content)) return;
                  updateActiveCode(BLANK_CODE);
                  setStdinText('');
                  setResult(null);
                  setExecMs(null);
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" /> Xóa
              </DuoButton>

              <button
                type="button"
                onClick={() => setUseFileMode((v) => !v)}
                title="Bấm để đổi cách đọc dữ liệu và in kết quả"
                className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-2.5 py-1.5 text-2xs font-black cursor-pointer transition-all ${
                  useFileMode
                    ? 'border-amber-400 bg-amber-50 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] text-slate-600 dark:text-slate-300'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                {activeIo ? `Vào ra bằng tệp ${activeIo}` : 'Vào ra bằng bàn phím'}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <DuoButton
                type="button"
                variant="amber"
                size="md"
                disabled={running}
                onClick={runSteps}
              >
                <ListOrdered className="h-4 w-4" />
                Chạy từng bước
              </DuoButton>

              <DuoButton
                type="button"
                variant="green"
                size="md"
                disabled={running}
                onClick={() => void handleRun()}
              >
                <Play className="h-4 w-4 fill-current" />
                {running ? 'Đang chạy...' : 'CHẠY PYTHON'}
              </DuoButton>
            </div>
          </div>
        </div>

        {/* Thanh kéo đổi tỷ lệ trên desktop */}
        <div
          role="separator"
          aria-orientation="vertical"
          title="Kéo để điều chỉnh độ rộng 2 khung"
          onMouseDown={() => {
            draggingSplit.current = true;
            document.body.style.cursor = 'col-resize';
            document.body.style.userSelect = 'none';
          }}
          className="hidden lg:flex w-3 shrink-0 items-center justify-center cursor-col-resize group"
        >
          <div className="h-16 w-1 rounded-full bg-slate-300 dark:bg-slate-700 group-hover:bg-[#58CC02] transition-colors" />
        </div>

        {/* Cột phải: Multi-tab Workbench */}
        <div className="flex-1 min-w-0 lg:pl-2 flex flex-col gap-3">
          <div className="flex items-center gap-1 overflow-x-auto pb-1">
            {RIGHT_TABS.map((t) => {
              const active = rightTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setRightTab(t.id)}
                  className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl border-2 px-2.5 py-1.5 text-xs font-black transition-all cursor-pointer ${
                    active
                      ? 'border-sky-500 bg-sky-50 text-sky-900 dark:bg-sky-950/60 dark:text-sky-100 shadow-[0_2px_0_#0284C7]'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {t.icon}
                  <span>{t.label}</span>
                  {t.badge !== undefined && t.badge > 0 && (
                    <span className="rounded-md bg-slate-200 dark:bg-slate-800 px-1 text-2xs font-black text-slate-700 dark:text-slate-200">
                      {t.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Tab: Kết quả */}
          {rightTab === 'console' && (
            <div className="space-y-3">
              <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-3.5 space-y-2 shadow-[0_3px_0_#E2E8F0] dark:shadow-[0_3px_0_#090F1A]">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="playground-stdin"
                    className="text-2xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400"
                  >
                    {activeIo ? `Nội dung tệp ${activeIo}.INP` : 'Dữ liệu gõ vào cho input(), mỗi dòng một giá trị'}
                  </label>
                  {useFileMode && (
                    <button
                      type="button"
                      onClick={() => setRightTab('files')}
                      className="text-2xs font-black text-sky-700 dark:text-sky-300 hover:underline cursor-pointer"
                    >
                      Đổi tên tệp →
                    </button>
                  )}
                </div>
                <textarea
                  id="playground-stdin"
                  rows={3}
                  value={stdinText}
                  onChange={(e) => setStdinText(e.target.value)}
                  placeholder="Ví dụ:&#10;10&#10;20"
                  className="code-font w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] p-2.5 font-mono text-sm focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="rounded-2xl border-2 border-slate-700 bg-[#0F172A] text-slate-100 p-4 min-h-[260px] space-y-3 shadow-lg">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                    {activeIo ? `Tệp ${activeIo}.OUT` : 'Màn hình'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {outputFileEntries.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setRightTab('files')}
                        className="rounded-lg bg-amber-400/20 border border-amber-400/50 px-2 py-0.5 text-2xs font-black text-amber-300 hover:bg-amber-400/30 cursor-pointer"
                      >
                        Xem {outputFileEntries.length} tệp xuất
                      </button>
                    )}
                    {execMs !== null && (
                      <span className="rounded-lg bg-slate-800 px-2 py-0.5 font-mono text-2xs font-bold text-emerald-400">
                        {execMs} ms
                      </span>
                    )}
                  </div>
                </div>

                {!result && (
                  <p className="text-sm font-medium text-slate-400 leading-relaxed">
                    Bấm <strong>CHẠY PYTHON</strong> (<code className="font-mono text-slate-300">Ctrl+Enter</code>) để xem kết quả, hoặc <strong>Chạy từng bước</strong> để xem giá trị các biến sau mỗi dòng.
                  </p>
                )}

                {result?.ok && (
                  <pre className="font-mono text-sm text-emerald-300 whitespace-pre-wrap break-words leading-6 max-h-[340px] overflow-y-auto">
                    {result.stdout || '(Chạy xong, không có kết quả in ra)'}
                  </pre>
                )}

                {result && !result.ok && (
                  <div className="space-y-3">
                    {result.stdout && (
                      <pre className="font-mono text-sm text-emerald-300 whitespace-pre-wrap break-words leading-6 max-h-48 overflow-y-auto">
                        {result.stdout}
                      </pre>
                    )}
                    {result.translatedError && (
                      <div className="rounded-xl bg-rose-950/70 border border-rose-700 p-3 text-xs space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-black text-rose-300">
                            {result.translatedError.titleVi}
                          </span>
                          {result.translatedError.lineNumber !== null && (
                            <button
                              type="button"
                              onClick={() => jumpToLine(result.translatedError!.lineNumber!)}
                              className="rounded-md bg-rose-800 hover:bg-rose-700 px-2 py-0.5 font-mono text-2xs font-black text-white cursor-pointer"
                            >
                              Tới dòng {result.translatedError.lineNumber}
                            </button>
                          )}
                        </div>
                        <div className="text-rose-100">{result.translatedError.explanationVi}</div>
                        <div className="text-amber-300 font-bold">
                          Gợi ý sửa: {result.translatedError.suggestionVi}
                        </div>
                      </div>
                    )}
                    <pre className="font-mono text-xs text-rose-300 whitespace-pre-wrap overflow-x-auto">
                      {result.errorRaw}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab: Từng bước. Sang tab khác rồi quay lại vẫn ở đúng bước đang xem */}
          <div
            className={`rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] p-3.5 sm:p-4 ${
              rightTab === 'steps' ? '' : 'hidden'
            }`}
          >
            {stepRun ? (
              <div className="space-y-3">
                {files.length > 1 && (
                  <p className="text-xs font-black text-slate-600 dark:text-slate-300">Đang xem tệp {stepRun.filename}</p>
                )}
                <ProgramSteps
                  key={stepRun.id}
                  program={stepRun.program}
                  codeBeside={stepsBesideCode}
                  onStep={followStep}
                  arrowKeys={rightTab === 'steps'}
                />
              </div>
            ) : (
              <div className="space-y-3 text-center py-4">
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                  Xem máy chạy lần lượt từng dòng: dòng nào đang chạy, biến nào vừa đổi, vì sao vòng lặp dừng lại.
                </p>
                <DuoButton type="button" variant="blue" size="md" onClick={runSteps}>
                  <ListOrdered className="h-4 w-4" /> Chạy từng bước
                </DuoButton>
              </div>
            )}
          </div>

          {/* Tab: Góp ý cách viết */}
          {rightTab === 'tips' && <LiveCodeTips code={activeFile.content} />}

          {/* Tab: Tự kiểm tra */}
          {rightTab === 'tests' && (
            <PlaygroundTestRunner
              code={activeFile.content}
              ioFile={sanitizeIoBase(ioFile) || 'BAI1'}
              useFileMode={useFileMode}
              otherFiles={otherFiles}
              currentStdin={stdinText}
              tests={tests}
              onTestsChange={setTests}
              onTryInput={(tc) => {
                setStdinText(tc.input);
                setRightTab('console');
              }}
            />
          )}

          {/* Tab: So tốc độ hai cách làm */}
          {rightTab === 'benchmark' && (
            <PlaygroundBenchmark
              mainCode={activeFile.content}
              mainFilename={activeFile.name}
            />
          )}

          {/* Tab: Tệp .INP, .OUT và các tệp .py khác */}
          {rightTab === 'files' && (
            <div className="space-y-3">
              <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-black text-slate-900 dark:text-white">
                      Chế độ vào ra bằng tệp (.INP / .OUT)
                    </div>
                    <p className="text-2xs font-semibold text-slate-500 dark:text-slate-400">
                      Tự tạo tệp <code>.INP</code> trước khi chạy và đọc kết quả từ tệp <code>.OUT</code>.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-1.5 text-xs font-black cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useFileMode}
                      onChange={(e) => setUseFileMode(e.target.checked)}
                      className="h-4 w-4 accent-[#58CC02]"
                    />
                    Bật
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400 shrink-0">Tên tệp:</span>
                  <input
                    aria-label="Tên tệp"
                    value={ioFile}
                    onChange={(e) => setIoFile(sanitizeIoBase(e.target.value))}
                    placeholder="BAI1"
                    className="w-40 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-2.5 py-1.5 font-mono text-xs font-black uppercase focus:outline-none focus:border-amber-400"
                  />
                  <span className="text-2xs font-mono text-slate-500 dark:text-slate-400">
                    → {sanitizeIoBase(ioFile) || 'BAI1'}.INP / .OUT
                  </span>
                </div>

                <div>
                  <label className="block text-2xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Nội dung {sanitizeIoBase(ioFile) || 'BAI1'}.INP
                  </label>
                  <textarea
                    aria-label={`Nội dung tệp ${sanitizeIoBase(ioFile) || 'BAI1'}.INP`}
                    rows={4}
                    value={stdinText}
                    onChange={(e) => setStdinText(e.target.value)}
                    className="code-font w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] p-2 font-mono text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Các tệp đầu ra được chương trình tạo */}
              <div className="rounded-2xl border-2 border-slate-700 bg-[#0F172A] p-3.5 space-y-2.5">
                <div className="text-xs font-black uppercase tracking-wider text-slate-400">
                  Tệp đầu ra sau khi chạy ({outputFileEntries.length})
                </div>
                {outputFileEntries.length === 0 ? (
                  <p className="text-xs font-medium text-slate-400">
                    Chưa có tệp đầu ra nào. Hãy chọn mẫu <strong>XEPHANG</strong> hoặc bật chế độ <code>.INP/.OUT</code> rồi bấm chạy!
                  </p>
                ) : (
                  outputFileEntries.map(([fname, content]) => (
                    <div key={fname} className="rounded-xl border border-slate-700 bg-slate-900 p-2.5 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-black text-amber-300">{fname}</span>
                        <button
                          type="button"
                          onClick={() => downloadFile(fname, content, 'text/plain')}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-800 hover:bg-slate-700 px-2 py-0.5 text-2xs font-black text-slate-200 cursor-pointer"
                        >
                          <Download className="h-3 w-3" /> Tải về
                        </button>
                      </div>
                      <pre className="font-mono text-xs text-emerald-300 whitespace-pre-wrap max-h-40 overflow-y-auto">
                        {content || '(tệp rỗng)'}
                      </pre>
                    </div>
                  ))
                )}
              </div>

              {Object.keys(otherFiles).length > 0 && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#131F2E] px-3 py-2 text-2xs font-bold text-slate-600 dark:text-slate-300">
                  Các tệp Python khác đang mở, gọi được bằng lệnh <code>import</code>:{' '}
                  <span className="font-mono text-sky-700 dark:text-sky-300">
                    {Object.keys(otherFiles).join(', ')}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Tab: Lịch sử */}
          {rightTab === 'history' && (
            <PlaygroundHistoryPanel
              items={history}
              onRestore={(item) => {
                const unsaved = item.code !== activeFile.content && !history.some((h) => h.code === activeFile.content);
                if (unsaved && !okToReplace(activeFile.content)) return;
                updateActiveCode(item.code);
                setStdinText(item.stdin);
                setUseFileMode(item.useFileMode);
                if (item.ioFile) setIoFile(item.ioFile);
                setRightTab('console');
              }}
              onClear={() => setHistory([])}
            />
          )}
        </div>
      </div>

      <PlaygroundSideLibrary
        open={libraryOpen}
        onClose={() => setLibraryOpen(false)}
        selectedSampleId={selectedSampleId}
        onSelectSample={handleSelectSample}
        onInsertSnippet={handleInsertSnippet}
      />
    </div>
  );
};
