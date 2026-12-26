import { describe, expect, it } from 'vitest';
import { compactOptions } from '../src/lib/bank/itemContent.ts';
import { csvText, toCsv } from '../src/lib/csv.ts';
import { formatDueDate, isPastDue } from '../src/lib/dates.ts';
import {
  applyTextEdit,
  backspaceIndent,
  dedent,
  deleteLine,
  indent,
  insertStatement,
  newLine,
  toggleComment,
  type TextEdit,
} from '../src/lib/editor/editorCommands.ts';
import { playgroundLink } from '../src/lib/playground/shareLink.ts';
import { safeInternalPath } from '../src/lib/safePath.ts';

describe('Đường dẫn quay về', () => {
  it('nhận đường dẫn trong trang, bỏ mọi địa chỉ dẫn ra ngoài', () => {
    expect(safeInternalPath('/bank?unit=unit-1', '/')).toBe('/bank?unit=unit-1');
    for (const bad of ['//trang-khac.example', '/\\trang-khac.example', 'https://trang-khac.example', 'javascript:alert(1)', 'bank', '', null]) {
      expect(safeInternalPath(bad, '/bank'), String(bad)).toBe('/bank');
    }
  });
});

describe('Hạn nộp', () => {
  it('hiện kiểu Việt Nam và chỉ tính là trễ từ ngày hôm sau', () => {
    expect(formatDueDate('2026-09-30')).toBe('30/09/2026');
    expect(isPastDue('2026-09-30', '2026-09-30')).toBe(false);
    expect(isPastDue('2026-09-30', '2026-10-01')).toBe(true);
    expect(isPastDue('không rõ', '2026-10-01')).toBe(false);
  });
});

describe('Tệp CSV', () => {
  it('đóng ngoặc ô có dấu phẩy, dấu nháy, xuống dòng', () => {
    expect(toCsv([['Lớp 10A1, tổ 2', 7], ['Biệt danh "Bi"', 'a\nb']])).toBe('\uFEFF"Lớp 10A1, tổ 2",7\r\n"Biệt danh ""Bi""","a\nb"');
  });

  it('tên học sinh không thể thành công thức Excel', () => {
    expect(['=1+1', '+84', '-1', '@SUM(A1)'].map(csvText)).toEqual(["'=1+1", "'+84", "'-1", "'@SUM(A1)"]);
    expect(csvText('Nguyễn An')).toBe('Nguyễn An');
  });
});

describe('Soạn câu trắc nghiệm', () => {
  it('bỏ ô phương án trống mà đáp án đúng không bị lệch', () => {
    expect(compactOptions(['4', ' ', '5', '6'], 2)).toEqual({ options: ['4', '5', '6'], correctIndex: 1 });
    expect(() => compactOptions(['4', '', '5'], 1)).toThrow('Phương án được đánh dấu đúng đang để trống.');
  });
});

/** Dấu | là con trỏ, hai dấu | là hai đầu vùng chọn */
function press(command: (text: string, start: number, end: number) => TextEdit | null, marked: string): string {
  const [before, selected = '', after] = marked.split('|');
  const text = marked.replaceAll('|', '');
  const edit = command(text, before.length, before.length + (after === undefined ? 0 : selected.length));
  if (!edit) return marked;
  const next = applyTextEdit(text, edit);
  const { selStart: s, selEnd: e } = edit;
  return s === e ? `${next.slice(0, s)}|${next.slice(s)}` : `${next.slice(0, s)}|${next.slice(s, e)}|${next.slice(e)}`;
}

describe('Phím tắt khung soạn code', () => {
  it('Tab thụt mọi dòng đang chọn chứ không xóa chúng', () => {
    expect(press(indent, 'x|')).toBe('x    |');
    expect(press(indent, '|a = 1\n\nb = 2|')).toBe('    |a = 1\n\n    b = 2|');
    // Chọn trọn dòng thì con trỏ nằm ở đầu dòng sau, dòng đó không được chọn
    expect(press(indent, '|a\n|b')).toBe('    |a\n|b');
  });

  it('Shift+Tab lùi mỗi dòng nhiều nhất một mức', () => {
    expect(press(dedent, '    |a\n  b|')).toBe('|a\nb|');
    expect(press(dedent, '        a|')).toBe('    a|');
    expect(press(dedent, 'a|')).toBe('a|');
  });

  it('Enter giữ mức thụt, sau dấu hai chấm thì thụt thêm', () => {
    expect(press(newLine, '    x = 1|')).toBe('    x = 1\n    |');
    expect(press(newLine, 'for i in range(3):|')).toBe('for i in range(3):\n    |');
  });

  it('Backspace xóa trọn một mức khi trước con trỏ chỉ toàn dấu cách', () => {
    expect(press(backspaceIndent, '        |x')).toBe('    |x');
    // Trả về null thì trình duyệt xóa một ký tự như thường
    expect(backspaceIndent('ab  ', 4, 4)).toBeNull();
    expect(backspaceIndent('   x', 3, 3)).toBeNull();
  });

  it('Ctrl+/ bấm hai lần thì về như cũ', () => {
    const commented = press(toggleComment, '|x = 1\n    y = 2|');
    expect(commented).toBe('# |x = 1\n    # y = 2|');
    expect(press(toggleComment, commented)).toBe('|x = 1\n    y = 2|');
  });
});

describe('Bấm mẩu code để chèn', () => {
  const insert = (statement: string, marked: string) => press((text, pos) => insertStatement(text, pos, statement), marked);

  it('thêm thành dòng mới, thụt lề theo khối đang đứng', () => {
    expect(insert('di()', '|')).toBe('di()|');
    expect(insert('di()', 'trai()|')).toBe('trai()\ndi()|');
    expect(insert('di()', 'for i in range(3):|')).toBe('for i in range(3):\n    di()|');
    expect(insert('nhat()', 'for i in range(3):\n    d|i()\nphai()')).toBe('for i in range(3):\n    di()\n    nhat()|\nphai()');
    expect(insert('di()', 'for i in range(3):\n    |')).toBe('for i in range(3):\n    di()|');
    expect(insert('for i in range(4):\n    di()', 'while True:|')).toBe('while True:\n    for i in range(4):\n        di()|');
  });

  it('else về ngang với if của nó', () => {
    expect(insert('else:', 'for i in range(3):\n    if co_sao():\n        nhat()|')).toBe(
      'for i in range(3):\n    if co_sao():\n        nhat()\n    else:|',
    );
  });

  it('xóa trọn dòng đang đứng', () => {
    expect(press(deleteLine, 'di()\ntr|ai()\nphai()')).toBe('di()|\nphai()');
    expect(press(deleteLine, 'd|i()\ntrai()')).toBe('|trai()');
    expect(press(deleteLine, 'di|()')).toBe('|');
    expect(deleteLine('', 0)).toBeNull();
  });
});

describe('Mở code trong trang Viết code', () => {
  it('đường dẫn mang đủ code, dữ liệu nhập và tên tệp, kể cả chữ có dấu', () => {
    const read = (link: string) => {
      const data = link.split('#share=')[1].replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(data), (c) => c.charCodeAt(0))));
    };
    expect(read(playgroundLink("print('Chào bạn')\n\n", '5\n7'))).toMatchObject({
      files: [{ name: 'main.py', content: "print('Chào bạn')\n" }],
      stdin: '5\n7',
      useFileMode: false,
    });
    expect(read(playgroundLink('x = 1', '3', 'TONG'))).toMatchObject({ ioFile: 'TONG', useFileMode: true });
    expect(playgroundLink("print('?>~ỳ')".repeat(20))).toMatch(/^\/playground#share=[\w-]+$/);
  });
});
