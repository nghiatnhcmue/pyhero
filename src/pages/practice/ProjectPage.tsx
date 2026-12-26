import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, Code2, Download, Link2, RotateCcw } from 'lucide-react';
import { PROJECTS, type Project } from '../../data/projects/index.ts';
import { PROJECT_STEP_XP, saveProject } from '../../lib/engine/activity.ts';
import { PROJECT_CODE_LIMIT, type ProjectWork } from '../../lib/engine/projectWork.ts';
import { copyText } from '../../lib/clipboard.ts';
import { downloadFile } from '../../lib/download.ts';
import { playgroundLink } from '../../lib/playground/shareLink.ts';
import { practiceInfo } from '../../lib/practice/catalog.ts';
import { projectFile, stepExercise } from '../../lib/practice/projects.ts';
import { PUZZLE_AFTER } from '../../lib/practice/puzzle.ts';
import { playVictorySound } from '../../lib/sound.ts';
import { useSaveOnLeave } from '../../lib/useSaveOnLeave.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { GameFrame, MeterBar, PANEL, StatChip } from '../../components/games/GameFrame.tsx';
import { RunnableCode } from '../../components/handbook/RunnableCode.tsx';
import { Check3DIcon } from '../../components/icons/PyHeroIcons.tsx';
import { CodeBossView } from '../../components/lesson/CodeBossView.tsx';
import { BibiMascot } from '../../components/ui/BibiMascot.tsx';
import { ConfirmDialog } from '../../components/ui/Dialog.tsx';
import { DuoButton } from '../../components/ui/DuoButton.tsx';
import { MacCodeWindow } from '../../components/ui/MacCodeWindow.tsx';
import { Toast, type ToastMessage } from '../../components/ui/Toast.tsx';

const INFO = practiceInfo('project');
const HOME = '/practice/project';
/** Đang viết dở thì cứ chừng này lại cất một lần */
const AUTOSAVE_MS = 15_000;
const PREVIEW_LINES = 6;

const lastTest = (project: Project) => project.steps[project.steps.length - 1].tests[0];

/** Vài dòng cuối màn hình của chương trình đã hoàn chỉnh. Còn chỗ thì hiện cả phần gõ vào. */
function previewOf(project: Project): { typed: string[]; printed: string[] } {
  const test = lastTest(project);
  const typed = test.in?.split('\n') ?? [];
  const printed = test.out?.split('\n') ?? [];
  return typed.length + printed.length <= PREVIEW_LINES
    ? { typed, printed }
    : { typed: [], printed: printed.slice(-PREVIEW_LINES) };
}

const ProjectCard: React.FC<{ project: Project; work?: ProjectWork }> = ({ project, work }) => {
  const navigate = useNavigate();
  const total = project.steps.length;
  const step = Math.min(work?.step ?? 0, total);
  const { typed, printed } = previewOf(project);
  return (
    <button
      type="button"
      onClick={() => navigate(`${HOME}?id=${project.id}`)}
      className={`flex flex-col overflow-hidden text-left cursor-pointer transition-transform hover:-translate-y-0.5 active:translate-y-0.5 ${PANEL}`}
    >
      <span
        aria-hidden="true"
        className="block max-h-36 w-full shrink-0 overflow-hidden whitespace-pre sm:h-36 bg-[#0F172A] px-4 py-3 font-mono text-xs leading-5 text-emerald-300"
      >
        {typed.length > 0 && <span className="text-slate-300">{`${typed.join('\n')}\n`}</span>}
        {printed.join('\n')}
      </span>
      <span className="flex w-full flex-1 flex-col gap-1.5 p-4">
        <span className="font-black">{project.title}</span>
        <span className="text-xs font-semibold leading-relaxed text-slate-600 dark:text-slate-300">{project.about}</span>
        <span className="mt-auto flex items-center justify-between gap-2 pt-1.5 text-xs font-bold text-slate-600 dark:text-slate-300">
          <span>
            Unit {project.unit} • {total} bước
          </span>
          {(work?.best ?? 0) >= total ? (
            <span className="inline-flex items-center gap-1 font-black text-emerald-700 dark:text-emerald-300">
              <Check className="h-4 w-4 stroke-[3]" /> Đã xong
            </span>
          ) : (
            step > 0 && <span className="font-black text-sky-700 dark:text-sky-300">Đang ở bước {step + 1}</span>
          )}
        </span>
        {step > 0 && step < total && (
          <MeterBar value={step / total} label={`Đã xong ${step} trên ${total} bước`} color="bg-sky-500" className="h-3" />
        )}
      </span>
    </button>
  );
};

const ProjectGallery: React.FC = () => {
  const { state } = useAppStore();
  return (
    <div className="space-y-5">
      <p className="max-w-3xl text-sm font-semibold leading-relaxed text-slate-700 dark:text-slate-200">
        Mỗi dự án là một chương trình trọn vẹn, bạn viết dần qua từng bước. Làm đạt một bước được {PROJECT_STEP_XP} XP. Bài
        viết dở được lưu lại, và thầy cô của lớp cũng xem được.
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PROJECTS.map((p) => (
          <ProjectCard key={p.id} project={p} work={state.activity.projects[p.id]} />
        ))}
      </div>
    </div>
  );
};

const Stepper: React.FC<{ project: Project; step: number; passed: number }> = ({ project, step, passed }) => (
  <ol className="flex gap-1.5 sm:gap-2.5" aria-label="Các bước của dự án">
    {project.steps.map((s, i) => (
      <li key={s.title} className="min-w-0 flex-1 space-y-1.5" aria-current={i === step ? 'step' : undefined}>
        <span
          className={`block h-2.5 rounded-full ${
            i < passed ? 'bg-emerald-500' : i === step ? 'bg-sky-500' : 'bg-slate-200 dark:bg-slate-800'
          }`}
        />
        <span
          className={`hidden sm:block text-xs leading-snug ${
            i === step ? 'font-black' : 'font-semibold text-slate-600 dark:text-slate-400'
          }`}
        >
          {i + 1}. {s.title}
          {i < passed && <span className="sr-only"> (đã xong)</span>}
        </span>
      </li>
    ))}
  </ol>
);

const FinishedProject: React.FC<{ project: Project; code: string; onRestart: () => void }> = ({ project, code, onRestart }) => {
  const navigate = useNavigate();
  const [notice, setNotice] = useState<ToastMessage | null>(null);
  const [asking, setAsking] = useState(false);
  const stdin = lastTest(project).in ?? '';
  const link = playgroundLink(code, stdin);
  const next = PROJECTS[PROJECTS.indexOf(project) + 1];

  const copyLink = async () => {
    const copied = await copyText(`${window.location.origin}${link}`);
    setNotice(
      copied
        ? { ok: true, text: 'Đã chép đường dẫn. Ai mở ra cũng chạy được chương trình của bạn.' }
        : { ok: false, text: 'Trình duyệt chưa cho chép. Bạn mở trong Viết code rồi bấm chia sẻ ở đó nhé.' },
    );
  };

  return (
    <div className="space-y-5">
      <BibiMascot
        mood="cheering"
        size={92}
        bubbleText={`Bạn đã tự viết xong ${project.title}! Đổi dữ liệu gõ vào rồi chạy thử, hoặc gửi cho bạn bè dùng thử nhé.`}
      />
      <section className={`p-4 sm:p-5 space-y-4 ${PANEL}`}>
        <h2 className="text-lg font-black">Chương trình của bạn</h2>
        <RunnableCode title={project.title} code={code} filename={projectFile(project.title)} stdin={stdin} />
        <div className="flex flex-wrap gap-2.5 border-t-2 border-slate-100 dark:border-slate-800 pt-4">
          <DuoButton size="sm" variant="green" onClick={() => navigate(link)}>
            <Code2 className="h-4 w-4" /> Làm tiếp trong Viết code
          </DuoButton>
          <DuoButton
            size="sm"
            variant="outline"
            onClick={() => downloadFile(projectFile(project.title), `${code.trimEnd()}\n`, 'text/x-python')}
          >
            <Download className="h-4 w-4" /> Tải tệp .py
          </DuoButton>
          <DuoButton size="sm" variant="outline" onClick={copyLink}>
            <Link2 className="h-4 w-4" /> Chép đường dẫn
          </DuoButton>
        </div>
      </section>
      <section className={`p-4 sm:p-5 space-y-2.5 ${PANEL}`}>
        <h2 className="text-lg font-black">Làm cho hay hơn</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm font-semibold leading-relaxed text-slate-700 dark:text-slate-200">
          {project.ideas.map((idea) => (
            <li key={idea}>{idea}</li>
          ))}
        </ul>
      </section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <DuoButton size="sm" variant="outline" onClick={() => setAsking(true)}>
          <RotateCcw className="h-4 w-4" /> Làm lại từ đầu
        </DuoButton>
        <DuoButton variant="blue" onClick={() => navigate(next ? `${HOME}?id=${next.id}` : HOME)}>
          {next ? `Dự án tiếp: ${next.title}` : 'Về danh sách dự án'} <ArrowRight className="h-4 w-4" />
        </DuoButton>
      </div>
      {asking && (
        <ConfirmDialog title="Làm lại từ đầu?" confirmLabel="Làm lại" onConfirm={onRestart} onClose={() => setAsking(false)}>
          Bài đã lưu sẽ bị xóa để bạn viết lại từ bước 1. Muốn giữ thì tải tệp .py về trước nhé.
        </ConfirmDialog>
      )}
      <Toast message={notice} onClose={() => setNotice(null)} />
    </div>
  );
};

const ProjectWorkshop: React.FC<{ project: Project }> = ({ project }) => {
  const { state, changeActivity } = useAppStore();
  const saved: ProjectWork | undefined = state.activity.projects[project.id];
  const total = project.steps.length;
  const [step, setStep] = useState(() => Math.min(saved?.step ?? 0, total));
  const [round, setRound] = useState(0);
  /** XP vừa nhận ở bước này, null khi bước này chưa đạt */
  const [reward, setReward] = useState<number | null>(null);
  const [tooLong, setTooLong] = useState(false);
  /** Bài đang viết: đổi ở mỗi lần gõ phím nên không để trong state */
  const draft = useRef({ step, code: saved?.code ?? '', dirty: false });

  const save = useCallback((): number => {
    const { step: passed, code } = draft.current;
    draft.current.dirty = false;
    const work = { step: passed, code, at: new Date().toISOString() };
    return changeActivity((activity, today) => saveProject(activity, project.id, work, today));
  }, [changeActivity, project.id]);

  const saveIfDirty = useCallback(() => {
    if (draft.current.dirty) save();
  }, [save]);
  useSaveOnLeave(saveIfDirty);
  useEffect(() => {
    const timer = window.setInterval(saveIfDirty, AUTOSAVE_MS);
    return () => window.clearInterval(timer);
  }, [saveIfDirty]);

  const goTo = (next: number) => {
    setStep(next);
    setReward(null);
    window.scrollTo(0, 0);
  };

  if (step >= total) {
    return (
      <FinishedProject
        project={project}
        code={draft.current.code}
        onRestart={() => {
          draft.current = { step: 0, code: '', dirty: false };
          save();
          setRound(round + 1);
          goTo(0);
        }}
      />
    );
  }

  const exercise = stepExercise(project, step);
  const isLast = step === total - 1;

  return (
    <div className={`space-y-5 ${reward === null ? '' : 'pb-44 sm:pb-32'}`}>
      <Stepper project={project} step={step} passed={reward === null ? step : step + 1} />
      {step === 0 && (
        <p className="text-sm font-semibold leading-relaxed text-slate-700 dark:text-slate-200">{project.about}</p>
      )}
      {step > 0 && (
        <details className={`px-4 py-3.5 ${PANEL}`}>
          <summary className="cursor-pointer text-sm font-black">Xem lại các bước trước</summary>
          <ol className="mt-3 space-y-3">
            {project.steps.slice(0, step).map((s, i) => (
              <li key={s.title} className="text-sm font-semibold leading-relaxed text-slate-700 dark:text-slate-200">
                <span className="block font-black text-slate-900 dark:text-white">
                  Bước {i + 1}: {s.title}
                </span>
                {s.task}
              </li>
            ))}
          </ol>
        </details>
      )}
      <CodeBossView
        key={`${round}-${step}`}
        exercise={exercise}
        variant="task"
        filename={projectFile(project.title)}
        initialCode={draft.current.code || undefined}
        solved={reward !== null}
        allowSolution
        puzzleAfter={PUZZLE_AFTER.task}
        unit={project.unit}
        resetLabel={step === 0 ? 'Xóa hết' : 'Lấy code mẫu bước trước'}
        askTopic={`${project.title}, ${exercise.title}`}
        onCodeChange={(code) => {
          draft.current = { ...draft.current, code, dirty: true };
          setTooLong(code.length > PROJECT_CODE_LIMIT);
        }}
        onPassed={({ code }) => {
          draft.current = { step: step + 1, code, dirty: false };
          playVictorySound(state.soundEnabled);
          setReward(save());
        }}
      />
      {tooLong && (
        <p role="status" className="text-sm font-bold text-amber-800 dark:text-amber-200">
          Code dài quá {PROJECT_CODE_LIMIT} ký tự nên chỉ lưu được phần đầu. Bạn chép ra một tệp trên máy để khỏi mất nhé.
        </p>
      )}
      {reward !== null && (
        <>
          <details className={`px-4 py-3.5 ${PANEL}`}>
            <summary className="cursor-pointer text-sm font-black">So sánh với code mẫu của bước này</summary>
            <p className="mt-3 text-sm font-semibold leading-relaxed text-slate-700 dark:text-slate-200">{exercise.explanationVi}</p>
            <MacCodeWindow filename="code_mau.py" code={exercise.solutionCode} className="mt-3" />
          </details>
          <div className="fixed bottom-0 inset-x-0 z-30 border-t-2 border-emerald-300 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/95 safe-bottom">
            <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-4 py-4">
              <div role="status" className="flex items-center gap-3.5">
                <Check3DIcon size={44} className="shrink-0" />
                <div>
                  <div className="font-black text-emerald-800 dark:text-emerald-200">
                    Xong bước {step + 1}/{total}
                    {reward > 0 && ` • +${reward} XP`}
                  </div>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                    {isLast ? 'Chương trình đã hoàn chỉnh.' : `Bước ${step + 2}: ${project.steps[step + 1].title}`}
                  </p>
                </div>
              </div>
              <DuoButton size="lg" onClick={() => goTo(step + 1)} className="w-full sm:w-auto">
                {isLast ? 'XEM THÀNH PHẨM' : 'LÀM TIẾP'}
              </DuoButton>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export const ProjectPage: React.FC = () => {
  const [params] = useSearchParams();
  const { state } = useAppStore();
  const project = PROJECTS.find((p) => p.id === params.get('id'));

  if (!project) {
    return (
      <GameFrame title={INFO.title} backTo="/practice" width="wide">
        <ProjectGallery />
      </GameFrame>
    );
  }
  const total = project.steps.length;
  const passed = Math.min(state.activity.projects[project.id]?.step ?? 0, total);
  return (
    <GameFrame title={project.title} backTo={HOME} stats={<StatChip label="Số bước đã xong">{passed}/{total} bước</StatChip>}>
      <ProjectWorkshop key={project.id} project={project} />
    </GameFrame>
  );
};
