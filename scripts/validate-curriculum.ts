import { spawnSync } from 'node:child_process';
import { CURRICULUM_UNITS } from '../src/data/curriculum/index.ts';
import type {
  CodeBossExercise,
  FillBlankChoiceExercise,
  ParsonsOrderExercise,
  PredictOutputExercise,
} from '../src/types/curriculum.ts';

interface CheckTask {
  label: string;
  code: string;
  stdin?: string;
  callExpr?: string;
  expectedStdout?: string;
  expectedReturnRepr?: string;
}

function assertUniqueIds() {
  const unitIds = new Set<string>();
  const nodeIds = new Set<string>();
  const exIds = new Set<string>();
  const hbIds = new Set<string>();

  if (CURRICULUM_UNITS.length !== 8) {
    throw new Error(`Expected 8 units, got ${CURRICULUM_UNITS.length}`);
  }

  for (const u of CURRICULUM_UNITS) {
    if (unitIds.has(u.id)) throw new Error(`Duplicate unit id: ${u.id}`);
    unitIds.add(u.id);
    if (u.handbook.length !== 4) throw new Error(`Unit ${u.id} must have 4 handbook cards`);
    for (const h of u.handbook) {
      if (hbIds.has(h.id)) throw new Error(`Duplicate handbook id: ${h.id}`);
      hbIds.add(h.id);
    }
    if (u.nodes.length !== 5) throw new Error(`Unit ${u.id} must have 5 nodes`);
    for (const n of u.nodes) {
      if (nodeIds.has(n.id)) throw new Error(`Duplicate node id: ${n.id}`);
      nodeIds.add(n.id);
      if (n.exercises.length === 0) throw new Error(`Node ${n.id} has 0 exercises`);
      for (const e of n.exercises) {
        if (exIds.has(e.id)) throw new Error(`Duplicate exercise id: ${e.id}`);
        exIds.add(e.id);

        if (e.type === 'fill_blank_choice') {
          const fb = e as FillBlankChoiceExercise;
          if (fb.correctAnswer.length !== fb.blanksCount) {
            throw new Error(`${fb.id}: correctAnswer length != blanksCount`);
          }
          for (const ans of fb.correctAnswer) {
            if (!fb.options.includes(ans)) {
              throw new Error(`${fb.id}: answer "${ans}" not in options`);
            }
          }
        }
        if (e.type === 'parsons_order') {
          const po = e as ParsonsOrderExercise;
          const poolIds = new Set(po.linesPool.map((l) => l.id));
          if (po.solution.length !== po.linesPool.length) {
            throw new Error(`${po.id}: solution length != linesPool length`);
          }
          for (const s of po.solution) {
            if (!poolIds.has(s.id)) throw new Error(`${po.id}: unknown line id ${s.id}`);
          }
        }
      }
    }
  }
  return { units: unitIds.size, handbook: hbIds.size, nodes: nodeIds.size, exercises: exIds.size };
}

function collectPythonTasks(): CheckTask[] {
  const tasks: CheckTask[] = [];
  for (const u of CURRICULUM_UNITS) {
    for (const hb of u.handbook) {
      tasks.push({
        label: `Handbook ${hb.id}`,
        code: hb.code,
        expectedStdout: hb.expectedOutput,
      });
    }
    for (const node of u.nodes) {
      for (const ex of node.exercises) {
        if (ex.type === 'predict_output') {
          const po = ex as PredictOutputExercise;
          tasks.push({
            label: `PredictOutput ${po.id}`,
            code: po.code,
            expectedStdout: po.options[po.correctIndex],
          });
        } else if (ex.type === 'parsons_order' && ex.verifyExpectedStdout !== undefined) {
          const po = ex as ParsonsOrderExercise;
          const textMap = new Map(po.linesPool.map((l) => [l.id, l.text]));
          const code = po.solution
            .map((s) => `${'    '.repeat(po.enableIndent ? s.indent : 0)}${textMap.get(s.id) ?? ''}`)
            .join('\n');
          tasks.push({
            label: `Parsons ${po.id}`,
            code,
            expectedStdout: po.verifyExpectedStdout,
          });
        } else if (ex.type === 'code_boss') {
          const boss = ex as CodeBossExercise;
          for (const tc of boss.testCases) {
            tasks.push({
              label: `Boss ${boss.id} (${tc.id})`,
              code: boss.solutionCode,
              stdin: tc.stdin,
              callExpr: tc.callExpr,
              expectedStdout: tc.expectedStdout,
              expectedReturnRepr: tc.expectedReturnRepr,
            });
          }
        }
      }
    }
  }
  return tasks;
}

const stats = assertUniqueIds();
const tasks = collectPythonTasks();

const pyRunnerScript = `
import sys, json, io, builtins, contextlib

def main():
    sys.stdout.reconfigure(encoding='utf-8')
    tasks = json.loads(sys.stdin.read())
    failures = []

    for t in tasks:
        stdin_lines = (t.get('stdin') or '').splitlines()
        idx = 0
        def fake_input(prompt=''):
            nonlocal idx
            if idx < len(stdin_lines):
                v = stdin_lines[idx]
                idx += 1
                return v
            raise EOFError('No more stdin lines')

        buf = io.StringIO()
        ns = {'__name__': '__main__'}
        old_input = builtins.input
        builtins.input = fake_input
        try:
            with contextlib.redirect_stdout(buf):
                exec(t['code'], ns)
                ret_repr = None
                if t.get('callExpr'):
                    ret_val = eval(t['callExpr'], ns)
                    ret_repr = repr(ret_val)
            stdout = buf.getvalue().rstrip()
            if t.get('expectedStdout') is not None:
                exp = t['expectedStdout'].rstrip()
                if stdout != exp:
                    failures.append({'label': t['label'], 'kind': 'stdout', 'expected': exp, 'actual': stdout})
            if t.get('expectedReturnRepr') is not None:
                exp_r = t['expectedReturnRepr']
                if ret_repr != exp_r:
                    failures.append({'label': t['label'], 'kind': 'return', 'expected': exp_r, 'actual': ret_repr})
        except Exception as exc:
            failures.append({'label': t['label'], 'kind': 'exception', 'error': repr(exc)})
        finally:
            builtins.input = old_input

    print(json.dumps({'checked': len(tasks), 'failures': failures}, ensure_ascii=False))

main()
`;

const res = spawnSync('python', ['-c', pyRunnerScript], {
  input: JSON.stringify(tasks),
  encoding: 'utf-8',
  env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' },
});

if (res.error) {
  console.error('Failed to invoke python:', res.error);
  process.exit(1);
}
if (res.status !== 0) {
  console.error('Python verifier exited non-zero:', res.stderr);
  process.exit(1);
}

const report = JSON.parse(res.stdout) as {
  checked: number;
  failures: Array<{ label: string; kind: string; expected?: string; actual?: string; error?: string }>;
};

if (report.failures.length > 0) {
  console.error('Curriculum Python verification FAILED:');
  for (const f of report.failures) {
    console.error(' -', f);
  }
  process.exit(1);
}

console.log(
  `✅ Curriculum OK: ${stats.units} units, ${stats.handbook} handbook cards, ${stats.nodes} nodes, ${stats.exercises} exercises. Real Python verified ${report.checked}/${report.checked} tasks!`,
);
