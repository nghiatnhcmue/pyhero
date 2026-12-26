import React, { useState } from 'react';
import { submittedCode } from '../../lib/bank/submittedCode.ts';
import { PUZZLE_AFTER } from '../../lib/practice/puzzle.ts';
import { useDraft } from '../../lib/useDraft.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import type { CodeBossExercise } from '../../types/curriculum.ts';
import { CodeBossView, type CodeSubmission } from './CodeBossView.tsx';

interface CodeExerciseProps {
  exercise: CodeBossExercise;
  variant: 'boss' | 'task';
  /** Code mở sẵn khi không có bản viết dở */
  initialCode?: string;
  solved: boolean;
  allowSolution: boolean;
  allowPuzzle: boolean;
  onPassed: (submission: CodeSubmission) => void;
  onFailed: (submission: CodeSubmission) => void;
}

/** Bài viết code trong chặng học, Kho và bài giao: giữ code đang viết dở, lấy lại được code đã nộp */
export const CodeExercise: React.FC<CodeExerciseProps> = ({
  exercise,
  initialCode,
  solved,
  allowPuzzle,
  onPassed,
  ...rest
}) => {
  const { state } = useAppStore();
  const { initial: draft, keep } = useDraft(exercise.id);
  const token = state.studentSession?.token;
  const result = state.itemResults[exercise.id];
  const [earlierFails] = useState(result && !result.passed ? result.attempts : 0);

  return (
    <CodeBossView
      {...rest}
      exercise={exercise}
      filename={`${exercise.ioFile ?? 'bai_lam'}.py`}
      initialCode={draft ?? initialCode}
      isDraft={draft !== undefined}
      solved={solved}
      puzzleAfter={allowPuzzle ? PUZZLE_AFTER[rest.variant] : undefined}
      earlierFails={earlierFails}
      loadSubmitted={result && (result.code || token) ? () => submittedCode(exercise.id, result, token) : undefined}
      submittedCode={result?.code}
      onPassed={(submission) => {
        keep(null);
        onPassed(submission);
      }}
      onCodeChange={(code) => {
        if (!solved) keep(code === exercise.starterCode ? null : code);
      }}
    />
  );
};
