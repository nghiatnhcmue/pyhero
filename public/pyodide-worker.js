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

async function fetchRuntimeSource() {
  const res = await fetch('/pyhero-runtime.py');
  if (!res.ok) throw new Error('EngineLoadError: Không thể tải pyhero-runtime.py (' + res.status + ')');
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
    const [pyodide, runtimeSource] = await Promise.all([loadFromAnyCdn(), fetchRuntimeSource()]);
    pyodide.runPython(runtimeSource);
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

  if (msg.type === 'exec' || msg.type === 'trace') {
    const { requestId, code, stdin, callExpr, echoPrompt, mustUse, ioFile, virtualFiles, keepFiles, given, codeRules, expectedReturn, maxOutput, maxSteps } = msg;
    try {
      const pyodide = await initPyodide();
      // Báo hiệu bắt đầu thực thi Python để luồng chính bật bộ đếm watchdog
      self.postMessage({ type: 'exec_started', requestId });
      const filesPy = virtualFiles ? pyodide.toPy(virtualFiles) : undefined;
      if (msg.type === 'trace') {
        const traceFn = pyodide.globals.get('pyhero_trace');
        const proxy = traceFn(String(code || ''), String(stdin || ''), Number(maxSteps || 400), ioFile || undefined, filesPy, Boolean(keepFiles));
        const result = proxy.toJs({ dict_converter: Object.fromEntries });
        proxy.destroy();
        if (filesPy) filesPy.destroy();
        traceFn.destroy();
        self.postMessage({ type: 'exec_result', requestId, result });
        return;
      }
      const run = pyodide.globals.get('pyhero_exec');
      const mustUsePy = pyodide.toPy(mustUse || []);
      const givenPy = given ? pyodide.toPy(given) : undefined;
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
        result: msg.type === 'trace'
          ? { ...failed, steps: [], truncated: false }
          : { ...failed, stderr: '', returnRepr: null, missingConstructs: [], brokenRules: [] },
      });
    }
  }
};
