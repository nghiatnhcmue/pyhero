import React from 'react';
import { PROJECT_LIST, type ProjectInfo } from '../../data/projects/list.ts';
import type { ProjectMap, ProjectWork } from '../../lib/engine/projectWork.ts';
import { projectFile } from '../../lib/practice/projects.ts';
import { PANEL } from '../games/GameFrame.tsx';
import { MacCodeWindow } from '../ui/MacCodeWindow.tsx';

function progressText({ steps }: ProjectInfo, { step, best }: ProjectWork): string {
  if (step >= steps) return 'Đã xong';
  return best >= steps ? `Đã xong, đang làm lại bước ${step + 1}/${steps}` : `Đang ở bước ${step + 1}/${steps}`;
}

/** Các dự án nhỏ học sinh đã bắt tay vào làm, thầy cô mở ra đọc được code */
export const StudentProjects: React.FC<{ projects: ProjectMap }> = ({ projects }) => {
  const started = PROJECT_LIST.filter((p) => projects[p.id]);
  if (started.length === 0) return null;
  return (
    <section className={`p-4 sm:p-5 space-y-3 ${PANEL}`}>
      <h3 className="text-base font-black">Dự án nhỏ</h3>
      <ul className="space-y-2.5">
        {started.map((p) => {
          const work = projects[p.id];
          return (
            <li key={p.id}>
              <details className="rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0E1726] px-3.5 py-3">
                <summary className="cursor-pointer text-sm font-black">
                  {p.title}
                  <span className="font-semibold text-slate-600 dark:text-slate-300"> • {progressText(p, work)}</span>
                </summary>
                {work.code.trim() ? (
                  <MacCodeWindow filename={projectFile(p.title)} code={work.code} className="mt-3" />
                ) : (
                  <p className="mt-2 text-sm font-semibold">Chưa viết dòng nào.</p>
                )}
              </details>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
