/**
 * Giải thích từng thông báo lỗi của Python bằng tiếng Việt, đoán đúng chỗ học sinh hay nhầm.
 * Có màn hình chỉ hiện suggestionVi nên câu đó phải tự đủ ý.
 */
export interface ErrorHint {
  explanationVi: string;
  suggestionVi: string;
}

const hint = (explanationVi: string, suggestionVi: string): ErrorHint => ({ explanationVi, suggestionVi });

/** Kiểm tra lần lượt, dùng luật khớp đầu tiên */
type Rule<T> = [pattern: RegExp, answer: (found: string[]) => T];

function firstMatch<T>(rules: Array<Rule<T>>, message: string): T | null {
  for (const [pattern, answer] of rules) {
    const found = message.match(pattern);
    if (found) return answer(found);
  }
  return null;
}

/** Khác nhau đúng một lỗi gõ: sai, thừa, thiếu một chữ hoặc đảo hai chữ liền nhau */
function isTypoOf(typed: string, word: string): boolean {
  if (typed === word || Math.abs(typed.length - word.length) > 1) return false;
  let i = 0;
  while (i < word.length && typed[i] === word[i]) i++;
  const rest = (text: string, from: number) => text.slice(from);
  return (
    rest(typed, i + 1) === rest(word, i + 1) ||
    rest(typed, i + 1) === rest(word, i) ||
    rest(typed, i) === rest(word, i + 1) ||
    (typed[i] === word[i + 1] && typed[i + 1] === word[i] && rest(typed, i + 2) === rest(word, i + 2))
  );
}

const TYPE_NAMES: Record<string, string> = {
  str: 'xâu ký tự (str)',
  int: 'số nguyên (int)',
  float: 'số thực (float)',
  bool: 'giá trị True/False (bool)',
  list: 'danh sách (list)',
  tuple: 'bộ giá trị (tuple)',
  dict: 'từ điển (dict)',
  set: 'tập hợp (set)',
  NoneType: 'None',
  function: 'một hàm',
  method: 'một hàm',
  type: 'một hàm',
  builtin_function_or_method: 'một hàm',
};
const typeName = (type: string): string => TYPE_NAMES[type] ?? `kiểu ${type}`;
const isNumberType = (type: string): boolean => type === 'int' || type === 'float' || type === 'bool';

const INPUT_IS_TEXT = 'Dữ liệu từ input() luôn là xâu ký tự. Đổi ra số trước khi tính, ví dụ n = int(input()).';
const USE_FLOOR_DIVISION = 'Phép chia / luôn cho số thực. Dùng // để được số nguyên, hoặc đổi bằng int(...).';
const NONE_HINT = hint(
  'Có một biến hoặc một lời gọi hàm đang cho None, nghĩa là không có giá trị.',
  'Thường do viết a = a.sort() hoặc a = a.append(x). Các lệnh này sửa thẳng danh sách rồi trả về None, nên chỉ viết a.sort(). Nếu đây là hàm bạn tự viết thì xem lại lệnh return.',
);

// ===== SyntaxError =====

const KEYWORDS =
  'and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield';
const CLOSING: Record<string, string> = { '(': ')', '[': ']', '{': '}' };
const NO_BRACES = 'Python không dùng ngoặc nhọn { } để gom lệnh. Đặt dấu hai chấm ở cuối dòng rồi thụt các lệnh bên trong vào 4 dấu cách.';

const COMPARE_WITH_TWO = 'Một dấu = để gán giá trị, hai dấu == để so sánh bằng nhau. Trong điều kiện phải dùng ==.';
const NAME = '[\\p{L}_][\\p{L}\\p{M}\\p{N}_]*';

/** Thông báo nói về chính các ký tự, dòng code lúc này chưa tách đúng được */
const CHARACTER_RULES: Array<Rule<string>> = [
  [/invalid non-printable character/, () => 'Dòng này có dấu cách lạ, thường do chép từ Word hay trang web. Xóa hết dấu cách trong dòng rồi gõ lại.'],
  [/invalid character '([“”„‟″‘’‚‛′])'/, ([, sign]) => `Dấu nháy cong ${sign} không dùng được trong code, thường do chép từ Word. Xóa rồi gõ lại dấu nháy thẳng: "..." hoặc '...'.`],
  [/invalid character '([–—−])'/, ([, sign]) => `Dấu ${sign} này không phải dấu trừ. Xóa rồi gõ lại bằng phím - trên bàn phím.`],
  [/invalid character '([×÷])'/, () => 'Trong Python, nhân viết là *, chia viết là /.'],
  [/invalid character '([≤≥≠])'/, () => 'Python viết so sánh bằng <=, >=, != chứ không dùng các dấu ≤ ≥ ≠.'],
  [/invalid character '(.+?)' \(U\+/, ([, sign]) => `Dòng này có ký tự lạ ${sign}. Xóa đi rồi gõ lại bằng bàn phím.`],
  [/unterminated triple-quoted/, () => 'Xâu mở bằng ba dấu nháy thì cũng phải đóng bằng ba dấu nháy.'],
  [/unterminated/, () => 'Xâu ký tự chưa được đóng nháy. Mở bằng " thì đóng bằng ", mở bằng \' thì đóng bằng \', và phải nằm trên cùng một dòng.'],
];

/** Cách viết của ngôn ngữ khác: Python thường báo một lỗi chẳng liên quan */
const OTHER_LANGUAGE_RULES: Array<Rule<string>> = [
  [/^(else\s+if|elseif)\b/, ([, word]) => `Python viết ${word} thành elif.`],
  [
    /^(?:int|float|double|long|string|String|char|bool|boolean|auto|var|let|const)\s+(\w+)\s*(?:=|;|,|\[|$)/,
    ([, name]) => `Python không ghi kiểu dữ liệu trước tên biến. Viết thẳng ${name} = giá trị.`,
  ],
  [/^(function|void|procedure)\s+(\w+)/, ([, word, name]) => `Python tạo hàm bằng def, không dùng ${word}. Viết def ${name}():`],
  [/^for\s*\(.*;/, () => 'Vòng lặp for của Python là for i in range(n): chứ không có ba phần ngăn nhau bằng dấu chấm phẩy.'],
  [/^for\s+(\w+)\s*=/, ([, name]) => `Python viết vòng lặp for theo kiểu for ${name} in range(1, 6): để ${name} chạy từ 1 tới 5.`],
  [/^switch\b/, () => 'Python không có switch. Dùng if, elif, else.'],
  [/^do\s*[:{]?$/, () => 'Python không có do. Dùng while True: rồi gọi break khi đủ điều kiện dừng.'],
  [/^(if|elif|else|for|while|def)\b.*\{$/, () => NO_BRACES],
  [/^(for|while|if|elif)\b.*\s(do|then)\s*:?$/, ([, , word]) => `Python không dùng chữ ${word}. Kết thúc dòng bằng dấu hai chấm (:) là đủ.`],
  [/^\w+\s*:=/, () => 'Python gán giá trị bằng dấu =, không dùng :=.'],
  [/^(\w+)\s*(\+\+|--)/, ([, name, sign]) => `Python không có ${sign}. Viết ${name} ${sign[0]}= 1.`],
  [/&&|\|\|/, () => 'Python dùng chữ and thay cho &&, chữ or thay cho ||.'],
  [/(^|[\s(])!(?!=)/, () => 'Python dùng chữ not thay cho dấu !.'],
  [/<>/, () => 'Python viết "khác nhau" là !=, không dùng <>.'],
  [/===/, () => 'So sánh bằng nhau chỉ cần hai dấu ==.'],
  [/[\w)]\s+(mod|div)\s+[\w(]/, () => 'Python viết chia lấy dư là %, chia lấy phần nguyên là //.'],
];

const SYNTAX_RULES: Array<Rule<string>> = [
  [/'([([{])' was never closed/, ([, open]) => `Dấu ${open} ở dòng này chưa có dấu ${CLOSING[open]} đóng lại. Đếm lại các cặp ngoặc.`],
  [/unmatched '}'/, () => NO_BRACES],
  [/unmatched '(.)'/, ([, sign]) => `Dòng này thừa một dấu ${sign}. Đếm lại các cặp ngoặc.`],
  [/closing parenthesis '(.)' does not match opening parenthesis '(.)'/, ([, close, open]) => `Mở bằng dấu ${open} thì phải đóng bằng dấu ${CLOSING[open]}, không phải dấu ${close}.`],
  [/invalid decimal literal/, () => 'Tên biến không được bắt đầu bằng chữ số, viết lop10 thay cho 10lop. Còn phép nhân phải có dấu *, viết 2 * a thay cho 2a.'],
  [/leading zeros in decimal/, () => 'Số nguyên không viết số 0 ở đầu. Viết 7 thay cho 07.'],
  [/Missing parentheses in call to 'print'/, () => 'Nội dung cần in phải nằm trong ngoặc tròn: print("Xin chào").'],
  [/cannot assign to function call/, () => 'Bên trái dấu = phải là tên biến, lời gọi hàm đặt bên phải: n = int(input()). Nếu muốn so sánh thì dùng ==.'],
  [/cannot assign to (literal|True|False|None)/, () => 'Không gán giá trị cho một số, một xâu hay True, False, None được. Bên trái dấu = phải là tên biến.'],
  [/cannot assign to expression/, () => 'Bên trái dấu = phải là một tên biến, không chứa dấu trừ (-) hay phép tính. Nếu muốn so sánh thì dùng ==.'],
  [/Maybe you meant '=='/, () => COMPARE_WITH_TWO],
  [/'return' outside function/, () => 'Lệnh return chỉ dùng được bên trong hàm def. Xem lại thụt lề của dòng return.'],
  [/'(break|continue)'/, () => 'Lệnh break và continue chỉ dùng được bên trong vòng lặp for hoặc while. Xem lại thụt lề của dòng này.'],
  [/f-string/, () => 'Trong f-string, mỗi dấu { cần một dấu } đóng lại, ở giữa là một biến hoặc một phép tính.'],
  [/Perhaps you forgot a comma/, () => 'Thiếu dấu phẩy giữa hai giá trị, hoặc thiếu dấu nháy quanh chữ cần in. Viết đúng là print("Tổng là", x).'],
  [/expected 'except' or 'finally'/, () => 'Khối try phải có except đi kèm, viết thẳng cột với try. Mọi lệnh ở giữa phải thụt vào.'],
  [/expected 'else' after 'if'/, () => 'if đặt giữa dòng thì phải có cả else: x = 1 if a > b else 2. Không cần else thì viết if ở đầu dòng.'],
  [/positional argument follows keyword argument/, () => 'Phần có tên như sep=" " hay end="" phải đứng sau cùng trong ngoặc của print().'],
];

/** Python chỉ báo "invalid syntax" thì nhìn vào chính dòng code mà đoán */
const CODE_RULES: Array<Rule<string>> = [
  [/^(from\s+\S+\s+)?import$/, () => 'Sau import phải có tên, ví dụ import math hoặc from math import sqrt.'],
  [/=>|=</, () => 'Dấu = luôn đứng sau: viết >= và <=.'],
  [/([<>=!])\s+=/, ([, sign]) => `Dấu ${sign}= phải viết liền, không có dấu cách ở giữa.`],
  [/\b(and|or)\s*[<>=!]/, ([, word]) => `Mỗi bên của ${word} phải là một phép so sánh đủ hai vế, ví dụ x > 3 ${word} x < 9.`],
  [/\d\.\d+\.\d/, () => 'Số không viết dấu chấm ngăn hàng nghìn. Viết liền 1000000, hoặc 1_000_000 cho dễ đọc.'],
  [/^(if|elif|while)\s*:/, ([, word]) => `Sau ${word} phải có điều kiện, ví dụ ${word} x > 0:`],
  [/^for\s+(\w+)\s+(?!in\b)/, ([, name]) => `Vòng lặp for cần chữ in: for ${name} in range(n):`],
  [
    /^(else|elif|except|finally)\b/,
    ([, word]) => {
      const opener = word === 'else' || word === 'elif' ? 'if' : 'try';
      return `Dòng ${word} phải thẳng cột với ${opener} của nó. Nếu ngay trước nó có một lệnh không thụt lề thì khối ${opener} đã kết thúc, ${word} không còn ${opener} nào để đi cùng.`;
    },
  ],
  [new RegExp(`^(${KEYWORDS})\\s*=`), ([, word]) => `"${word}" là từ khóa của Python nên không dùng làm tên biến được. Đổi sang tên khác.`],
  [/^(for|while|if|elif|def|class)\b[^:]*$/, ([, word]) => `Thiếu dấu hai chấm (:) ở cuối phần ${word}. Các lệnh bên trong viết ở dòng dưới và thụt vào 4 dấu cách.`],
  [
    new RegExp(`^(?!(?:${KEYWORDS})\\s)(${NAME})\\s+([\\p{L}\\p{M}\\p{N}_]+)\\s*=(?!=)`, 'u'),
    ([, first, second]) => `Tên biến không được có dấu cách. Nối lại bằng dấu gạch dưới: ${first}_${second}.`,
  ],
  [/=\s*$/, () => 'Thiếu giá trị ở bên phải dấu =.'],
  [/\)\s*[A-Za-z_]\w*\s*[(=]/, () => 'Hai lệnh đang nằm trên cùng một dòng. Viết mỗi lệnh trên một dòng riêng.'],
];

/** Từ khóa đứng đầu dòng bị gõ nhầm, ví dụ esle hay whlie */
function keywordTypo(bare: string): string | null {
  const typed = bare.match(/^([a-z]+)(?:\s+[\w"'([]|\s*:)/)?.[1];
  const words = / import\b/.test(bare) ? ['from'] : ['if', 'elif', 'else', 'for', 'while', 'def', 'return', 'import', 'try', 'except'];
  const word = typed && words.find((w) => isTypoOf(typed, w));
  return word ? `Có phải bạn muốn viết "${word}" không? Kiểm tra lại chính tả của "${typed}".` : null;
}

/** code là dòng bị báo lỗi, để trống nếu không biết */
export function syntaxHint(message: string, code: string): string {
  if (/unterminated string/.test(message) && /'[^'"]*[a-z]'[a-z]/i.test(code)) {
    return 'Dấu \' trong chữ làm xâu kết thúc sớm. Bọc xâu bằng dấu nháy kép: "It\'s me".';
  }
  // Chữ nằm trong nháy và ghi chú không phải là lệnh
  const bare = code.replace(/"[^"]*"|'[^']*'/g, '""').replace(/#.*$/, '').trim();
  const known = firstMatch(CHARACTER_RULES, message) ?? firstMatch(OTHER_LANGUAGE_RULES, bare);
  if (known) return known;
  if (/expected ':'/.test(message)) {
    if (/^else\s+[^:\s]/.test(bare)) return 'else không đi kèm điều kiện. Muốn xét thêm điều kiện thì dùng elif.';
    const word = bare.match(/^(if|elif|else|for|while|def|try|except|finally|with|class)\b/)?.[1];
    return word
      ? `Thiếu dấu hai chấm (:) ở cuối dòng ${word}.`
      : 'Thiếu dấu hai chấm (:) ở cuối dòng if, elif, else, for, while, def, try hoặc except.';
  }
  if (/expected '\('/.test(message) && /^def\b/.test(bare)) {
    return 'Sau tên hàm phải có ngoặc tròn, kể cả khi hàm không nhận gì: def f():';
  }
  if (/Maybe you meant '=='/.test(message) && /^(if|elif|while)\b/.test(bare)) return COMPARE_WITH_TWO;
  return (
    firstMatch(SYNTAX_RULES, message) ??
    firstMatch(CODE_RULES, bare) ??
    keywordTypo(bare) ??
    'Xem kỹ dòng này và dòng ngay trên nó: dấu hai chấm (:), các cặp ngoặc, các cặp dấu nháy, và dấu phép tính có bị thiếu không.'
  );
}

export function indentHint(message: string): string {
  return (
    firstMatch<string>(
      [
        [/inconsistent use of tabs/, () => 'Dòng này trộn phím Tab với dấu cách. Xóa phần thụt lề rồi gõ lại bằng 4 dấu cách.'],
        [/unexpected indent/, () => 'Dòng này thụt vào dù không nằm trong khối lệnh nào. Xóa dấu cách thừa ở đầu dòng.'],
        [/unindent does not match/, () => 'Mức thụt lề của dòng này không khớp với dòng nào phía trên. Mỗi mức thụt vào đúng 4 dấu cách.'],
        [
          /expected an indented block after (?:'(\w+)'|(class)|function)/,
          ([, word, cls]) => `Sau dòng ${word ?? cls ?? 'def'} phải có ít nhất một lệnh thụt vào 4 dấu cách. Chưa biết viết gì thì để tạm lệnh pass.`,
        ],
      ],
      message,
    ) ?? 'Các lệnh nằm trong if, for, while, def phải thụt vào 4 dấu cách và thẳng cột với nhau.'
  );
}

// ===== NameError =====

const CAPITALIZED_BUILTINS = ['print', 'input', 'range', 'len', 'int', 'float', 'str', 'sum', 'max', 'min', 'list', 'sorted'];
const MODULES = ['math', 'random', 'sys', 'heapq', 'itertools', 'collections', 'functools', 'time', 'datetime', 'copy', 'os', 'string'];
/** Hàm nằm trong thư viện mà học sinh hay dùng khi chưa import */
const HOME_OF: Record<string, string> = Object.fromEntries(
  Object.entries({
    math: 'sqrt pi gcd lcm ceil floor factorial isqrt log log10 log2 sin cos tan hypot comb perm',
    random: 'randint choice shuffle uniform randrange',
    collections: 'deque Counter defaultdict OrderedDict',
    heapq: 'heappush heappop heapify',
    bisect: 'bisect_left bisect_right insort',
    itertools: 'permutations combinations accumulate',
    functools: 'lru_cache reduce',
  }).flatMap(([home, names]) => names.split(' ').map((name) => [name, home])),
);
const FROM_OTHER_LANGUAGES: Record<string, string> = {
  cout: 'Python in ra màn hình bằng print(...), không dùng cout.',
  printf: 'Python in ra màn hình bằng print(...), không dùng printf.',
  writeln: 'Python in ra màn hình bằng print(...), không dùng writeln.',
  write: 'Python in ra màn hình bằng print(...).',
  echo: 'Python in ra màn hình bằng print(...).',
  console: 'Python in ra màn hình bằng print(...).',
  cin: 'Python đọc dữ liệu bằng input(), không dùng cin.',
  scanf: 'Python đọc dữ liệu bằng input(), không dùng scanf.',
  readln: 'Python đọc dữ liệu bằng input(), không dùng readln.',
  switch: 'Python không có switch. Dùng if, elif, else.',
  begin: 'Python không dùng begin, end. Các lệnh trong một khối thụt vào 4 dấu cách.',
  null: 'Python viết None thay cho null.',
  NULL: 'Python viết None thay cho NULL.',
  elseif: 'Python viết elif, không viết elseif.',
  true: 'Python viết hoa chữ đầu: True.',
  false: 'Python viết hoa chữ đầu: False.',
  none: 'Python viết hoa chữ đầu: None.',
};

/** Tên mà chính Python đoán là học sinh muốn viết */
const guessOf = (message: string): string | undefined => message.match(/Did you mean: '([^']+)'/)?.[1];

export function nameHint(message: string): ErrorHint {
  const name = message.match(/name '([^']+)' is not defined/)?.[1];
  if (!name) {
    return hint('Bạn đang dùng một tên biến hoặc tên hàm chưa có.', 'Kiểm tra lại chính tả của tên. Python phân biệt chữ hoa với chữ thường.');
  }
  const lower = name.toLowerCase();
  const guess = guessOf(message);
  const advice = (): string => {
    if (Object.hasOwn(FROM_OTHER_LANGUAGES, name)) return FROM_OTHER_LANGUAGES[name];
    if (name !== lower && CAPITALIZED_BUILTINS.includes(lower)) return `Tên hàm phải viết thường hết: ${lower}().`;
    if (MODULES.includes(name) || /forget to import/.test(message)) {
      return `Bạn dùng thư viện ${name} mà chưa nạp. Thêm dòng import ${name} ở đầu chương trình.`;
    }
    if (Object.hasOwn(HOME_OF, name)) {
      return `${name} nằm trong thư viện ${HOME_OF[name]}. Thêm dòng from ${HOME_OF[name]} import ${name} ở đầu chương trình.`;
    }
    if (guess && guess.toLowerCase() === lower) {
      return `Có phải bạn muốn viết "${guess}" không? Python phân biệt chữ hoa với chữ thường.`;
    }
    if (guess) return `Có phải bạn muốn viết "${guess}" không? Kiểm tra lại chính tả.`;
    return `Gán giá trị cho "${name}" trước khi dùng, hoặc kiểm tra lại chính tả. Nếu đó là chữ muốn in ra thì đặt trong dấu nháy.`;
  };
  return hint(`Python không biết "${name}" là gì ở thời điểm chạy tới dòng này.`, advice());
}

// ===== ValueError =====

const shorten = (text: string): string => (text.length > 30 ? `${text.slice(0, 30)}…` : text);

/** Xâu đưa vào int() hoặc float() không đổi ra số được */
function notANumber(text: string, fn: string, base = 10): ErrorHint {
  const shown = `"${shorten(text)}"`;
  if (base !== 10) {
    return hint(
      `${shown} không phải là số viết trong hệ ${base}.`,
      base < 10
        ? `Số trong hệ ${base} chỉ gồm các chữ số ${base === 2 ? '0 và 1' : `từ 0 đến ${base - 1}`}.`
        : `Số trong hệ ${base} chỉ gồm các chữ số từ 0 đến 9 và các chữ cái từ A đến ${(base - 1).toString(base).toUpperCase()}.`,
    );
  }
  const parts = text.trim().split(/\s+/);
  if (!text.trim()) {
    return hint(
      `${fn}() nhận được một dòng trống nên không có gì để đổi ra số.`,
      'Chương trình đọc phải một dòng dữ liệu trống. Xem dữ liệu nhập có dòng trống không, hoặc bạn có gọi thừa input() không.',
    );
  }
  if (parts.length > 1 && parts.every((p) => /^[+-]?\d+(\.\d*)?$/.test(p))) {
    const kind = parts.some((p) => p.includes('.')) ? 'float' : 'int';
    const code =
      parts.length <= 3
        ? `${['a', 'b', 'c'].slice(0, parts.length).join(', ')} = map(${kind}, input().split())`
        : `a = list(map(${kind}, input().split()))`;
    return hint(`${fn}() mỗi lần chỉ đổi được một số, không đổi được cả dòng có nhiều số.`, `Dữ liệu ${shown} có ${parts.length} số. Viết ${code} để tách ra rồi đổi từng số.`);
  }
  if (/^[+-]?\d+\.\d*$/.test(text.trim())) {
    return hint(`${shown} là số thực, ${fn}() không đổi được xâu có dấu chấm.`, 'Dữ liệu là số thực thì đọc bằng float(input()). Muốn bỏ phần lẻ thì viết int(float(input())).');
  }
  if (/^[\d\s.,+-]+$/.test(text) && text.includes(',')) {
    return hint(`Python không hiểu dấu phẩy trong ${shown}.`, 'Số thực viết bằng dấu chấm: 3.5. Nếu đây là nhiều số cách nhau bằng dấu phẩy thì tách bằng split(",").');
  }
  return hint(`${shown} không phải là số nên ${fn}() không đổi được.`, `Xem lại giá trị đưa vào ${fn}(). Nếu người dùng có thể gõ sai thì đặt trong khối try và except ValueError.`);
}

const VALUE_RULES: Array<Rule<ErrorHint & { titleVi?: string }>> = [
  [
    /^(?:invalid literal for (int)\(\) with base (\d+)|could not convert string to (float)): (['"])([\s\S]*)\4$/,
    ([, int, base = '10', float, , text]) => ({ titleVi: 'Không đổi ra số được', ...notANumber(text, int ?? float, Number(base)) }),
  ],
  [
    /not enough values to unpack \(expected (?:at least )?(\d+), got (\d+)\)/,
    ([, want, got]) => ({
      titleVi: 'Thiếu giá trị để gán',
      ...hint(
        `Bên trái dấu = có ${want} biến nhưng bên phải chỉ có ${got} giá trị.`,
        `Cần ${want} giá trị mà chỉ có ${got}. Nếu đang đọc dữ liệu, xem các số nằm trên cùng một dòng hay mỗi số một dòng.`,
      ),
    }),
  ],
  [
    /too many values to unpack \(expected (\d+)/,
    ([, want]) => ({
      titleVi: 'Thừa giá trị để gán',
      ...hint(
        `Bên trái dấu = có ${want} biến nhưng bên phải có nhiều giá trị hơn.`,
        'Thêm biến cho đủ, hoặc nhận cả dãy vào một danh sách bằng a = list(map(int, input().split())).',
      ),
    }),
  ],
  [
    /math domain error|nonnegative|expected a positive/,
    () => ({
      titleVi: 'Giá trị ngoài miền xác định',
      ...hint('Hàm toán học nhận một giá trị không hợp lệ, ví dụ math.sqrt() của số âm.', 'Kiểm tra giá trị bằng if trước khi gọi hàm, ví dụ chỉ tính căn khi số đó >= 0.'),
    }),
  ],
  [
    /not in (list|tuple|deque)/,
    () => ({
      titleVi: 'Không tìm thấy phần tử',
      ...hint('remove() hoặc index() được gọi với một giá trị không có trong danh sách.', 'Kiểm tra trước bằng if x in a: rồi mới xóa hoặc tìm.'),
    }),
  ],
  [
    /substring not found/,
    () => ({
      titleVi: 'Không tìm thấy xâu con',
      ...hint('index() không tìm thấy xâu con này trong xâu.', 'Dùng find() thay cho index(): không thấy thì find() trả về -1 chứ không báo lỗi.'),
    }),
  ],
  [
    /(max|min)\(\).*empty/,
    ([, fn]) => ({
      titleVi: 'Danh sách rỗng',
      ...hint(`Danh sách không có phần tử nào nên ${fn}() không có kết quả.`, `Kiểm tra danh sách có phần tử rồi mới gọi ${fn}(), hoặc viết ${fn}(a, default=0).`),
    }),
  ],
  [/range\(\) arg 3 must not be zero/, () => hint('Bước nhảy của range() không được bằng 0.', 'Bước nhảy của range() là 1 khi đếm lên, -1 khi đếm lùi, không được là 0.')],
  [/empty range/, () => hint('randint(a, b) cần a nhỏ hơn hoặc bằng b.', 'Hai số đưa vào randint(a, b) bị ngược. Số nhỏ đặt trước, số lớn đặt sau.')],
  [/empty separator/, () => hint('split() không tách được bằng một xâu rỗng.', 'Muốn tách xâu ra từng ký tự thì viết list(s).')],
  [
    /Exceeds the limit .* for integer string conversion/,
    () => hint('Số này có quá nhiều chữ số nên Python không đổi qua lại với xâu ký tự.', 'Thêm hai dòng import sys và sys.set_int_max_str_digits(0) ở đầu chương trình để bỏ giới hạn số chữ số.'),
  ],
  [/closed file/, () => hint('Tệp đã đóng mà chương trình còn đọc hoặc ghi.', 'Đặt mọi lệnh đọc, ghi vào trong khối with open(...), hoặc gọi close() ở cuối cùng.')],
  [/invalid mode/, () => hint('Kiểu mở tệp không đúng.', 'Mở tệp bằng "r" để đọc, "w" để ghi mới, "a" để ghi thêm vào cuối.')],
];

export const valueHint = (message: string): ErrorHint & { titleVi?: string } =>
  firstMatch(VALUE_RULES, message) ??
  hint('Kiểu dữ liệu đúng nhưng giá trị này thì không dùng được.', 'In biến ra bằng print() ngay trước dòng này để xem nó đang chứa gì.');

// ===== TypeError =====

/** Hàm có sẵn bị đưa vào sai số lượng giá trị */
const CALL_HINTS: Record<string, string> = {
  input: 'input() chỉ nhận một câu nhắc. Muốn ghép thêm biến thì dùng f-string: input(f"Số thứ {i}: ").',
  sum: 'sum() nhận một danh sách. Viết sum([a, b, c]) hoặc a + b + c.',
  append: 'append() mỗi lần thêm một phần tử. Muốn thêm nhiều phần tử thì dùng a.extend([...]).',
  len: 'len() nhận đúng một danh sách hoặc một xâu ký tự.',
  int: 'int() mỗi lần đổi một giá trị. Nhiều số thì dùng map(int, input().split()).',
  range: 'range() nhận từ 1 tới 3 số nguyên: range(n), range(a, b), range(a, b, bước).',
};

const TYPE_RULES: Array<Rule<ErrorHint>> = [
  [/'?NoneType'?/, () => NONE_HINT],
  [
    /'(\w+)' object cannot be interpreted as an integer/,
    ([, type]) =>
      hint(
        `Chỗ này cần số nguyên, ví dụ trong range(), nhưng nhận được ${typeName(type)}.`,
        type === 'str' ? INPUT_IS_TEXT : type === 'float' ? USE_FLOOR_DIVISION : 'Muốn lặp theo vị trí trong danh sách thì viết range(len(a)).',
      ),
  ],
  [
    /indices must be integers.*?(?:, not '?(\w+)'?)?$/,
    ([, type]) =>
      hint(
        `Vị trí trong ngoặc vuông phải là số nguyên${type ? `, nhưng bạn đưa vào ${typeName(type)}` : ''}.`,
        type === 'tuple'
          ? 'Bảng hai chiều viết a[i][j], không viết a[i, j].'
          : type === 'str' || type === 'list'
            ? 'Đổi vị trí ra số bằng int(...). Nếu đang lặp for x in a thì x đã là phần tử, dùng thẳng x thay cho a[x].'
            : USE_FLOOR_DIVISION,
      ),
  ],
  [
    /can't multiply sequence by non-int of type '(\w+)'/,
    ([, type]) =>
      type === 'str'
        ? hint('Hai xâu ký tự không nhân với nhau được.', INPUT_IS_TEXT)
        : hint('Xâu ký tự và danh sách chỉ nhân được với số nguyên.', 'Muốn tính toán thì đổi xâu ra số bằng float(...). Muốn lặp lại xâu thì nhân với một số nguyên.'),
  ],
  [
    /object of type '(\w+)' has no len\(\)/,
    ([, type]) =>
      hint(
        `len() đếm phần tử của danh sách hoặc ký tự của xâu, không dùng được cho ${typeName(type)}.`,
        isNumberType(type) ? 'len() không dùng cho số. Muốn đếm số chữ số của n thì viết len(str(n)).' : 'Đổi ra danh sách trước rồi đếm: len(list(...)).',
      ),
  ],
  [
    /'(?:builtin_function_or_method|function|method|type)' object is not subscriptable/,
    () => hint('Có ngoặc vuông [ ] ngay sau tên một hàm.', 'Gọi hàm bằng ngoặc tròn, ví dụ len(a), a.append(5).'),
  ],
  [
    /'(\w+)' object is not subscriptable/,
    ([, type]) =>
      hint(
        `Biến này là ${typeName(type)}, không lấy phần tử bằng [ ] được.`,
        isNumberType(type)
          ? 'Xem lại biến có đúng là danh sách hay xâu ký tự không. Muốn lấy từng chữ số của n thì đổi ra xâu trước: str(n)[0].'
          : 'Đổi ra danh sách trước rồi lấy theo vị trí: list(...)[0].',
      ),
  ],
  [
    /can only concatenate (str|list|tuple) \(not "([\w.]+)"\)/,
    ([, left, right]) =>
      left === 'str'
        ? hint(
            `Dấu + không nối được xâu ký tự (str) với ${typeName(right)}.`,
            'Muốn in ra thì dùng dấu phẩy hoặc f-string: print("Tuổi:", x). Muốn cộng hai số thì đổi xâu ra số bằng int(...).',
          )
        : hint(`Dấu + chỉ nối ${typeName(left)} với ${typeName(left)}.`, 'Muốn thêm một phần tử vào danh sách thì viết a.append(x).'),
  ],
  [
    /unsupported operand type\(s\) for (.+?): '([\w.]+)' and '([\w.]+)'/,
    ([, sign, left, right]) => {
      const types = [left, right];
      const isFunction = (type: string) => typeName(type) === 'một hàm';
      return hint(
        `Không làm được phép ${sign.split(' ')[0]} với ${typeName(left)} và ${typeName(right)}.`,
        types.some(isFunction)
          ? 'Sau tên hàm phải có ngoặc tròn thì hàm mới chạy, ví dụ sum(a) / 2.'
          : types.includes('str')
            ? INPUT_IS_TEXT
            : types.includes('list')
              ? 'Không tính thẳng trên cả danh sách được. Dùng sum(a), len(a), hoặc lặp qua từng phần tử.'
              : 'Xem kiểu của hai biến bằng print(type(x)), rồi đổi về cùng một kiểu số.',
      );
    },
  ],
  [
    /'(.+?)' not supported between instances of '([\w.]+)' and '([\w.]+)'/,
    ([, sign, left, right]) =>
      hint(
        `Không so sánh được ${typeName(left)} với ${typeName(right)} bằng dấu ${sign}.`,
        left === 'list' || right === 'list'
          ? 'So sánh từng phần tử, ví dụ a[i] > 5, chứ không so sánh cả danh sách.'
          : left === 'str' || right === 'str'
            ? 'Dữ liệu từ input() luôn là xâu ký tự. Đổi ra số trước khi so sánh, ví dụ n = int(input()).'
            : 'Hai vế phải cùng kiểu thì mới so sánh lớn bé được.',
      ),
  ],
  [/'module' object is not callable/, () => hint('Bạn gọi tên thư viện như gọi một hàm.', 'Viết tên hàm sau dấu chấm, ví dụ random.randint(1, 6).')],
  [
    /'(\w+)' object is not callable/,
    ([, type]) =>
      isNumberType(type)
        ? hint(
            'Có ngoặc tròn ( ) ngay sau một số hoặc một biến chứa số.',
            'Phép nhân phải có dấu *, ví dụ 2 * (a + b). Nếu đó là tên hàm như max, sum thì bạn đã đặt tên biến trùng tên hàm, hãy đổi tên biến.',
          )
        : hint(
            `Có ngoặc tròn ( ) ngay sau ${typeName(type)}.`,
            `${type === 'str' ? 'Có thể thiếu dấu phẩy trước dấu ngoặc, viết đúng là print("Tổng là", (a + b)).' : 'Lấy phần tử bằng ngoặc vuông: a[0].'} Nếu đó là tên hàm như list, str, sum thì bạn đã đặt tên biến trùng tên hàm, hãy đổi tên biến.`,
          ),
  ],
  [
    /(\w+)\(\) missing \d+ required (?:positional|keyword-only) arguments?: (.+)/,
    ([, fn, names]) => {
      const missing = names.replace(/'/g, '').replace(/,? and /, ' và ');
      return hint(`Gọi ${fn}() mà còn thiếu giá trị cho ${missing}.`, `Đưa đủ giá trị khi gọi ${fn}(), còn thiếu ${missing}. Thứ tự giống ở dòng def.`);
    },
  ],
  [/^input\(\) takes/, () => hint('Số giá trị đưa vào input() không đúng.', CALL_HINTS.input)],
  [/can't convert non-string with explicit base/, () => hint('int() có hệ đếm đi kèm thì chỉ nhận xâu ký tự.', 'Đổi ra xâu trước: int(str(n), 2).')],
  [
    /(\w+)\(\) takes (?:from \d+ to )?(\d+) positional arguments? but (\d+)/,
    ([, fn, want, got]) =>
      hint(
        want === '0' ? `Hàm ${fn}() không nhận giá trị nào nhưng bạn đưa vào ${got}.` : `Hàm ${fn}() nhận ${want} giá trị nhưng bạn đưa vào ${got}.`,
        `Gọi ${fn}() với đúng số giá trị ở dòng def, hoặc thêm tham số vào dòng def.`,
      ),
  ],
  [
    /(\w+)(?:\(\))? (?:takes|expected) (?:exactly|at most|at least) \w+ arguments?/,
    ([, fn]) =>
      hint(
        `Số giá trị đưa vào ${fn}() không đúng.`,
        Object.hasOwn(CALL_HINTS, fn) ? CALL_HINTS[fn] : `Xem cách dùng ${fn}() trong Sổ tay, mục Lệnh Python.`,
      ),
  ],
  [
    /unexpected keyword argument '(\w+)'|'(\w+)' is an invalid keyword argument/,
    ([, first, second]) =>
      hint(`Hàm này không có phần nào tên là "${first ?? second}".`, 'Kiểm tra lại chính tả. Với print() thì chỉ có sep, end và file.'),
  ],
  [
    /'(\w+)' object (?:does not support item assignment|doesn't support item deletion)/,
    ([, type]) =>
      type === 'str'
        ? hint('Xâu ký tự tạo rồi thì không sửa được từng ký tự.', 'Tạo xâu mới: s = s.replace("a", "b"), hoặc ghép s[:i] + "b" + s[i + 1:].')
        : type === 'tuple'
          ? hint('Bộ giá trị (tuple) tạo rồi thì không sửa được.', 'Cần sửa thì dùng danh sách: viết [1, 2] thay cho (1, 2), hoặc đổi bằng list(...).')
          : isNumberType(type)
            ? hint('Biến này là một số, không phải danh sách.', 'Tạo danh sách trước khi gán theo vị trí: a = [0] * n.')
            : hint(`Không gán theo vị trí cho ${typeName(type)} được.`, 'Tập hợp thì thêm bằng add(). Cần gán theo vị trí thì dùng danh sách.'),
  ],
  [
    /unhashable type: '(\w+)'/,
    ([, type]) =>
      hint(
        `Khóa của từ điển và phần tử của tập hợp không được là ${typeName(type)}, vì kiểu này còn sửa được.`,
        type === 'list' ? 'Đổi danh sách ra bộ giá trị trước khi dùng làm khóa: tuple(a).' : 'Dùng một số, một xâu ký tự hoặc một bộ giá trị (tuple) làm khóa.',
      ),
  ],
  [
    /(int|float)\(\) argument must be .*, not '(\w+)'/,
    ([, fn, type]) =>
      hint(`${fn}() mỗi lần đổi một giá trị, không đổi được ${typeName(type)}.`, `Đổi từng phần tử bằng map: a = list(map(${fn}, input().split())).`),
  ],
  [
    /expected str instance, (\w+) found/,
    ([, type]) =>
      hint(`join() chỉ nối các xâu ký tự, mà trong danh sách có ${typeName(type)}.`, 'Đổi từng phần tử ra xâu: " ".join(map(str, a)). Nếu chỉ cần in ra thì viết print(*a).'),
  ],
  [/during string formatting|for format string/, () => hint('Phép % đang làm với một xâu ký tự chứ không phải một số.', 'Dữ liệu từ input() luôn là xâu ký tự. Đổi ra số trước khi chia lấy dư, ví dụ n = int(input()).')],
  [
    /bad operand type for .+?: '(\w+)'|must be (?:a )?(?:real )?number, not '?(\w+)'?|type (\w+) doesn't define __round__/,
    ([, a, b, c]) => {
      const type = a ?? b ?? c;
      return hint(
        `Phép tính này cần một số, nhưng nhận được ${typeName(type)}.`,
        type === 'list' ? 'Lấy từng phần tử ra tính, ví dụ a[0], hoặc lặp qua danh sách.' : INPUT_IS_TEXT,
      );
    },
  ],
  [
    /cannot unpack non-iterable (\w+) object/,
    () =>
      hint(
        'Bên trái có nhiều biến nhưng bên phải chỉ có một giá trị.',
        'Cần cả vị trí lẫn giá trị khi lặp thì viết for i, x in enumerate(a). Muốn hàm trả về hai giá trị thì viết return a, b.',
      ),
  ],
  [
    /argument of type '(\w+)' is not/,
    ([, type]) =>
      hint(
        `Bên phải chữ in phải là danh sách, xâu hoặc từ điển, không phải ${typeName(type)}.`,
        'Kiểm tra một số nằm trong khoảng thì viết 1 <= x <= 10. Tìm chữ số trong số n thì đổi ra xâu: "5" in str(n).',
      ),
  ],
  [/requires string as left operand/, () => hint('Tìm trong xâu ký tự thì bên trái chữ in cũng phải là xâu.', 'Đổi ra xâu trước khi tìm: str(x) in s.')],
  [
    /'(\w+)' object is not iterable/,
    ([, type]) =>
      isNumberType(type)
        ? hint('Không lặp qua một số được.', 'Muốn lặp n lần thì viết for i in range(n). Còn sum(), max(), list() cần một danh sách.')
        : hint(`Không lặp qua ${typeName(type)} được.`, 'Chỉ lặp được qua range, danh sách, xâu, từ điển. Nếu đây là tên hàm thì thêm ngoặc tròn, ví dụ d.items().'),
  ],
  [/ord\(\) expected/, () => hint('ord() chỉ nhận đúng một ký tự.', 'Lấy từng ký tự rồi mới gọi: ord(s[0]).')],
  [
    /write\(\) argument must be str, not (\w+)/,
    ([, type]) => hint(`write() chỉ ghi được xâu ký tự, không ghi được ${typeName(type)}.`, 'Đổi ra xâu trước: f.write(str(x)). Hoặc dùng print(x, file=f).'),
  ],
  [
    /(\w+)\(\) (?:first )?(?:arg(?:ument)? )?\d* ?must be str.*, not (\w+)/,
    ([, fn, type]) => hint(`${fn}() cần xâu ký tự nhưng nhận được ${typeName(type)}.`, 'Đặt giá trị trong dấu nháy, hoặc đổi ra xâu bằng str(...).'),
  ],
];

export const typeHint = (message: string): ErrorHint =>
  firstMatch(TYPE_RULES, message) ??
  hint(
    'Phép tính hoặc hàm này nhận vào một kiểu dữ liệu không phù hợp.',
    'Xem kiểu của biến bằng print(type(x)). Dữ liệu từ input() luôn là xâu ký tự, cần số thì đổi bằng int(...).',
  );

// ===== IndexError, AttributeError, ImportError =====

export const indexHint = (message: string): ErrorHint =>
  firstMatch(
    [
      [
        /assignment index out of range/,
        () => hint('Bạn gán vào một vị trí chưa có trong danh sách.', 'Thêm phần tử mới bằng a.append(x), hoặc tạo sẵn n ô trước khi gán: a = [0] * n.'),
      ],
      [/empty sequence/, () => hint('random.choice() được gọi với một danh sách rỗng.', 'Kiểm tra danh sách có phần tử rồi mới gọi random.choice().')],
      // heappop() của danh sách rỗng chỉ ghi "index out of range"
      [/pop from|^index out of range/, () => hint('Danh sách đang rỗng nên không lấy phần tử ra được.', 'Kiểm tra danh sách còn phần tử rồi mới gọi pop(), ví dụ while len(a) > 0.')],
      [
        /string index/,
        () => hint('Vị trí này không có trong xâu.', 'Xâu có n ký tự thì vị trí chạy từ 0 đến n - 1, ký tự cuối là s[-1]. Đếm số ký tự bằng len(s).'),
      ],
    ],
    message,
  ) ??
  hint(
    `Vị trí này không có trong ${/^tuple/.test(message) ? 'bộ giá trị (tuple)' : 'danh sách'}.`,
    'Có n phần tử thì vị trí chạy từ 0 đến n - 1. Trong vòng lặp có a[i + 1] thì chỉ cho i chạy tới n - 2.',
  );

const LIST_METHODS = ['append', 'extend', 'insert', 'pop', 'remove', 'sort', 'reverse', 'clear'];
const TEXT_METHODS = ['split', 'strip', 'upper', 'lower', 'replace', 'find', 'isdigit', 'isalpha', 'startswith', 'endswith', 'title', 'capitalize'];
const METHOD_SWAPS: Record<string, string> = {
  'list.push': 'Thêm phần tử vào cuối danh sách bằng append().',
  'list.push_back': 'Thêm phần tử vào cuối danh sách bằng append().',
  'list.add': 'Thêm phần tử vào cuối danh sách bằng append().',
  'list.length': 'Đếm số phần tử bằng len(a).',
  'list.size': 'Đếm số phần tử bằng len(a).',
  'list.len': 'Đếm số phần tử bằng len(a).',
  'list.sum': 'Tính tổng bằng sum(a).',
  'list.max': 'Tìm số lớn nhất bằng max(a).',
  'list.min': 'Tìm số nhỏ nhất bằng min(a).',
  'list.contains': 'Kiểm tra phần tử có trong danh sách bằng if x in a:',
  'list.join': 'join() gọi từ xâu ngăn cách: " ".join(a).',
  'str.length': 'Đếm số ký tự bằng len(s).',
  'str.size': 'Đếm số ký tự bằng len(s).',
  'str.len': 'Đếm số ký tự bằng len(s).',
  'str.contains': 'Kiểm tra xâu con bằng if t in s:',
  'str.reverse': 'Đảo ngược xâu bằng s[::-1].',
  'str.append': 'Nối thêm vào xâu bằng dấu +: s = s + "a".',
  'str.sort': 'Sắp xếp các ký tự bằng "".join(sorted(s)).',
  'set.append': 'Thêm phần tử vào tập hợp bằng add().',
  'dict.append': 'Thêm vào từ điển bằng cách gán: d[khoa] = gia_tri.',
  'dict.add': 'Thêm vào từ điển bằng cách gán: d[khoa] = gia_tri.',
  'dict.has_key': 'Kiểm tra khóa bằng if khoa in d:',
  'tuple.append': 'Bộ giá trị (tuple) không thêm được phần tử. Dùng danh sách [ ] thay cho ( ).',
};

export function attributeHint(message: string): ErrorHint {
  const guess = guessOf(message);
  const maybe = guess && `Có phải bạn muốn viết "${guess}" không? Kiểm tra lại chính tả.`;
  const inModule = message.match(/module '([\w.]+)' has no attribute '(\w+)'/);
  if (inModule) {
    return hint(`Thư viện ${inModule[1]} không có "${inModule[2]}".`, maybe ?? `Kiểm tra lại chính tả của "${inModule[2]}", và xem nó có nằm ở thư viện khác không.`);
  }
  const [, type, name] = message.match(/'([\w.]+)' object has no attribute '(\w+)'/) ?? [];
  if (!type) return hint('Kiểu dữ liệu này không có lệnh bạn vừa gọi.', 'Kiểm tra lại chính tả của lệnh sau dấu chấm.');
  if (type === 'NoneType') return NONE_HINT;
  if (typeName(type) === 'một hàm') return hint(`Có dấu chấm ngay sau tên một hàm nên hàm chưa chạy.`, `Thêm ngoặc tròn sau tên hàm, ví dụ input().${name}().`);
  const explanation = `${typeName(type)[0].toUpperCase()}${typeName(type).slice(1)} không có lệnh "${name}".`;
  const called = `${type}.${name}`;
  if (Object.hasOwn(METHOD_SWAPS, called)) return hint(explanation, METHOD_SWAPS[called]);
  if (maybe) return hint(explanation, maybe);
  // Tên của ngôn ngữ khác mà còn gõ nhầm, ví dụ lenght
  const swap = Object.keys(METHOD_SWAPS).find((known) => isTypoOf(called, known));
  if (swap) return hint(explanation, METHOD_SWAPS[swap]);
  if (isNumberType(type)) {
    return hint(
      explanation,
      TEXT_METHODS.includes(name)
        ? `Biến này đã là số. Gọi ${name}() khi dữ liệu còn là xâu ký tự, trước khi đổi ra số.`
        : 'Biến này là một số. Xem lại phía trên có dòng nào gán đè một số vào biến này không.',
    );
  }
  if (type === 'list' && TEXT_METHODS.includes(name)) {
    return hint(explanation, `${name}() dùng cho từng xâu ký tự, không dùng cho cả danh sách. Lặp qua danh sách rồi gọi cho từng phần tử.`);
  }
  if (type === 'str' && LIST_METHODS.includes(name)) {
    return hint(explanation, `${name}() dùng cho danh sách. Đổi xâu ra danh sách ký tự bằng list(s), sửa xong nối lại bằng "".join(a).`);
  }
  return hint(explanation, `Kiểm tra lại chính tả của "${name}", và xem biến có đúng kiểu bạn nghĩ không.`);
}

export function importHint(message: string): ErrorHint {
  const wrongName = message.match(/cannot import name '(\w+)' from '([\w.]+)'/);
  if (wrongName) {
    const guess = guessOf(message);
    return hint(
      `Thư viện ${wrongName[2]} không có "${wrongName[1]}".`,
      guess ? `Có phải bạn muốn viết "${guess}" không? Kiểm tra lại chính tả.` : `Kiểm tra lại chính tả của "${wrongName[1]}", cả chữ hoa và chữ thường.`,
    );
  }
  const name = message.match(/(?:No module named|The module) '([\w.]+)'/)?.[1];
  const near = name && MODULES.find((m) => m === name.toLowerCase() || isTypoOf(name.toLowerCase(), m));
  return hint(
    name ? `Không có thư viện "${name}" ở đây.` : 'Không nạp được thư viện này.',
    near
      ? `Có phải bạn muốn viết import ${near} không?`
      : 'Kiểm tra lại chính tả. Ở đây chỉ có các thư viện đi kèm Python như math, random, collections.',
  );
}

export function keyHint(message: string, code: string): ErrorHint {
  if (/pop from an empty set|dictionary is empty/.test(message)) {
    return hint('Tập hợp hoặc từ điển đang rỗng nên không lấy phần tử ra được.', 'Kiểm tra còn phần tử rồi mới gọi pop(), ví dụ while len(s) > 0.');
  }
  if (/\.remove\(/.test(code)) {
    return hint(`Tập hợp không có phần tử ${message}.`, 'Dùng discard() thay cho remove(): phần tử không có thì discard() bỏ qua, không báo lỗi.');
  }
  return hint(
    message ? `Từ điển chưa có khóa ${message}.` : 'Bạn lấy giá trị bằng một khóa chưa có trong từ điển.',
    'Kiểm tra trước bằng if khoa in d, hoặc dùng d.get(khoa, 0) để có giá trị thay thế khi chưa có khóa.',
  );
}
