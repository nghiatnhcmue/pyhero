import { describe, expect, it } from 'vitest';
import { PIN_FORMAT, STUDENT_USERNAME_FORMAT, parseRoster, suggestUsername } from '../src/lib/roster.ts';
import { randomPassword, randomPin } from '../src/lib/secrets.ts';

describe('danh sách học sinh dán vào', () => {
  it('đặt tên đăng nhập từ họ tên, bỏ dấu, trùng thì thêm số', () => {
    const none = new Set<string>();
    expect(suggestUsername('Nguyễn Minh An', none)).toBe('annm');
    expect(suggestUsername('Đỗ Ý', none)).toBe('yd');
    expect(suggestUsername('Trần Đức', none)).toBe('duct');
    expect(suggestUsername('An', none)).toBe('an');
    expect(suggestUsername('Ý', none)).toBe('yhs');
    expect(suggestUsername('Nguyễn Minh An', new Set(['annm', 'annm2']))).toBe('annm3');
    for (const name of ['李小龙', '***', `${'Rất '.repeat(30)}Dài`]) {
      expect(suggestUsername(name, none), name).toMatch(STUDENT_USERNAME_FORMAT);
    }
  });

  it('đọc được danh sách chép từ Excel lẫn gõ tay', () => {
    const rows = parseRoster(
      'STT\tHọ và tên\n1\tNguyễn  Văn Đức\r\n2\tNguyễn Văn Đức\n\n3. Lê Hoa\nTrần Ngọc, Ngoc10A1, 2468\nPhạm Minh; ; abcd',
      ['hoal'],
    );
    expect(rows.map((r) => [r.displayName, r.username, r.pin, r.problem])).toEqual([
      ['Nguyễn Văn Đức', 'ducnv', '', null],
      ['Nguyễn Văn Đức', 'ducnv2', '', null],
      ['Lê Hoa', 'hoal2', '', null],
      ['Trần Ngọc', 'ngoc10a1', '2468', null],
      ['Phạm Minh', 'minhp', 'abcd', null],
    ]);
  });

  it('nói rõ dòng nào chưa tạo được và vì sao', () => {
    const rows = parseRoster('A\nLê An, hs\nLê Bình, có dấu\nLê Chi, chi\nLê Chi, CHI\nLê Dung, dung, 12', ['hs']);
    expect(rows.map((r) => r.problem)).toEqual([
      expect.stringContaining('Họ tên'),
      expect.stringContaining('đã có trong lớp'),
      expect.stringContaining('không dấu'),
      null,
      expect.stringContaining('trùng với dòng trên'),
      expect.stringContaining('Mã PIN'),
    ]);
    // Dòng lỗi giữ nguyên chữ gốc để thầy cô sửa tiếp
    expect(rows[2].line).toBe('Lê Bình, có dấu');
  });

  it('tên giáo viên tự đặt ở dòng dưới không bị máy lấy mất cho dòng trên', () => {
    const rows = parseRoster('Nguyễn Minh An\nBạn Khác, annm', []);
    expect(rows.map((r) => [r.username, r.problem])).toEqual([['annm2', null], ['annm', null]]);
  });
});

describe('mã PIN và mật khẩu ngẫu nhiên', () => {
  it('đúng quy định, không bắt đầu bằng 0 và khác nhau mỗi lần', () => {
    const pins = Array.from({ length: 500 }, randomPin);
    for (const pin of pins) expect(pin).toMatch(/^[1-9]\d{5}$/);
    expect(pins[0]).toMatch(PIN_FORMAT);
    expect(new Set(pins).size).toBeGreaterThan(450);

    const passwords = Array.from({ length: 200 }, () => randomPassword());
    for (const p of passwords) expect(p).toMatch(/^[a-zA-Z2-9]{12}$/);
    expect(passwords.join('')).not.toMatch(/[0O1lI]/);
    expect(new Set(passwords).size).toBe(200);
  });
});
