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

function initPyodide() {
  if (pyodideReadyPromise) return pyodideReadyPromise;

  pyodideReadyPromise = (async () => {
    self.postMessage({ type: 'status', status: 'loading' });
    const [pyodide, runtimeSource] = await Promise.all([loadFromAnyCdn(), fetchRuntimeSource()]);
    pyodide.runPython(runtimeSource);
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

  if (msg.type === 'exec') {
    const { requestId, code, stdin, callExpr, echoPrompt, mustUse } = msg;
    try {
      const pyodide = await initPyodide();
      // Báo hiệu bắt đầu thực thi Python để luồng chính bật bộ đếm watchdog
      self.postMessage({ type: 'exec_started', requestId });
      const run = pyodide.globals.get('pyhero_exec');
      const mustUsePy = pyodide.toPy(mustUse || []);
      const proxy = run(String(code || ''), String(stdin || ''), callExpr || undefined, Boolean(echoPrompt), mustUsePy);
      const result = proxy.toJs({ dict_converter: Object.fromEntries });
      proxy.destroy();
      mustUsePy.destroy();
      run.destroy();
      self.postMessage({ type: 'exec_result', requestId, result });
    } catch (err) {
      self.postMessage({
        type: 'exec_result',
        requestId,
        result: {
          ok: false,
          stdout: '',
          stderr: '',
          returnRepr: null,
          errorRaw: String(err && err.message ? err.message : err),
          errorLine: null,
          missingConstructs: [],
        },
      });
    }
  }
};
