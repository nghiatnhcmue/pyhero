/* eslint-disable no-undef */
let pyodideReadyPromise = null;

const PYODIDE_BASES = [
  'https://cdn.jsdelivr.net/pyodide/v0.27.4/full/',
  'https://unpkg.com/pyodide@0.27.4/',
];

async function loadFromAnyCdn() {
  let lastErr = null;
  for (const base of PYODIDE_BASES) {
    try {
      if (typeof loadPyodide !== 'function') importScripts(base + 'pyodide.js');
      // Lõi WebAssembly phải lấy từ chính CDN đang dùng được, không cố định CDN đầu tiên
      return await loadPyodide({ indexURL: base });
    } catch (err) {
      lastErr = err;
    }
  }
  throw new Error('EngineLoadError: Không thể tải bộ chạy Python (Pyodide). ' + (lastErr ? String(lastErr) : ''));
}

/** Thiếu phần góp ý cách viết thì vẫn chạy và chấm bài bình thường */
const NO_TIPS = 'def pyhero_tips(*_):\n    return []';

async function fetchSource(file) {
  const res = await fetch('/' + file);
  if (!res.ok) throw new Error('EngineLoadError: Không thể tải ' + file + ' (' + res.status + ')');
  return res.text();
}

/**
 * Code chạy ở đây có thể do người khác soạn (bài giáo viên đóng góp), nên sau khi nạp xong
 * thì cắt đường từ Python ra mạng và ra dữ liệu lưu trên máy học sinh.
 */
function lockDownWorker(pyodide) {
  pyodide.runPython(`
def _pyhero_lockdown():
    import sys as _sys
    for _name in ('js', 'pyodide_js', 'pyodide', 'pyodide.code', 'pyodide.ffi', 'pyodide.http', '_pyodide', '_pyodide_core'):
        _sys.modules[_name] = None
_pyhero_lockdown()
del _pyhero_lockdown
`);
  const blocked = ['fetch', 'XMLHttpRequest', 'WebSocket', 'WebTransport', 'EventSource', 'caches', 'indexedDB', 'importScripts', 'Worker', 'BroadcastChannel'];
  for (const name of blocked) {
    for (let owner = self; owner; owner = Object.getPrototypeOf(owner)) {
      if (Object.prototype.hasOwnProperty.call(owner, name)) {
        try {
          Object.defineProperty(owner, name, { value: undefined, writable: false, configurable: false });
        } catch {
          // Thuộc tính không cho sửa: bỏ qua, các lớp chặn khác vẫn còn
        }
      }
    }
  }
}

function initPyodide() {
  if (pyodideReadyPromise) return pyodideReadyPromise;

  pyodideReadyPromise = (async () => {
    self.postMessage({ type: 'status', status: 'loading' });
    const [pyodide, runtimeSource, tipsSource] = await Promise.all([
      loadFromAnyCdn(),
      fetchSource('pyhero-runtime.py'),
      fetchSource('pyhero-tips.py').then((s) => (s.includes('def pyhero_tips') ? s : NO_TIPS), () => NO_TIPS),
    ]);
    pyodide.runPython(runtimeSource);
    // Chạy trong không gian tên riêng để tên hàm phụ của hai tệp không đè nhau
    const tipsSpace = pyodide.toPy({ __name__: 'pyhero_tips' });
    pyodide.runPython(tipsSource, { globals: tipsSpace });
    pyodide.globals.set('pyhero_tips', tipsSpace.get('pyhero_tips'));
    lockDownWorker(pyodide);
    self.postMessage({ type: 'status', status: 'ready' });
    return pyodide;
  })();

  pyodideReadyPromise.catch(() => {
    pyodideReadyPromise = null;
    self.postMessage({ type: 'status', status: 'error' });
  });

  return pyodideReadyPromise;
}

self.onmessage = async (event) => {
  const msg = event.data || {};
  if (msg.type === 'warmup') {
    // Lỗi tải đã được báo qua status ở trên
    await initPyodide().catch(() => {});
    return;
  }

  if (['exec', 'steps', 'tips'].includes(msg.type)) {
    const { requestId, code, stdin, callExpr, echoPrompt, mustUse, ioFile, virtualFiles, keepFiles, given, codeRules, expectedReturn, maxOutput, maxSteps, unit, sample } = msg;
    try {
      const pyodide = await initPyodide();
      // Báo hiệu bắt đầu thực thi Python để luồng chính bật bộ đếm watchdog
      self.postMessage({ type: 'exec_started', requestId });
      if (msg.type === 'tips') {
        const tipsFn = pyodide.globals.get('pyhero_tips');
        const proxy = tipsFn(String(code || ''), Number(unit), sample || undefined);
        const result = proxy.toJs({ dict_converter: Object.fromEntries });
        proxy.destroy();
        tipsFn.destroy();
        self.postMessage({ type: 'exec_result', requestId, result });
        return;
      }
      const filesPy = virtualFiles ? pyodide.toPy(virtualFiles) : undefined;
      const givenPy = given ? pyodide.toPy(given) : undefined;
      if (msg.type === 'steps') {
        const stepsFn = pyodide.globals.get('pyhero_steps');
        const proxy = stepsFn(String(code || ''), String(stdin || ''), Number(maxSteps || 400), ioFile || undefined, givenPy, filesPy, Boolean(keepFiles));
        const result = proxy.toJs({ dict_converter: Object.fromEntries });
        for (const used of [proxy, givenPy, filesPy]) used?.destroy();
        stepsFn.destroy();
        self.postMessage({ type: 'exec_result', requestId, result });
        return;
      }
      const run = pyodide.globals.get('pyhero_exec');
      const mustUsePy = pyodide.toPy(mustUse || []);
      const codeRulesPy = pyodide.toPy(codeRules || []);
      const proxy = run(String(code || ''), String(stdin || ''), callExpr || undefined, Boolean(echoPrompt), mustUsePy, ioFile || undefined, filesPy, Boolean(keepFiles), givenPy, codeRulesPy, expectedReturn ?? undefined, Number(maxOutput || 0));
      const result = proxy.toJs({ dict_converter: Object.fromEntries });
      for (const used of [proxy, mustUsePy, givenPy, codeRulesPy, filesPy]) used?.destroy();
      run.destroy();
      self.postMessage({ type: 'exec_result', requestId, result });
    } catch (err) {
      // Lỗi ở tầng này nghĩa là bộ chạy đã hỏng (thường do đệ quy quá sâu), luồng chính sẽ thay Worker mới
      const raw = String(err && err.message ? err.message : err);
      const failed = {
        ok: false,
        stdout: '',
        errorRaw: /call stack|recursion/i.test(raw) ? 'RecursionError: maximum recursion depth exceeded' : raw,
        errorLine: null,
      };
      self.postMessage({
        type: 'exec_result',
        requestId,
        crashed: true,
        result: msg.type === 'exec'
          ? { ...failed, stderr: '', returnRepr: null, missingConstructs: [], brokenRules: [] }
          : { ...failed, steps: [], truncated: false },
      });
    }
  }
};
