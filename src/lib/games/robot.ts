/**
 * Trò Robot Bibi: học sinh viết code Python thật để điều khiển Bibi trên sân ô vuông.
 * Python chạy cả chương trình một lượt và ghi lại từng việc Bibi làm, rồi màn hình diễn lại các việc đó.
 */
import type { RobotLevel } from '../../data/games/robotLevels.ts';

export type RobotDir = 0 | 1 | 2 | 3;
/** Phải, xuống, trái, lên */
const STEP: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
];

export type RobotColor = 'đỏ' | 'xanh';
const COLORS: Record<string, RobotColor> = { r: 'đỏ', b: 'xanh' };

export interface RobotMap {
  rows: number;
  cols: number;
  walls: Set<string>;
  stars: Set<string>;
  colors: Map<string, RobotColor>;
  numbers: Map<string, number>;
  flag: string | null;
  start: { row: number; col: number; dir: RobotDir };
}

export const cellKey = (row: number, col: number): string => `${row},${col}`;

/** # tường, . sàn, * sao, F cờ, B chỗ Bibi đứng, r ô đỏ, b ô xanh, 1–9 ô có số */
export function parseRobotMap(lines: readonly string[], dir: RobotDir): RobotMap {
  const map: RobotMap = {
    rows: lines.length,
    cols: Math.max(...lines.map((l) => l.length)),
    walls: new Set(),
    stars: new Set(),
    colors: new Map(),
    numbers: new Map(),
    flag: null,
    start: { row: 0, col: 0, dir },
  };
  lines.forEach((line, row) =>
    [...line].forEach((ch, col) => {
      const key = cellKey(row, col);
      if (ch === '#') map.walls.add(key);
      else if (ch === '*') map.stars.add(key);
      else if (ch === 'F') map.flag = key;
      else if (ch === 'B') map.start = { row, col, dir };
      else if (ch in COLORS) map.colors.set(key, COLORS[ch]);
      else if (/[1-9]/.test(ch)) map.numbers.set(key, Number(ch));
      else if (ch !== '.') throw new Error(`Bản đồ có ký hiệu lạ: ${ch}`);
    }),
  );
  return map;
}

/** Dấu mở đầu một việc của Bibi trong phần in ra, để phân biệt với print của học sinh */
const MARK = '\x1f';
/** Bibi làm quá chừng này việc thì coi như hết pin (thường do vòng lặp không dừng) */
export const ROBOT_BATTERY = 400;

/** Mã nguồn của tệp bibi.py đi kèm mỗi lần chạy */
export function bibiModule(map: RobotMap): string {
  const cells = (keys: Iterable<string>) => `[${[...keys].map((k) => `(${k})`).join(', ')}]`;
  return `import sys

SO_HANG, SO_COT = ${map.rows}, ${map.cols}
TUONG = set(${cells(map.walls)})
SAO = set(${cells(map.stars)})
DICH = ${map.flag ? `(${map.flag})` : 'None'}
MAU = {${[...map.colors].map(([k, v]) => `(${k}): "${v}"`).join(', ')}}
SO = {${[...map.numbers].map(([k, v]) => `(${k}): ${v}`).join(', ')}}
HUONG = [(0, 1), (1, 0), (0, -1), (-1, 0)]
o, huong = (${map.start.row}, ${map.start.col}), ${map.start.dir}
pin, cam_bien = ${ROBOT_BATTERY}, 4000

__all__ = ["di", "trai", "phai", "nhat", "co_tuong", "co_sao", "toi_dich", "mau", "so"]


class BibiDung(BaseException):
    pass


def _ghi(viec):
    khung = sys._getframe(1)
    while khung is not None and khung.f_code.co_filename != "main.py":
        khung = khung.f_back
    sys.stdout.write(f"\\x1f{viec}{khung.f_lineno if khung else 0};")


def _dung(viec, loi):
    _ghi(viec)
    raise BibiDung(loi)


def _ton_pin():
    global pin
    if pin == 0:
        _dung("b", "Bibi hết pin")
    pin -= 1


def _nhin():
    global cam_bien
    if cam_bien == 0:
        _dung("b", "Bibi hết pin")
    cam_bien -= 1


def _o_truoc():
    return o[0] + HUONG[huong][0], o[1] + HUONG[huong][1]


def _la_tuong(cho):
    return cho in TUONG or not (0 <= cho[0] < SO_HANG and 0 <= cho[1] < SO_COT)


def di(so_o=1):
    global o
    for _ in range(so_o):
        _ton_pin()
        if _la_tuong(_o_truoc()):
            _dung("x", "Bibi đụng tường")
        o = _o_truoc()
        _ghi("d")


def trai():
    global huong
    _ton_pin()
    huong = (huong + 3) % 4
    _ghi("l")


def phai():
    global huong
    _ton_pin()
    huong = (huong + 1) % 4
    _ghi("r")


def nhat():
    _ton_pin()
    if o not in SAO:
        _dung("e", "Chỗ này không có sao")
    SAO.remove(o)
    _ghi("n")


def co_tuong():
    _nhin()
    return _la_tuong(_o_truoc())


def co_sao():
    _nhin()
    return o in SAO


def toi_dich():
    _nhin()
    return o == DICH


def mau():
    _nhin()
    return MAU.get(o, "")


def so():
    _nhin()
    return SO.get(o, 0)
`;
}

const IMPORT_LINE = 'from bibi import *\n';

/** Các lệnh của Bibi được nạp sẵn ở một dòng phía trên, nên số dòng thật lớn hơn số dòng học sinh thấy 1 đơn vị */
export const robotProgram = (code: string): string => IMPORT_LINE + code;
export const studentLine = (line: number | null | undefined): number | null => (line && line > 1 ? line - 1 : null);

export type RobotEventKind = 'start' | 'move' | 'turn' | 'pick' | 'bump' | 'nothing' | 'battery' | 'print';

export interface RobotFrame {
  kind: RobotEventKind;
  row: number;
  col: number;
  dir: RobotDir;
  /** Góc xoay cộng dồn, để hình luôn xoay theo chiều ngắn */
  angle: number;
  stars: ReadonlySet<string>;
  /** Dòng code đang chạy, theo số dòng học sinh thấy */
  line: number | null;
  text?: string;
}

const EVENT_KIND: Record<string, RobotEventKind> = {
  d: 'move',
  l: 'turn',
  r: 'turn',
  n: 'pick',
  x: 'bump',
  e: 'nothing',
  b: 'battery',
};

/** Dựng lại từng bước Bibi đã đi từ phần in ra của chương trình */
export function replayRobot(map: RobotMap, stdout: string): { frames: RobotFrame[]; printed: string } {
  let frame: RobotFrame = {
    kind: 'start',
    ...map.start,
    angle: map.start.dir * 90,
    stars: new Set(map.stars),
    line: null,
  };
  const frames = [frame];
  let printed = '';
  const push = (change: Partial<RobotFrame>) => {
    frame = { ...frame, text: undefined, ...change };
    frames.push(frame);
  };
  for (const [index, part] of stdout.split(MARK).entries()) {
    const event = index > 0 ? part.match(/^([a-z])(\d+);/) : null;
    if (event) {
      const kind = EVENT_KIND[event[1]];
      const line = studentLine(Number(event[2]));
      if (kind === 'move') {
        const [dr, dc] = STEP[frame.dir];
        push({ kind, line, row: frame.row + dr, col: frame.col + dc });
      } else if (kind === 'turn') {
        const turn = event[1] === 'r' ? 1 : -1;
        push({ kind, line, dir: ((frame.dir + turn + 4) % 4) as RobotDir, angle: frame.angle + turn * 90 });
      } else if (kind === 'pick') {
        const stars = new Set(frame.stars);
        stars.delete(cellKey(frame.row, frame.col));
        push({ kind, line, stars });
      } else {
        push({ kind, line });
      }
    }
    const text = event ? part.slice(event[0].length) : part;
    if (text) {
      printed += text;
      if (text.trim()) push({ kind: 'print', text: text.trim() });
    }
  }
  return { frames, printed };
}

export interface RobotVerdict {
  won: boolean;
  /** Lời giải thích khi chưa đạt */
  message: string;
}

export function judgeRobotRun(
  level: RobotLevel,
  mapIndex: number,
  map: RobotMap,
  replay: ReturnType<typeof replayRobot>,
): RobotVerdict {
  const last = replay.frames.at(-1)!;
  const stop = replay.frames.find((f) => f.kind === 'bump' || f.kind === 'nothing' || f.kind === 'battery');
  const at = stop?.line ? ` ở dòng ${stop.line}` : '';
  if (stop?.kind === 'bump') return { won: false, message: `Bibi đụng tường${at}. Xem lại số ô phải đi và hướng rẽ.` };
  if (stop?.kind === 'nothing') return { won: false, message: `Bibi cúi xuống nhặt${at} nhưng ô này không có sao.` };
  if (stop?.kind === 'battery') return { won: false, message: `Bibi hết pin${at}. Có vòng lặp nào chưa dừng được không?` };
  if (map.flag && cellKey(last.row, last.col) !== map.flag) {
    return { won: false, message: 'Chương trình đã chạy hết mà Bibi chưa đứng ở lá cờ.' };
  }
  if (last.stars.size > 0) return { won: false, message: `Còn ${last.stars.size} ngôi sao chưa nhặt.` };
  const wanted = level.prints?.[mapIndex];
  if (wanted !== undefined && replay.printed.trim() !== wanted) {
    return {
      won: false,
      message: replay.printed.trim()
        ? `Bibi in ra ${replay.printed.trim().split('\n').join(' ')}, đáp số đúng là ${wanted}.`
        : `Bibi tới nơi rồi, còn thiếu lệnh print để in đáp số ${wanted}.`,
    };
  }
  return { won: true, message: '' };
}

/** Số dòng lệnh, không kể dòng trống và chú thích */
export function countCodeLines(code: string): number {
  return code.split('\n').filter((line) => line.trim() && !line.trim().startsWith('#')).length;
}

export function robotStars(level: RobotLevel, code: string): 1 | 2 | 3 {
  const lines = countCodeLines(code);
  if (lines <= level.best) return 3;
  return lines <= level.best + 3 ? 2 : 1;
}

/** Màn phải tự viết hàm thì thiếu def chưa được tính là xong */
export const missesFunction = (level: RobotLevel, code: string): boolean =>
  Boolean(level.needsDef) && !/^\s*def\s+\w+\s*\(/m.test(code);
