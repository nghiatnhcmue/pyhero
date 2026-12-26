import { attributeHint, importHint, indentHint, indexHint, keyHint, nameHint, syntaxHint, typeHint, valueHint } from './errorHints.ts';

export interface TranslatedTraceback {
  exceptionType: string;
  titleVi: string;
  explanationVi: string;
  suggestionVi: string;
  lineNumber: number | null;
}

interface ErrorInfo {
  titleVi: string;
  explanationVi: string;
  suggestionVi: string;
}

/** Dòng cuối của traceback chứa loại lỗi thật sự; các dòng trên có thể trích code của học sinh */
function parseLastLine(raw: string): { type: string; message: string } {
  const lines = raw.split('\n').map((l) => l.trimEnd()).filter(Boolean);
  for (let i = lines.length - 1; i >= 0; i--) {
    const m = lines[i].match(/^([A-Za-z_][\w.]*)(?::\s*(.*))?$/);
    if (m && /(Error|Exception|Interrupt|Iteration|Exit|Warning)$/.test(m[1])) {
      return { type: m[1].split('.').pop()!, message: m[2] ?? '' };
    }
  }
  return { type: '', message: raw };
}

/**
 * Khi không có số dòng do bộ chạy cung cấp: lấy từ 'File "...", line N'.
 * Bỏ qua "on line N" trong nội dung thông báo vì đó là dòng mở khối lệnh, không phải dòng lỗi.
 */
function extractLineNumber(raw: string): number | null {
  const fromFrames = [...raw.matchAll(/File "[^"]*", line (\d+)/g)];
  const last = fromFrames[fromFrames.length - 1] ?? raw.match(/\((?:[^()]*,\s*)?line (\d+)\)/);
  const n = last ? Number(last[1]) : NaN;
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** Dòng code đi kèm vị trí lỗi trong traceback */
function sourceLine(raw: string): string {
  const lines = raw.split('\n');
  let at = lines.length - 1;
  while (at >= 0 && !/^\s*File "[^"]*", line \d+/.test(lines[at])) at--;
  // Có thông báo chỉ ghi vị trí, không trích code
  return at >= 0 && at + 2 < lines.length ? lines[at + 1].trim() : '';
}

function explain(type: string, message: string, code: string): ErrorInfo {
  switch (type) {
    case 'TimeoutError':
      return {
        titleVi: '⏱️ Chương trình chạy quá thời gian cho phép',
        explanationVi: 'Code của bạn có thể đang rơi vào vòng lặp vô hạn nên không thể tự kết thúc.',
        suggestionVi:
          'Kiểm tra lại điều kiện vòng lặp while và chắc chắn biến đếm đã được tăng/giảm đúng hướng hoặc có lệnh break.',
      };
    case 'OutputLimitError':
      return {
        titleVi: '📜 Chương trình in ra quá nhiều',
        explanationVi: 'Kết quả in ra vượt giới hạn nên chương trình đã bị dừng. Nguyên nhân thường là lệnh print() nằm trong vòng lặp vô hạn.',
        suggestionVi: 'Kiểm tra biến điều kiện của while có thay đổi sau mỗi lượt lặp hay không.',
      };
    case 'EngineLoadError':
      return {
        titleVi: '🌐 Chưa tải được bộ chạy Python',
        explanationVi: 'Lỗi này không phải do code của bạn. Trình duyệt chưa tải xong phần chạy Python từ Internet.',
        suggestionVi: 'Kiểm tra kết nối mạng rồi bấm chạy lại.',
      };
    case 'IndentationError':
      return {
        titleVi: '📐 Lỗi thụt đầu dòng (IndentationError)',
        explanationVi: 'Python dựa vào phần thụt lề ở đầu dòng để biết lệnh nào nằm trong if, for, while, def.',
        suggestionVi: indentHint(message),
      };
    case 'SyntaxError':
      return {
        titleVi: '🧩 Lỗi cú pháp (SyntaxError)',
        explanationVi: 'Python chưa hiểu được dòng này vì thiếu ký tự hoặc viết sai quy tắc, nên chưa chạy lệnh nào.',
        suggestionVi: syntaxHint(message, code),
      };
    case 'NameError':
      return { titleVi: '🏷️ Không tìm thấy tên biến/hàm (NameError)', ...nameHint(message) };
    case 'UnboundLocalError': {
      const name = message.match(/variable '([^']+)'/)?.[1];
      return {
        titleVi: '📦 Dùng biến cục bộ trước khi gán (UnboundLocalError)',
        explanationVi: `Trong hàm có lệnh gán cho ${name ? `biến "${name}"` : 'biến này'} nên Python coi nó là biến cục bộ, nhưng bạn lại dùng trước khi gán.`,
        suggestionVi: 'Hãy truyền giá trị vào hàm qua tham số rồi return kết quả, hoặc khai báo global nếu thật sự cần sửa biến toàn cục.',
      };
    }
    case 'ZeroDivisionError':
      return {
        titleVi: '➗ Lỗi chia cho số 0 (ZeroDivisionError)',
        explanationVi: 'Phép chia (/), chia nguyên (//) hay chia dư (%) cho 0 đều không thực hiện được.',
        suggestionVi: 'Kiểm tra mẫu số khác 0 bằng if hoặc bọc trong try ... except ZeroDivisionError.',
      };
    case 'ValueError': {
      const { titleVi = 'Giá trị không dùng được', ...found } = valueHint(message);
      return { titleVi: `🔢 ${titleVi} (ValueError)`, ...found };
    }
    case 'TypeError':
      return { titleVi: '🔀 Sai kiểu dữ liệu (TypeError)', ...typeHint(message) };
    case 'IndexError':
      return { titleVi: '📏 Vượt quá chỉ số (IndexError)', ...indexHint(message) };
    case 'KeyError':
      return { titleVi: '🗝️ Không có khóa này (KeyError)', ...keyHint(message, code) };
    case 'ModuleNotFoundError':
    case 'ImportError':
      return { titleVi: '📚 Không nạp được thư viện (ImportError)', ...importHint(message) };
    case 'EOFError':
      return {
        titleVi: '⌨️ Thiếu dữ liệu nhập input() (EOFError)',
        explanationVi: 'Chương trình gọi input() nhiều lần hơn số dòng dữ liệu đang có.',
        suggestionVi:
          'Mỗi lần gọi input() đọc trọn một dòng. Nhiều số nằm trên cùng một dòng thì chỉ gọi một lần rồi tách: a, b = map(int, input().split()). Khi chạy thử, nhập đủ số dòng vào ô dữ liệu.',
      };
    case 'AttributeError':
      return { titleVi: '🧰 Sai phương thức đối tượng (AttributeError)', ...attributeHint(message) };
    case 'OverflowError':
      return {
        titleVi: '🔢 Số quá lớn (OverflowError)',
        explanationVi: 'Số thực (float) chỉ chứa được tới khoảng 1.8 × 10^308.',
        suggestionVi: 'Chỉ cần số nguyên thì đừng để phép tính ra số thực: dùng // thay cho /, và ** thay cho math.pow().',
      };
    case 'MemoryError':
      return {
        titleVi: '🧠 Dùng quá nhiều bộ nhớ (MemoryError)',
        explanationVi: 'Chương trình tạo ra một danh sách hoặc một xâu quá lớn.',
        suggestionVi: 'Xem lại vòng lặp có thêm phần tử mãi không, và có cần giữ hết mọi giá trị không.',
      };
    case 'RuntimeError':
      if (/changed size during iteration/.test(message)) {
        return {
          titleVi: '🔁 Sửa dữ liệu khi đang lặp (RuntimeError)',
          explanationVi: 'Bạn thêm hoặc xóa phần tử của từ điển, tập hợp ngay trong lúc đang lặp qua nó.',
          suggestionVi: 'Lặp qua một bản sao rồi mới sửa: for k in list(d).',
        };
      }
      break;
    case 'RecursionError':
      return {
        titleVi: '🌀 Hàm tự gọi lại mãi (RecursionError)',
        explanationVi: 'Một hàm gọi lại chính nó quá nhiều lần: thiếu điều kiện dừng, hoặc dữ liệu cần quá nhiều tầng gọi.',
        suggestionVi: 'Kiểm tra điều kiện dừng và tham số có tiến dần về nó không. Nếu đã đúng, hãy đổi sang vòng lặp với ngăn xếp.',
      };
    case 'FileNotFoundError': {
      const file = message.match(/: '(.+)'$/)?.[1];
      return {
        titleVi: '📂 Không tìm thấy tệp (FileNotFoundError)',
        explanationVi: `Chương trình mở một tệp không có ở đây${file ? `: ${file}` : ''}.`,
        suggestionVi: 'Kiểm tra tên tệp đúng như đề bài, kể cả chữ hoa và phần mở rộng, ví dụ BAI1.INP.',
      };
    }
    case 'OutputFileError':
      return {
        titleVi: '📂 Chưa có tệp kết quả',
        explanationVi: `Bài này chấm nội dung tệp kết quả. ${message}.`,
        suggestionVi: 'Mở tệp kết quả bằng open(tên tệp, "w") rồi ghi bằng write() hoặc print(..., file=f).',
      };
    case 'AssertionError':
      return {
        titleVi: '🧪 Kiểm thử chưa đạt (AssertionError)',
        explanationVi: 'Điều kiện sau lệnh assert là False, nghĩa là kết quả thực tế khác kết quả mong đợi.',
        suggestionVi: 'In giá trị thực tế ra để so sánh với giá trị mong đợi, rồi xem lại phần tính toán.',
      };
  }
  return {
    titleVi: '⚠️ Chương trình gặp lỗi khi chạy',
    explanationVi: 'Python đã dừng lại do gặp lỗi trong quá trình thực thi.',
    suggestionVi: 'Đọc dòng cuối của thông báo lỗi gốc và kiểm tra số dòng được báo lỗi.',
  };
}

/** codeLine là dòng code bị lỗi, chỉ cần khi thông báo không kèm sẵn */
export function translateTracebackVi(rawText: string, knownLine?: number | null, codeLine?: string): TranslatedTraceback {
  const raw = String(rawText || '').trim();
  let { type, message } = parseLastLine(raw);
  if (/Maximum call stack size exceeded/i.test(raw)) type = 'RecursionError';
  if (type === 'TabError') type = 'IndentationError';

  return {
    exceptionType: type || 'RuntimeError',
    ...explain(type, message, codeLine?.trim() ?? sourceLine(raw)),
    lineNumber: knownLine ?? extractLineNumber(raw),
  };
}
