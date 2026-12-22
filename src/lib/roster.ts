/** Đọc danh sách học sinh giáo viên dán vào để tạo tài khoản cho cả lớp một lượt. */

export const PIN_FORMAT = /^[a-zA-Z0-9]{4,8}$/;
export const STUDENT_USERNAME_FORMAT = /^[a-z0-9._-]{2,40}$/;

export interface RosterRow {
  /** Dòng gốc, giữ lại trong ô nhập nếu tạo không được */
  line: string;
  displayName: string;
  username: string;
  /** Trống nghĩa là tạo ngẫu nhiên lúc lưu */
  pin: string;
  /** Lý do chưa tạo được, null nếu dòng hợp lệ */
  problem: string | null;
}

const HEADER_CELL = /^(stt|tt|ho (va )?ten|ten hoc sinh|hoc sinh)$/;

function stripDiacritics(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

/** "Nguyễn Minh An" → "annm": tên gọi rồi tới chữ cái đầu của họ và tên đệm. Trùng thì thêm số. */
export function suggestUsername(displayName: string, taken: ReadonlySet<string>): string {
  const words = stripDiacritics(displayName)
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  const initials = words.slice(0, -1).map((w) => w[0]);
  let base = [(words[words.length - 1] ?? 'hs').slice(0, 20), ...initials].join('').slice(0, 30);
  if (base.length < 2) base = `${base}hs`;
  let name = base;
  for (let n = 2; taken.has(name); n += 1) name = `${base}${n}`;
  return name;
}

function splitCells(line: string): string[] {
  // Dán từ Excel thì các ô cách nhau bằng tab, gõ tay thì bằng dấu phẩy hoặc chấm phẩy
  const cells = line.split(line.includes('\t') ? '\t' : /[,;]/).map((c) => c.trim());
  if (cells.length > 1 && /^\d+[.)]?$/.test(cells[0])) cells.shift();
  cells[0] = cells[0].replace(/^\d+[.)]\s*/, '').replace(/\s+/g, ' ');
  return cells;
}

/** Mỗi dòng một em: "Họ tên", viết thêm được tên đăng nhập và mã PIN. Tên đăng nhập để trống thì tự đặt. */
export function parseRoster(text: string, existingUsernames: Iterable<string>): RosterRow[] {
  const inClass = new Set(existingUsernames);
  const rows = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => ({ line, cells: splitCells(line) }));
  if (rows.length > 0 && HEADER_CELL.test(stripDiacritics(rows[0].cells[0]).toLowerCase())) rows.shift();

  // Tên giáo viên tự đặt được ưu tiên, tên máy đặt phải tránh chúng ra
  const taken = new Set([...inClass, ...rows.map((r) => (r.cells[1] ?? '').toLowerCase()).filter(Boolean)]);
  const used = new Set<string>();
  return rows.map(({ line, cells }) => {
    const [displayName, givenUsername = '', pin = ''] = cells;
    const username = givenUsername.toLowerCase() || suggestUsername(displayName, taken);
    const problem =
      displayName.length < 2
        ? 'Họ tên cần ít nhất 2 ký tự'
        : !STUDENT_USERNAME_FORMAT.test(username)
          ? 'Tên đăng nhập chỉ gồm chữ không dấu, số và . _ -'
          : inClass.has(username)
            ? 'Tên đăng nhập đã có trong lớp'
            : used.has(username)
              ? 'Tên đăng nhập trùng với dòng trên'
              : pin && !PIN_FORMAT.test(pin)
                ? 'Mã PIN cần 4–8 chữ hoặc số'
                : null;
    taken.add(username);
    used.add(username);
    return { line, displayName, username, pin, problem };
  });
}
