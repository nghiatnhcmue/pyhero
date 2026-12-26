/** Kế hoạch học và danh sách việc nên làm hôm nay */
import { CURRICULUM_UNITS, getUnitById, isNodeUnlocked, isUnitUnlocked } from '../../data/curriculum/index.ts';
import type { CurriculumUnit, LessonNode } from '../../types/curriculum.ts';
import { isCardDue, type ActivityState, type StudyPlan } from './activity.ts';
import type { LearningProgress } from './learningState.ts';
import { daysBetween, isReviewDue, toDateStr } from './progress.ts';
import { openProjects } from './projectWork.ts';
import { skillViews, weakestSkill } from './stats.ts';

/** Phần tiến độ cho biết đang học tới đâu */
export type Learner = Pick<LearningProgress, 'completedNodes' | 'unlockedUnitJumpIds'>;

/** Unit xa nhất đã vượt cấp tới. Các Unit đứng trước coi như đã biết, không nhắc học lại. */
const jumpedTo = ({ unlockedUnitJumpIds }: Learner): number =>
  Math.max(0, ...unlockedUnitJumpIds.map((id) => CURRICULUM_UNITS.findIndex((unit) => unit.id === id)));

/* ---------- Kế hoạch học ---------- */

/** Các chặng còn phải học để xong tới Unit đích */
export function nodesLeft(untilUnit: number, learner: Learner): LessonNode[] {
  return CURRICULUM_UNITS.slice(jumpedTo(learner), untilUnit).flatMap((unit) =>
    unit.nodes.filter((node) => !learner.completedNodes[node.id]),
  );
}

export interface PlanView {
  left: number;
  /** Số ngày còn lại, kể cả hôm nay. 0 là đã quá ngày đích. */
  daysLeft: number;
  /** Số chặng cần học mỗi ngày, mỗi tuần để kịp */
  perDay: number;
  perWeek: number;
  /** Số chặng đang chậm so với chia đều, 0 là đúng tiến độ */
  behind: number;
  status: 'done' | 'overdue' | 'behind' | 'on_track';
}

/** Cần học nhanh chừng nào để xong đúng ngày */
export function paceFor(left: number, by: string, today: string): Pick<PlanView, 'daysLeft' | 'perDay' | 'perWeek'> {
  const daysLeft = Math.max(0, daysBetween(today, by) + 1);
  const days = Math.max(1, daysLeft);
  return { daysLeft, perDay: Math.ceil(left / days), perWeek: Math.min(left, Math.ceil((left * 7) / days)) };
}

export function planView(plan: StudyPlan, learner: Learner, today: string): PlanView | null {
  if (plan.untilUnit === 0) return null;
  const left = nodesLeft(plan.untilUnit, learner).length;
  const pace = paceFor(left, plan.by, today);
  const wholeDays = Math.max(1, daysBetween(plan.from, plan.by) + 1);
  const passed = Math.min(wholeDays, Math.max(0, daysBetween(plan.from, today)));
  const behind = Math.max(0, Math.floor((plan.total * passed) / wholeDays) - (plan.total - left));
  const status = left === 0 ? 'done' : pace.daysLeft === 0 ? 'overdue' : behind > 0 ? 'behind' : 'on_track';
  return { left, ...pace, behind, status };
}

/** Lưu lựa chọn mới. Đổi đích hoặc đổi ngày thì tính tiến độ lại từ hôm nay. */
export function savePlan(
  activity: ActivityState,
  choice: Pick<StudyPlan, 'goalXp' | 'untilUnit' | 'by'>,
  learner: Learner,
  now: { today: string; iso: string },
): ActivityState {
  const old = activity.plan;
  const sameTarget = old.untilUnit === choice.untilUnit && old.by === choice.by;
  const start = sameTarget
    ? { from: old.from, total: old.total }
    : choice.untilUnit > 0
      ? { from: now.today, total: nodesLeft(choice.untilUnit, learner).length }
      : { from: '', total: 0 };
  return { ...activity, plan: { ...choice, by: choice.untilUnit > 0 ? choice.by : '', ...start, at: now.iso } };
}

/* ---------- Hôm nay học gì ---------- */

export interface TodayTask {
  id: 'answer' | 'review' | 'lesson' | 'cards' | 'daily' | 'project' | 'weak';
  title: string;
  note: string;
  to: string;
  done: boolean;
}

const ALL_NODES = CURRICULUM_UNITS.flatMap((unit, unitIndex) => unit.nodes.map((node, nodeIndex) => ({ unit, unitIndex, node, nodeIndex })));

/** Chỗ đang học: chặng vừa học gần nhất, hoặc đầu Unit vừa vượt cấp tới mà chưa học chặng nào từ đó trở đi */
function currentPlace(learner: Learner): number {
  const { completedNodes } = learner;
  const jumpedUnit = jumpedTo(learner);
  const jump = jumpedUnit > 0 ? ALL_NODES.findIndex(({ unitIndex }) => unitIndex === jumpedUnit) : 0;
  if (jump > 0 && !ALL_NODES.slice(jump).some(({ node }) => completedNodes[node.id])) return jump;
  let latest = 0;
  let latestAt = '';
  ALL_NODES.forEach(({ node }, i) => {
    const at = completedNodes[node.id]?.completedAt;
    if (at && at >= latestAt) [latest, latestAt] = [i, at];
  });
  return latest;
}

/** Chặng nên học tiếp: chặng đang mở, chưa xong, gần nhất sau chỗ đang học. Hết thì quay về các chặng đã bỏ qua. */
export function nextNode(learner: Learner, unlockedUnitIds: string[]): { unit: CurriculumUnit; node: LessonNode } | null {
  const { completedNodes } = learner;
  const isOpen = ({ unit, unitIndex, node, nodeIndex }: (typeof ALL_NODES)[number]) =>
    !completedNodes[node.id] &&
    isUnitUnlocked(unitIndex, completedNodes, unlockedUnitIds) &&
    isNodeUnlocked(unit, nodeIndex, true, completedNodes);
  return ALL_NODES.slice(currentPlace(learner)).find(isOpen) ?? ALL_NODES.find(isOpen) ?? null;
}

export interface TodayInput extends LearningProgress {
  /** Các Unit được mở sẵn: thầy cô mở, hoặc đã thi vượt */
  unlockedUnitIds: string[];
  /** Số câu của bộ Thử thách mỗi ngày */
  dailySize: number;
  /** Số câu trả lời của thầy cô chưa đọc */
  newAnswers?: number;
}

/** Những việc nên làm hôm nay: đọc câu trả lời đang chờ, rồi tới việc giúp nhớ lâu nhất */
export function todayTasks(input: TodayInput, today: string): TodayTask[] {
  const { activity, mistakes } = input;
  const tasks: TodayTask[] = [];

  if (input.newAnswers) {
    tasks.push({
      id: 'answer',
      title: 'Thầy cô đã trả lời bạn',
      note: `${input.newAnswers} câu trả lời chưa đọc`,
      to: '/classroom#questions',
      done: false,
    });
  }

  const records = Object.values(mistakes);
  const due = records.filter((m) => isReviewDue(m, today)).length;
  const reviewedToday = records.filter((m) => m.lastCorrectDate === today).length;
  if (due > 0 || reviewedToday > 0) {
    tasks.push({
      id: 'review',
      title: 'Ôn câu từng làm sai',
      note: due > 0 ? `${due} câu đến hạn ôn` : `Đã nhớ lại ${reviewedToday} câu`,
      to: due > 0 ? '/practice/mistakes/drill' : '/practice/mistakes',
      done: due === 0,
    });
  }

  const next = nextNode(input, input.unlockedUnitIds);
  if (next) {
    const plan = planView(activity.plan, input, today);
    const learned = input.lastActiveDate === today ? input.todayNodesDone : 0;
    // Mỗi chặng xong thì phần còn lại giảm đi, nên phải cộng lại số đã học hôm nay mới ra mức của cả ngày
    const goal = plan && plan.status !== 'done' ? Math.max(1, paceFor(plan.left + learned, activity.plan.by, today).perDay) : 1;
    tasks.push({
      id: 'lesson',
      title: next.node.title,
      note: `Chặng tiếp theo, Unit ${next.unit.number}${learned > 0 || goal > 1 ? ` • hôm nay ${learned}/${goal} chặng` : ''}`,
      to: `/lesson/${next.node.id}`,
      done: learned >= goal,
    });
  }

  const cards = Object.values(activity.cards);
  const dueCards = cards.filter((card) => isCardDue(card, today)).length;
  if (dueCards > 0) {
    tasks.push({
      id: 'cards',
      title: 'Lật thẻ ghi nhớ',
      note: `${dueCards} thẻ tới hạn ôn`,
      to: '/practice/cards',
      done: false,
    });
  } else if (cards.some((card) => card.seen === today)) {
    tasks.push({ id: 'cards', title: 'Lật thẻ ghi nhớ', note: 'Hết thẻ tới hạn', to: '/practice/cards', done: true });
  }

  const score: number | undefined = activity.daily[today];
  tasks.push({
    id: 'daily',
    title: 'Thử thách mỗi ngày',
    note: score === undefined ? `${input.dailySize} câu mới` : `Đúng ngay ${score}/${input.dailySize} câu`,
    to: '/practice/daily',
    done: score !== undefined,
  });

  // Chỉ nhắc dự án đã tự chọn và đang làm dở
  const [project] = openProjects(activity.projects);
  if (project) {
    tasks.push({
      id: 'project',
      title: `Dự án: ${project.title}`,
      note: `Đang ở bước ${project.work.step + 1}/${project.steps}`,
      to: `/practice/project?id=${project.id}`,
      done: toDateStr(new Date(project.work.at)) === today,
    });
  }

  const weak = weakestSkill(skillViews(activity, CURRICULUM_UNITS.map((unit) => unit.id)));
  const weakUnit = weak && getUnitById(weak.key);
  if (weak && weakUnit) {
    tasks.push({
      id: 'weak',
      title: `Luyện thêm Unit ${weakUnit.number}`,
      note: `${weakUnit.title}, gần đây đúng ${weak.pct}%`,
      to: `/practice/custom?unit=${weakUnit.id}`,
      done: false,
    });
  }
  return tasks;
}
