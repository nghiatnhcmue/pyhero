import { describe, expect, it } from 'vitest';
import { CURRICULUM_UNITS } from '../src/data/curriculum/index.ts';
import { VIDEO_LESSONS } from '../src/data/videos/index.ts';
import { pickVoice, sentencesOf, spokenText } from '../src/lib/voice.ts';

const voice = (name: string, lang: string) => ({ name, lang }) as SpeechSynthesisVoice;

describe('Nghe đọc', () => {
  it('đọc phép tính và tên ký hiệu đúng chỗ', () => {
    const cases: Array<[text: string, spoken: string]> = [
      ['range(n) chạy từ 0 đến n - 1.', 'range n chạy từ 0 đến n trừ 1.'],
      ['Viết x += 5 thay cho x = x + 5.', 'Viết x cộng thêm 5 thay cho x bằng x cộng 5.'],
      ['Phải kiểm tra >= 8.0 trước >= 6.5', 'Phải kiểm tra lớn hơn hoặc bằng 8.0 trước lớn hơn hoặc bằng 6.5'],
      ['Cặp // và % rất hữu ích', 'Cặp hai dấu gạch chéo và dấu phần trăm rất hữu ích'],
      ['Quên dấu (:) là lỗi hay gặp', 'Quên dấu hai chấm là lỗi hay gặp'],
      ['Dùng một dấu bằng (=) để gán', 'Dùng một dấu bằng để gán'],
      ['a[i][j] là ô ở hàng i, còn s[-1] là ký tự cuối', 'a i j là ô ở hàng i, còn s âm 1 là ký tự cuối'],
      ['a[:2] lấy 2 phần tử đầu; a[::-1] đảo ngược', 'a tới 2 lấy 2 phần tử đầu; a đảo ngược'],
      ['Gọi ds.append(max(a, b)) nhé', 'Gọi ds append max a, b nhé'],
      ['Có 2**n tập con', 'Có 2 mũ n tập con'],
      ['Xâu KHÔNG sửa được', 'Xâu không sửa được'],
      ['Tệp BAI1.INP đạt 50%', 'Tệp BAI1 INP đạt 50 phần trăm'],
    ];
    for (const [text, spoken] of cases) expect(spokenText(text)).toBe(spoken);
  });

  it('mọi thẻ lý thuyết và lời video đều đọc được trọn, không còn ký hiệu lạ', () => {
    const lines = CURRICULUM_UNITS.flatMap((u) => u.handbook.flatMap((c) => [c.explanation, c.tip]));
    JSON.stringify(VIDEO_LESSONS, (key, value: unknown) => {
      if (key === 'say' && typeof value === 'string') lines.push(value);
      return value;
    });
    expect(lines.length).toBeGreaterThan(700);
    const odd = /[[\]{}=<>*_"'|&\\#^/+@%]|\s{2}|(^|\s)-|\(\s*\)|dấu dấu/;
    expect(lines.map(spokenText).filter((s) => odd.test(s))).toEqual([]);
  });

  it('tách câu mà không cắt đôi số thập phân', () => {
    expect(sentencesOf('Điểm 8.5 là giỏi. Nhớ nhé! Xong: ba bước;  hết')).toEqual(['Điểm 8.5 là giỏi.', 'Nhớ nhé!', 'Xong:', 'ba bước;', 'hết']);
    expect(sentencesOf('  ')).toEqual([]);
  });

  it('chọn giọng tự nhiên nhất, không có thì thôi', () => {
    const an = voice('Microsoft An', 'vi-VN');
    const hoaiMy = voice('Microsoft HoaiMy Online (Natural)', 'vi-VN');
    const british = voice('Google UK English Female', 'en-GB');
    const zira = voice('Microsoft Zira', 'en-US');
    const android = voice('Tiếng Việt', 'vi_VN');
    expect(pickVoice([an, hoaiMy, zira], 'vi')).toBe(hoaiMy);
    expect(pickVoice([android], 'vi')).toBe(android);
    expect(pickVoice([british, zira], 'en')).toBe(zira);
    expect(pickVoice([british], 'en')).toBe(british);
    expect(pickVoice([zira], 'vi')).toBeNull();
    expect(pickVoice([], 'vi')).toBeNull();
  });
});
