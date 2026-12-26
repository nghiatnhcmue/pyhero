/** Hỏi đáp giữa học sinh và thầy cô. Trình duyệt và máy chủ dùng chung phần này. */

export const QUESTION_LIMITS = {
  text: 4000,
  topic: 120,
  code: 8000,
  /** Số câu hỏi mới một học sinh gửi được trong 24 giờ */
  perDay: 10,
  /** Số tin nhắn trong một câu hỏi */
  messages: 40,
} as const;

/** waiting: chờ thầy cô. answered: thầy cô đã trả lời. done: đã hiểu, hoặc đã trả lời trên lớp. */
export type QuestionStatus = 'waiting' | 'answered' | 'done';

export interface QuestionMessage {
  from: 'student' | 'teacher';
  text: string;
  at: string;
}

export interface Question {
  id: string;
  topic: string;
  /** Bài đang vướng, null nếu hỏi chung */
  itemId: string | null;
  /** Code đang viết lúc hỏi */
  code: string;
  status: QuestionStatus;
  /** Học sinh đã đọc câu trả lời mới nhất */
  seen: boolean;
  messages: QuestionMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface ClassQuestion extends Question {
  student: { id: string; displayName: string; avatar: string };
}

/** Tên bài hoặc đề bài dài thì cắt ở chỗ hết một từ */
export function questionTopic(text: string): string {
  const line = text.replace(/\s+/g, ' ').trim();
  if (line.length <= QUESTION_LIMITS.topic) return line;
  const cut = line.slice(0, QUESTION_LIMITS.topic - 1);
  const space = cut.lastIndexOf(' ');
  return `${space > 0 ? cut.slice(0, space) : cut}…`;
}

const FENCE = /^\s*```/;

/** Tách tin nhắn thành từng đoạn chữ và đoạn code. Code nằm giữa hai dòng ```. */
export function splitMessage(text: string): Array<{ code: boolean; text: string }> {
  const parts: Array<{ code: boolean; lines: string[] }> = [{ code: false, lines: [] }];
  for (const line of text.split('\n')) {
    const last = parts[parts.length - 1];
    if (FENCE.test(line)) parts.push({ code: !last.code, lines: [] });
    else last.lines.push(line);
  }
  return parts
    .map(({ code, lines }) => ({ code, text: lines.join('\n').replace(/^(\s*\n)+/, '').trimEnd() }))
    .filter((part) => part.text);
}

/** Thêm một khung code vào cuối tin nhắn đang gõ. Trả về cả vị trí con trỏ ở cuối phần code. */
export function withCodeBlock(text: string, code: string): { text: string; cursor: number } {
  const before = `${text.trimEnd()}${text.trim() ? '\n' : ''}\`\`\`\n${code.trimEnd()}`;
  return { text: `${before}\n\`\`\`\n`, cursor: before.length };
}
