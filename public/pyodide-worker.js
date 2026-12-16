/* eslint-disable no-undef */
let pyodideReadyPromise = null;

const PYODIDE_URLS = [
  'https://cdn.jsdelivr.net/pyodide/v0.27.4/full/pyodide.js',
  'https://unpkg.com/pyodide@0.27.4/pyodide.js',
];

async function initPyodide() {
  if (pyodideReadyPromise) return pyodideReadyPromise;

  pyodideReadyPromise = (async () => {
    self.postMessage({ type: 'status', status: 'loading' });
    let loaded = false;
    let lastErr = null;
    for (const url of PYODIDE_URLS) {
      try {
        importScripts(url);
        loaded = true;
        break;
      } catch (err) {
        lastErr = err;
      }
    }
    if (!loaded || typeof loadPyodide !== 'function') {
      throw new Error('Không thể tải bộ biên dịch Python (Pyodide): ' + (lastErr ? String(lastErr) : ''));
    }
    const indexURL = PYODIDE_URLS[0].replace(/pyodide\.js$/, '');
    const pyodide = await loadPyodide({ indexURL });
    await pyodide.runPythonAsync(`
import sys, io, builtins, contextlib, traceback

def _pyhero_exec(user_code, stdin_text, call_expr=None):
    lines = (stdin_text or '').splitlines()
    idx = 0
    def fake_input(prompt=''):
        nonlocal idx
        if idx < len(lines):
            val = lines[idx]
            idx += 1
            return val
        raise EOFError('EOF when reading a line')

    out_buf = io.StringIO()
    err_buf = io.StringIO()
    ns = {'__name__': '__main__'}
    old_input = builtins.input
    builtins.input = fake_input
    ret_repr = None
    has_error = False
    error_text = ''
    try:
        with contextlib.redirect_stdout(out_buf), contextlib.redirect_stderr(err_buf):
            exec(compile(user_code, '<pyhero.py>', 'exec'), ns)
            if call_expr:
                val = eval(call_expr, ns)
                ret_repr = repr(val)
    except Exception:
        has_error = True
        error_text = traceback.format_exc()
    finally:
        builtins.input = old_input

    return {
        'ok': not has_error,
        'stdout': out_buf.getvalue(),
        'stderr': err_buf.getvalue(),
        'returnRepr': ret_repr,
        'errorRaw': error_text,
    }
`);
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
    try {
      await initPyodide();
    } catch (err) {
      self.postMessage({ type: 'status', status: 'error', error: String(err) });
    }
    return;
  }

  if (msg.type === 'exec') {
    const { requestId, code, stdin, callExpr } = msg;
    try {
      const pyodide = await initPyodide();
      // Báo hiệu bắt đầu thực thi Python để luồng chính bật bộ đếm watchdog 3.5 giây
      self.postMessage({ type: 'exec_started', requestId });
      pyodide.globals.set('_ph_code', String(code || ''));
      pyodide.globals.set('_ph_stdin', String(stdin || ''));
      pyodide.globals.set('_ph_call', callExpr ? String(callExpr) : null);
      const proxy = pyodide.runPython('_pyhero_exec(_ph_code, _ph_stdin, _ph_call)');
      const result = proxy.toJs({ dict_converter: Object.fromEntries });
      proxy.destroy();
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
        },
      });
    }
  }
};
