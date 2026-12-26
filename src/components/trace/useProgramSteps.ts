import { useCallback, useEffect, useState } from 'react';
import type { Program } from '../../lib/engine/programs.ts';
import {
  runPythonSteps,
  subscribePyodideStatus,
  type PyodideRuntimeStatus,
  type PythonSteps,
} from '../../lib/pyodide/pythonRunner.ts';

/** Chạy một chương trình để xem từng bước. Đổi chương trình thì vẫn giữ kết quả cũ cho tới khi có kết quả mới. */
export function useProgramSteps<P extends Program>(program: P) {
  const [result, setResult] = useState<{ program: P; steps: PythonSteps } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<PyodideRuntimeStatus>('idle');
  useEffect(() => subscribePyodideStatus(setStatus), []);
  useEffect(() => {
    let alive = true;
    void runPythonSteps(program.code, program).then((steps) => alive && setResult({ program, steps }));
    return () => {
      alive = false;
    };
  }, [program, attempt]);
  const retry = useCallback(() => {
    setResult(null);
    setAttempt((n) => n + 1);
  }, []);
  return {
    result,
    retry,
    waitingText: status === 'ready' ? 'Đang chạy code...' : 'Đang tải Python về máy, lần đầu mất vài giây...',
  };
}
