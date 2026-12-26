import React, { useState } from 'react';
import { Check, Eye } from 'lucide-react';
import { gradeExercise, type LessonAnswer } from '../../lib/engine/grader.ts';
import { programsToWatch } from '../../lib/engine/programs.ts';
import type { Exercise } from '../../types/curriculum.ts';
import { STEP_LINK, StepButton } from '../trace/StepButton.tsx';
import { MacCodeWindow } from '../ui/MacCodeWindow.tsx';
import { CodeOptionText } from './ExerciseViews.tsx';

const NO_ANSWER: LessonAnswer = { type: 'token_build', tokens: [] };

function optionsOf(ex: Exercise): Array<{ text: string; right: boolean }> {
  switch (ex.type) {
    case 'predict_output':
    case 'multiple_choice':
      return ex.options.map((text, i) => ({ text, right: i === ex.correctIndex }));
    case 'fill_blank_choice':
      return ex.options.map((text) => ({ text, right: ex.correctAnswer.includes(text) }));
    case 'fix_bug':
      return ex.fixOptions.map((text, i) => ({ text, right: i === ex.correctFixIndex }));
    default:
      return [];
  }
}

function codeOf(ex: Exercise): string | undefined {
  if (ex.type === 'fill_blank_choice') return ex.codeTemplate;
  if (ex.type === 'fix_bug') return ex.buggyLines.join('\n');
  return ex.type === 'predict_output' || ex.type === 'multiple_choice' ? ex.code : undefined;
}

/** Xem lại một câu hỏi nhanh: tự nhớ trước, bấm mới hiện đáp án và giải thích */
export const QuestionReview: React.FC<{ exercise: Exercise; children?: React.ReactNode }> = ({ exercise, children }) => {
  const [revealed, setRevealed] = useState(false);
  const code = codeOf(exercise);
  const options = optionsOf(exercise);
  const programs = programsToWatch(exercise, NO_ANSWER, true);
  return (
    <div className="space-y-3 text-sm font-semibold">
      {code && (
        <MacCodeWindow
          code={code}
          blankValues={revealed && exercise.type === 'fill_blank_choice' ? exercise.correctAnswer : []}
          highlightedLine={exercise.type === 'fix_bug' ? exercise.buggyLineNumber : undefined}
        />
      )}
      {options.length > 0 && (
        <ul className="grid gap-2 sm:grid-cols-2">
          {options.map(({ text, right }, i) => (
            <li
              key={i}
              className={`flex items-start gap-2 rounded-xl border-2 px-3 py-2 ${
                revealed && right
                  ? 'border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-100'
                  : 'border-slate-200 dark:border-slate-700'
              }`}
            >
              {exercise.type === 'multiple_choice' ? (
                <span className="min-w-0 break-words leading-6">{text}</span>
              ) : (
                <span className="min-w-0 font-mono text-[0.8125rem]">
                  <CodeOptionText text={text} />
                </span>
              )}
              {revealed && right && <Check className="ml-auto mt-1 h-4 w-4 shrink-0" aria-label="Đáp án đúng" />}
            </li>
          ))}
        </ul>
      )}
      {revealed ? (
        <>
          {options.length === 0 && <MacCodeWindow code={gradeExercise(exercise, NO_ANSWER).correctDisplay} />}
          <p className="text-slate-700 dark:text-slate-200">{exercise.explanationVi}</p>
        </>
      ) : null}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
        {children}
        {!revealed && (
          <button type="button" onClick={() => setRevealed(true)} className={STEP_LINK}>
            <Eye className="h-4 w-4" /> Xem đáp án
          </button>
        )}
        {revealed && programs.length > 0 && <StepButton programs={() => programs} />}
      </div>
    </div>
  );
};
