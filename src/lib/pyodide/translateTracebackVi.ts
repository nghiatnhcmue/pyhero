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

const CAPITALIZED_BUILTINS = new Set(['Print', 'Input', 'Range', 'Len', 'Int', 'Float', 'Str', 'Sum', 'Max', 'Min']);
const COMMON_MODULES = new Set(['math', 'random']);

function explainSyntaxError(message: string): string {
  if (/expected ':'/.test(message)) {
    return 'Bạn quên dấu hai chấm (:) ở cuối câu lệnh if, elif, else, for, while, def hoặc try/except.';
  }
  if (/unterminated (f-)?string literal|EOL while scanning/.test(message)) {
    return 'Chuỗi ký tự chưa được đóng ngoặc kép (") hoặc nháy đơn (\') đúng cặp.';
  }
  if (/was never closed/.test(message)) {
    return 'Có dấu mở ngoặc ( hoặc [ nhưng chưa có dấu đóng ngoặc tương ứng.';
  }
  if (/unmatched|does not match/.test(message)) {
    return 'Thừa một dấu đóng ngoặc, hoặc loại ngoặc đóng không khớp với ngoặc mở.';
  }
  if (/invalid decimal literal/.test(message)) {
    return 'Tên biến không được bắt đầu bằng chữ số. Hãy đưa chữ số ra sau, ví dụ diem_1 thay vì 1_diem.';
  }
  if (/cannot assign to expression/.test(message)) {
    return 'Bên trái dấu = phải là một tên biến. Tên biến không được chứa dấu trừ (-) hay phép tính; nếu muốn so sánh, hãy dùng ==.';
  }
  if (/cannot assign to (literal|True|False|None)/.test(message)) {
    return 'Không thể gán giá trị cho một số, một chuỗi hay True/False/None. Bên trái dấu = phải là tên biến.';
  }
  if (/Maybe you meant '=='/.test(message)) {
    return 'Dấu (=) dùng để gán giá trị, còn (==) dùng để so sánh bằng nhau trong điều kiện.';
  }
  if (/'return' outside function/.test(message)) {
    return 'Lệnh return chỉ dùng được bên trong hàm def. Kiểm tra lại thụt lề của dòng return.';
  }
  if (/'(break|continue)'/.test(message)) {
    return 'Lệnh break và continue chỉ dùng được bên trong vòng lặp for hoặc while.';
  }
  if (/Perhaps you forgot a comma/.test(message)) {
    return 'Có thể bạn quên dấu phẩy giữa các giá trị, hoặc tên biến đang chứa dấu cách.';
  }
  return 'Kiểm tra kỹ dấu hai chấm (:), dấu ngoặc đơn (), dấu ngoặc vuông [] và cặp dấu nháy " " hoặc \' \'.';
}

function explainNameError(message: string): ErrorInfo {
  const missing = message.match(/name '([^']+)' is not defined/)?.[1];
  let suggestionVi = 'Hãy kiểm tra lại chính tả tên biến hoặc tên hàm (Python phân biệt chữ HOA và chữ thường).';
  if (missing && CAPITALIZED_BUILTINS.has(missing)) {
    suggestionVi = `Tên hàm "${missing}" phải viết thường hoàn toàn là "${missing.toLowerCase()}()".`;
  } else if (missing && COMMON_MODULES.has(missing)) {
    suggestionVi = `Bạn dùng thư viện ${missing} nhưng chưa nạp. Thêm dòng "import ${missing}" ở đầu chương trình.`;
  } else if (missing) {
    suggestionVi = `Biến hoặc hàm "${missing}" chưa được khai báo trước khi sử dụng, hoặc bị gõ nhầm chính tả. Nếu đó là chữ muốn in ra, hãy đặt trong dấu nháy.`;
  }
  return {
    titleVi: '🏷️ Không tìm thấy tên biến/hàm (NameError)',
    explanationVi: missing
      ? `Python không nhận ra tên "${missing}" tại thời điểm chạy.`
      : 'Bạn đang dùng một tên biến hoặc hàm chưa được tạo ra trước đó.',
    suggestionVi,
  };
}

function explainTypeError(message: string): ErrorInfo {
  let suggestionVi = 'Kiểm tra lại kiểu dữ liệu (int, float, str, list) của các biến tham gia phép toán hoặc lời gọi hàm.';
  if (/can only concatenate|unsupported operand type|not supported between instances/.test(message)) {
    suggestionVi =
      'Hai vế của phép toán có kiểu không tương thích (ví dụ chuỗi str với số int). Hãy ép kiểu int(...), float(...), str(...) hoặc dùng f-string.';
  } else if (/not callable/.test(message)) {
    suggestionVi = 'Bạn đang đặt dấu () sau một biến thông thường, hoặc bạn đặt tên biến trùng với tên hàm (như list, sum, str).';
  } else if (/missing \d+ required positional argument|takes \d+ positional argument|takes from/.test(message)) {
    suggestionVi = 'Số đối số truyền vào khi gọi hàm không khớp với số tham số khai báo ở dòng def.';
  } else if (/'NoneType'/.test(message)) {
    suggestionVi = 'Biến đang là None. Thường do hàm quên return, hoặc viết ds = ds.append(...).';
  } else if (/not iterable/.test(message)) {
    suggestionVi = 'Chỉ lặp được trên range, list hoặc str. Muốn lặp n lần, hãy viết for i in range(n):.';
  } else if (/does not support item assignment/.test(message)) {
    suggestionVi = 'Xâu ký tự không sửa trực tiếp được từng ký tự. Hãy tạo xâu mới bằng cắt lát hoặc replace().';
  }
  return {
    titleVi: '🔀 Sai kiểu dữ liệu (TypeError)',
    explanationVi: 'Phép toán hoặc hàm đang nhận vào kiểu dữ liệu không phù hợp (thường gặp khi quên ép kiểu int() cho input()).',
    suggestionVi,
  };
}

function explain(type: string, message: string): ErrorInfo {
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
    case 'TabError':
      return {
        titleVi: '📐 Lỗi thụt đầu dòng (IndentationError)',
        explanationVi:
          'Trong Python, các câu lệnh nằm bên trong if, elif, else, for, while, def hoặc try/except bắt buộc phải thụt lề đều nhau.',
        suggestionVi: /unexpected indent/.test(message)
          ? 'Dòng này bị thụt vào dù không nằm trong khối lệnh nào. Hãy xóa khoảng trắng thừa ở đầu dòng.'
          : /unindent does not match/.test(message)
            ? 'Mức thụt lề của dòng này không khớp với khối nào phía trên. Hãy dùng đúng bội số của 4 dấu cách.'
            : 'Hãy dùng chuẩn 4 dấu cách (hoặc phím Tab) ở đầu mỗi dòng trong khối lệnh, không trộn lẫn Tab và dấu cách.',
      };
    case 'SyntaxError':
      return {
        titleVi: '🧩 Lỗi cú pháp (SyntaxError)',
        explanationVi: 'Python chưa hiểu được câu lệnh bạn viết vì thiếu ký tự hoặc sai quy tắc viết lệnh.',
        suggestionVi: explainSyntaxError(message),
      };
    case 'NameError':
      return explainNameError(message);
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
    case 'ValueError':
      if (/math domain error|nonnegative/.test(message)) {
        return {
          titleVi: '🔢 Giá trị ngoài miền xác định (ValueError)',
          explanationVi: 'Hàm toán học nhận một giá trị không hợp lệ, ví dụ math.sqrt() của số âm.',
          suggestionVi: 'Kiểm tra giá trị bằng if trước khi gọi hàm, ví dụ chỉ tính căn khi số đó >= 0.',
        };
      }
      if (/not in list/.test(message)) {
        return {
          titleVi: '🔢 Không tìm thấy phần tử (ValueError)',
          explanationVi: 'remove() hoặc index() được gọi với một giá trị không có trong danh sách.',
          suggestionVi: 'Kiểm tra trước bằng "if x in ds:" rồi mới xóa hoặc tìm.',
        };
      }
      return {
        titleVi: '🔢 Giá trị không đúng định dạng (ValueError)',
        explanationVi: 'Kiểu dữ liệu hợp lệ nhưng giá trị bên trong không chuyển đổi được (ví dụ int("abc")).',
        suggestionVi: /not enough values|too many values/.test(message)
          ? 'Số biến ở vế trái không khớp số giá trị nhận được. Kiểm tra dòng nhập có đủ số lượng hay không.'
          : 'Kiểm tra dữ liệu đầu vào hoặc dùng try ... except ValueError để xử lý an toàn.',
      };
    case 'TypeError':
      return explainTypeError(message);
    case 'IndexError':
      return {
        titleVi: '📏 Vượt quá chỉ số (IndexError)',
        explanationVi: 'Bạn đang truy cập vị trí không tồn tại trong list hoặc chuỗi str.',
        suggestionVi: 'Nhớ rằng danh sách có n phần tử chỉ đánh số từ 0 đến n - 1. Hãy kiểm tra bằng len(...).',
      };
    case 'KeyError':
      return {
        titleVi: '🗝️ Không có khóa này (KeyError)',
        explanationVi: 'Bạn đang lấy giá trị từ từ điển (dict) bằng một khóa không tồn tại.',
        suggestionVi: 'Kiểm tra bằng "if khoa in d:" hoặc dùng d.get(khoa).',
      };
    case 'ModuleNotFoundError':
    case 'ImportError':
      return {
        titleVi: '📚 Không nạp được thư viện (ImportError)',
        explanationVi: 'Tên thư viện hoặc tên hàm sau lệnh import không tồn tại, hoặc thư viện này không có sẵn trong trình duyệt.',
        suggestionVi: 'Kiểm tra chính tả tên thư viện, ví dụ "import math" hoặc "from random import randint".',
      };
    case 'EOFError':
      return {
        titleVi: '⌨️ Thiếu dữ liệu nhập input() (EOFError)',
        explanationVi: 'Chương trình gọi hàm input() nhiều lần hơn số dòng dữ liệu đã cung cấp.',
        suggestionVi: 'Ở Sân chơi Python, hãy nhập đủ mỗi lần input() trên một dòng trong ô "Dữ liệu nhập input()".',
      };
    case 'AttributeError':
      return {
        titleVi: '🧰 Sai phương thức đối tượng (AttributeError)',
        explanationVi: 'Kiểu dữ liệu hoặc thư viện này không có phương thức bạn vừa gọi (ví dụ gọi .append() trên chuỗi).',
        suggestionVi: 'Kiểm tra chính tả tên phương thức, và biến có đúng là list hoặc str hay không.',
      };
    case 'RecursionError':
      return {
        titleVi: '🌀 Hàm tự gọi lại mãi (RecursionError)',
        explanationVi: 'Một hàm gọi lại chính nó quá nhiều lần: thiếu điều kiện dừng, hoặc dữ liệu cần quá nhiều tầng gọi.',
        suggestionVi: 'Kiểm tra điều kiện dừng và tham số có tiến dần về nó không. Nếu đã đúng, hãy đổi sang vòng lặp với ngăn xếp.',
      };
    case 'FileNotFoundError':
      return {
        titleVi: '📂 Không tìm thấy tệp (FileNotFoundError)',
        explanationVi: 'Chương trình mở một tệp không tồn tại.',
        suggestionVi: 'Kiểm tra tên tệp đúng như đề bài, kể cả chữ hoa và phần mở rộng, ví dụ BAI1.INP.',
      };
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
    default:
      return {
        titleVi: '⚠️ Chương trình gặp lỗi khi chạy',
        explanationVi: 'Python đã dừng lại do gặp lỗi trong quá trình thực thi.',
        suggestionVi: 'Đọc dòng cuối của thông báo lỗi gốc và kiểm tra số dòng được báo lỗi.',
      };
  }
}

export function translateTracebackVi(rawText: string, knownLine?: number | null): TranslatedTraceback {
  const raw = String(rawText || '').trim();
  let { type, message } = parseLastLine(raw);
  if (/Maximum call stack size exceeded/i.test(raw)) type = 'RecursionError';
  if (type === 'TabError') type = 'IndentationError';

  return {
    exceptionType: type || 'RuntimeError',
    ...explain(type, message),
    lineNumber: knownLine ?? extractLineNumber(raw),
  };
}
