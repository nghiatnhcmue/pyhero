export interface TranslatedTraceback {
  exceptionType: string;
  titleVi: string;
  explanationVi: string;
  suggestionVi: string;
  lineNumber: number | null;
}

function extractLineNumber(raw: string): number | null {
  const matches = [...raw.matchAll(/line\s+(\d+)/gi)];
  if (matches.length === 0) return null;
  const last = matches[matches.length - 1];
  const n = Number(last[1]);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function translateTracebackVi(rawText: string): TranslatedTraceback {
  const raw = String(rawText || '').trim();
  const lineNumber = extractLineNumber(raw);

  if (/TimeoutError|chạy quá/i.test(raw)) {
    return {
      exceptionType: 'TimeoutError',
      titleVi: '⏱️ Chương trình chạy quá thời gian (3.5 giây)',
      explanationVi: 'Code của bạn có thể đang rơi vào vòng lặp vô hạn nên không thể tự kết thúc.',
      suggestionVi: 'Kiểm tra lại điều kiện vòng lặp while và chắc chắn biến đếm đã được tăng/giảm đúng hướng hoặc có lệnh break.',
      lineNumber,
    };
  }

  if (/IndentationError|TabError/i.test(raw)) {
    return {
      exceptionType: 'IndentationError',
      titleVi: '📐 Lỗi thụt đầu dòng (IndentationError)',
      explanationVi: 'Trong Python, các câu lệnh nằm bên trong if, elif, else, for, while, def hoặc try/except bắt buộc phải thụt lề đều nhau.',
      suggestionVi: 'Hãy dùng chuẩn 4 dấu cách (hoặc phím Tab) ở đầu mỗi dòng trong khối lệnh, không trộn lẫn Tab và dấu cách.',
      lineNumber,
    };
  }

  if (/SyntaxError/i.test(raw)) {
    let suggestionVi = 'Kiểm tra kỹ dấu hai chấm (:), dấu ngoặc đơn (), dấu ngoặc vuông [] và cặp dấu nháy " " hoặc \' \'.';
    if (/expected ':'/i.test(raw)) {
      suggestionVi = 'Bạn quên dấu hai chấm (:) ở cuối câu lệnh if, elif, else, for, while, def hoặc try/except.';
    } else if (/unterminated string literal|EOL while scanning string/i.test(raw)) {
      suggestionVi = 'Chuỗi ký tự chưa được đóng ngoặc kép (") hoặc nháy đơn (\') đúng cặp.';
    } else if (/cannot assign to expression|invalid syntax\. Maybe you meant '=='/i.test(raw)) {
      suggestionVi = 'Lưu ý phân biệt: dấu (=) dùng để gán giá trị, còn (==) dùng để so sánh bằng nhau trong điều kiện.';
    } else if (/was never closed|\'\)\' was never closed/i.test(raw)) {
      suggestionVi = 'Có dấu mở ngoặc ( hoặc [ nhưng chưa có dấu đóng ngoặc tương ứng.';
    }
    return {
      exceptionType: 'SyntaxError',
      titleVi: '🧩 Lỗi cú pháp (SyntaxError)',
      explanationVi: 'Python chưa hiểu được câu lệnh bạn viết vì thiếu ký tự hoặc sai quy tắc viết lệnh.',
      suggestionVi,
      lineNumber,
    };
  }

  if (/NameError/i.test(raw)) {
    const missing = raw.match(/name\s+'([^']+)'\s+is not defined/i)?.[1];
    let suggestionVi = 'Hãy kiểm tra lại chính tả tên biến hoặc tên hàm (Python phân biệt chữ HOA và chữ thường).';
    if (missing === 'Print' || missing === 'Input' || missing === 'Range' || missing === 'Len') {
      suggestionVi = `Tên hàm "${missing}" phải viết thường hoàn toàn là "${missing.toLowerCase()}()".`;
    } else if (missing) {
      suggestionVi = `Biến hoặc hàm "${missing}" chưa được khai báo trước khi sử dụng, hoặc bị gõ nhầm chính tả.`;
    }
    return {
      exceptionType: 'NameError',
      titleVi: '🏷️ Không tìm thấy tên biến/hàm (NameError)',
      explanationVi: missing
        ? `Python không nhận ra tên "${missing}" tại thời điểm chạy.`
        : 'Bạn đang dùng một tên biến hoặc hàm chưa được tạo ra trước đó.',
      suggestionVi,
      lineNumber,
    };
  }

  if (/ZeroDivisionError/i.test(raw)) {
    return {
      exceptionType: 'ZeroDivisionError',
      titleVi: '➗ Lỗi chia cho số 0 (ZeroDivisionError)',
      explanationVi: 'Trong toán học cũng như Python, phép chia (/), chia nguyên (//) hay chia dư (%) cho 0 đều không thực hiện được.',
      suggestionVi: 'Kiểm tra mẫu số khác 0 bằng if hoặc bọc trong try ... except ZeroDivisionError.',
      lineNumber,
    };
  }

  if (/ValueError/i.test(raw)) {
    return {
      exceptionType: 'ValueError',
      titleVi: '🔢 Giá trị không đúng định dạng (ValueError)',
      explanationVi: 'Kiểu dữ liệu hợp lệ nhưng giá trị bên trong không chuyển đổi được (ví dụ int("abc")).',
      suggestionVi: 'Kiểm tra dữ liệu đầu vào hoặc dùng try ... except ValueError để xử lý an toàn.',
      lineNumber,
    };
  }

  if (/TypeError/i.test(raw)) {
    let suggestionVi = 'Kiểm tra lại kiểu dữ liệu (int, float, str, list) của các biến tham gia phép toán hoặc lời gọi hàm.';
    if (/can only concatenate str/i.test(raw) || /unsupported operand type/i.test(raw)) {
      suggestionVi = 'Không thể cộng hoặc nhân trực tiếp hai kiểu dữ liệu không tương thích (ví dụ chuỗi str + số int). Hãy ép kiểu int(...), str(...) hoặc dùng f-string.';
    } else if (/not callable/i.test(raw)) {
      suggestionVi = 'Bạn đang đặt dấu () sau một biến thông thường, hoặc bạn đặt tên biến trùng với tên hàm (như list, sum, str).';
    }
    return {
      exceptionType: 'TypeError',
      titleVi: '🔀 Sai kiểu dữ liệu (TypeError)',
      explanationVi: 'Phép toán hoặc hàm đang nhận vào kiểu dữ liệu không phù hợp (thường gặp khi quên ép kiểu int() cho input()).',
      suggestionVi,
      lineNumber,
    };
  }

  if (/IndexError/i.test(raw)) {
    return {
      exceptionType: 'IndexError',
      titleVi: '📏 Vượt quá chỉ số danh sách (IndexError)',
      explanationVi: 'Bạn đang truy cập vị trí không tồn tại trong list hoặc chuỗi str.',
      suggestionVi: 'Nhớ rằng danh sách có n phần tử chỉ đánh số từ 0 đến n - 1. Hãy kiểm tra bằng len(...).',
      lineNumber,
    };
  }

  if (/EOFError/i.test(raw)) {
    return {
      exceptionType: 'EOFError',
      titleVi: '⌨️ Thiếu dữ liệu nhập input() (EOFError)',
      explanationVi: 'Chương trình gọi hàm input() nhiều lần hơn số dòng dữ liệu đã cung cấp.',
      suggestionVi: 'Ở Sân chơi Python, hãy nhập đủ mỗi lần input() trên một dòng trong ô "Dữ liệu đầu vào (stdin)".',
      lineNumber,
    };
  }

  if (/AttributeError/i.test(raw)) {
    return {
      exceptionType: 'AttributeError',
      titleVi: '🧰 Sai phương thức đối tượng (AttributeError)',
      explanationVi: 'Kiểu dữ liệu này không có phương thức bạn vừa gọi (ví dụ gọi .append() trên số hoặc chuỗi).',
      suggestionVi: 'Kiểm tra biến có đúng là list hoặc str hay không trước khi gọi phương thức.',
      lineNumber,
    };
  }

  return {
    exceptionType: 'RuntimeError',
    titleVi: '⚠️ Chương trình gặp lỗi khi chạy',
    explanationVi: 'Python đã dừng lại do gặp lỗi trong quá trình thực thi.',
    suggestionVi: 'Đọc dòng cuối của thông báo lỗi gốc bên trên và kiểm tra số dòng được báo lỗi.',
    lineNumber,
  };
}
