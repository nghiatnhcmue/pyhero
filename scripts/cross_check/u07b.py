import itertools
import re
import string
import textwrap

from registry import check


def _rand_str(r, lo, hi, alphabet):
    return "".join(r.choice(alphabet) for _ in range(r.randint(lo, hi)))


@check("b7-50", lambda r: f"{_rand_str(r, 1, 10, string.ascii_lowercase)}\n{_rand_str(r, 1, 40, string.ascii_letters + ' 0123456789,.!?')}")
def _(text):
    key, msg = text.split("\n", 1)
    shifts = itertools.cycle(ord(ch) - ord("a") for ch in key)
    out = []
    for ch in msg:
        if ch in string.ascii_lowercase:
            out.append(string.ascii_lowercase[(string.ascii_lowercase.index(ch) + next(shifts)) % 26])
        elif ch in string.ascii_uppercase:
            out.append(string.ascii_uppercase[(string.ascii_uppercase.index(ch) + next(shifts)) % 26])
        else:
            out.append(ch)
    return "".join(out)


_ROMAN_THOUSANDS = ("", "M", "MM", "MMM")
_ROMAN_HUNDREDS = ("", "C", "CC", "CCC", "CD", "D", "DC", "DCC", "DCCC", "CM")
_ROMAN_TENS = ("", "X", "XX", "XXX", "XL", "L", "LX", "LXX", "LXXX", "XC")
_ROMAN_ONES = ("", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX")


def _to_roman_table(n):
    return (
        _ROMAN_THOUSANDS[n // 1000]
        + _ROMAN_HUNDREDS[(n % 1000) // 100]
        + _ROMAN_TENS[(n % 100) // 10]
        + _ROMAN_ONES[n % 10]
    )


@check("b7-51", lambda r: str(r.choice((1, 4, 9, 40, 44, 90, 400, 444, 900, 1994, 3888, 3999, r.randint(1, 3999)))))
def _(text):
    return _to_roman_table(int(text))


@check("b7-52", lambda r: (_to_roman_table(r.choice((1, 4, 9, 40, 44, 90, 400, 444, 900, 1994, 3888, 3999, r.randint(1, 3999)))),))
def _(s):
    expanded = (
        s.replace("CM", "DCCCC")
        .replace("CD", "CCCC")
        .replace("XC", "LXXXX")
        .replace("XL", "XXXX")
        .replace("IX", "VIIII")
        .replace("IV", "IIII")
    )
    values = {"I": 1, "V": 5, "X": 10, "L": 50, "C": 100, "D": 500, "M": 1000}
    return sum(values[ch] for ch in expanded)


def _gen_brackets(r):
    def build_valid(depth):
        if depth <= 0 or r.random() < 0.35:
            return _rand_str(r, 0, 3, "ab12 ")
        o, c = r.choice((("(", ")"), ("[", "]"), ("{", "}")))
        return _rand_str(r, 0, 1, "x ") + o + build_valid(depth - 1) + build_valid(depth - 1) + c + _rand_str(r, 0, 1, "y ")

    if r.random() < 0.5:
        s = build_valid(3)
        return s if s else "ok"
    return _rand_str(r, 1, 14, "()[]{}a 1")


@check("b7-53", _gen_brackets)
def _(text):
    s = "".join(ch for ch in text if ch in "()[]{}")
    while True:
        nxt = s.replace("()", "").replace("[]", "").replace("{}", "")
        if nxt == s:
            break
        s = nxt
    return "Hợp lệ" if not s else "Không hợp lệ"


def _gen_almost_pal(r):
    mode = r.randint(0, 2)
    if mode == 0:
        half = _rand_str(r, 1, 8, "abcd")
        mid = r.choice(("", r.choice("abcd")))
        return half + mid + half[::-1]
    if mode == 1:
        half = _rand_str(r, 1, 8, "abcd")
        mid = r.choice(("", r.choice("abcd")))
        pal = half + mid + half[::-1]
        pos = r.randint(0, len(pal))
        return pal[:pos] + r.choice("abcde") + pal[pos:]
    return _rand_str(r, 1, 14, "abcd")


@check("b7-54", _gen_almost_pal)
def _(text):
    s = text.strip("\n")
    if s == s[::-1]:
        return "Có"
    for i in range(len(s)):
        t = s[:i] + s[i + 1 :]
        if t == t[::-1]:
            return "Có"
    return "Không"


def _gen_words_and_width(r):
    words = [_rand_str(r, 1, 7, "abcdef") for _ in range(r.randint(1, 20))]
    text = (" " * r.randint(0, 2)) + "".join(w + " " * r.randint(1, 3) for w in words[:-1]) + words[-1] + (" " * r.randint(0, 2))
    w = max(len(x) for x in words) + r.randint(0, 14)
    return text, w


@check("b7-55", lambda r: (lambda t, w: f"{w}\n{t}")(*_gen_words_and_width(r)))
def _(text):
    w_line, sentence = text.split("\n", 1)
    w = int(w_line)
    clean = " ".join(sentence.split())
    return "\n".join(textwrap.wrap(clean, width=w, break_long_words=False, break_on_hyphens=False))


def _gen_tags(r):
    def build_valid(depth):
        if depth <= 0 or r.random() < 0.35:
            return _rand_str(r, 0, 4, "abc12 ")
        tag = _rand_str(r, 1, 3, "abcpdiv")
        return build_valid(depth - 1) + f"<{tag}>" + build_valid(depth - 1) + f"</{tag}>" + build_valid(depth - 1)

    mode = r.randint(0, 3)
    if mode <= 1:
        s = build_valid(2)
        return s if s else "ok"
    s = build_valid(2) or "<b>x</b>"
    if mode == 2:
        pos = r.randint(0, len(s))
        bad = r.choice(("<", ">", "<>", "</>", "<A>", "<a1>", "<a>", "</a>", "<b>", "</b>"))
        return s[:pos] + bad + s[pos:]
    return _rand_str(r, 1, 14, "ab<>/ 1A")


@check("b7-57", _gen_tags)
def _(text):
    s = text.strip("\n")
    pattern = re.compile(r"<([a-z]+)>([^<>]*)</\1>")
    while True:
        nxt = pattern.sub("", s)
        if nxt == s:
            break
        s = nxt
    return "Hợp lệ" if "<" not in s and ">" not in s else "Không hợp lệ"


@check("b7-58", _gen_words_and_width)
def _(sentence, w):
    clean = " ".join(sentence.split())
    wrapped = textwrap.wrap(clean, width=w, break_long_words=False, break_on_hyphens=False)
    out = []
    for idx, line in enumerate(wrapped):
        words = line.split(" ")
        if idx == len(wrapped) - 1 or len(words) == 1:
            out.append(line + " " * (w - len(line)))
        else:
            gaps = len(words) - 1
            extra = w - sum(len(word) for word in words)
            pad = [0] * gaps
            for k in range(extra):
                pad[k % gaps] += 1
            row = words[0]
            for k in range(gaps):
                row += " " * pad[k] + words[k + 1]
            out.append(row)
    return out


def _gen_wildcard(r):
    s = _rand_str(r, 0, 14, "abc")
    if r.random() < 0.5:
        chars = list(s)
        i = 0
        pat = []
        while i < len(chars):
            pick = r.random()
            if pick < 0.2:
                span = r.randint(0, min(3, len(chars) - i))
                pat.append("*" * r.randint(1, 2))
                i += span
            elif pick < 0.45:
                pat.append("?")
                i += 1
            else:
                pat.append(chars[i])
                i += 1
        if r.random() < 0.3:
            pat.append(r.choice(("*", "?", "a")))
        return s, "".join(pat)
    return s, _rand_str(r, 0, 10, "abc?*")


@check("b7-59", _gen_wildcard)
def _(s, mau):
    collapsed = re.sub(r"\*+", "*", mau)
    parts = []
    for ch in collapsed:
        if ch == "*":
            parts.append(".*")
        elif ch == "?":
            parts.append(".")
        else:
            parts.append(re.escape(ch))
    return bool(re.fullmatch("".join(parts), s, re.DOTALL))


def _gen_expr(r):
    def sp():
        return " " * r.choice((0, 0, 1))

    def factor(depth):
        neg = "-" + sp() if r.random() < 0.25 else ""
        if depth > 0 and r.random() < 0.45:
            return f"{neg}({sp()}{expr(depth - 1)}{sp()})"
        return f"{neg}{r.randint(0, 40)}"

    def term(depth):
        parts = [factor(depth)]
        for _ in range(r.randint(0, 2)):
            # Sau '*' chỉ dùng số không âm hoặc biểu thức bọc trong ngoặc để giữ quy tắc dấu '-' đơn ngôi
            if depth > 0 and r.random() < 0.4:
                nxt = f"({sp()}{expr(depth - 1)}{sp()})"
            elif r.random() < 0.25:
                nxt = f"({sp()}-{sp()}{r.randint(0, 40)}{sp()})"
            else:
                nxt = str(r.randint(0, 40))
            parts.append(f"{sp()}*{sp()}{nxt}")
        return "".join(parts)

    def expr(depth):
        parts = [term(depth)]
        for _ in range(r.randint(0, 2)):
            op = r.choice(("+", "-"))
            nxt_depth = depth - 1
            if r.random() < 0.3:
                rhs = f"({sp()}{expr(nxt_depth)}{sp()})" if nxt_depth >= 0 else str(r.randint(0, 40))
            else:
                # Tránh tạo 'a + -b' ngoài ngoặc
                rhs = str(r.randint(0, 40))
            parts.append(f"{sp()}{op}{sp()}{rhs}")
        return "".join(parts)

    return sp() + expr(2) + sp()


@check("b7-60", _gen_expr)
def _(text):
    return eval(re.sub(r"\d+", lambda m: str(int(m[0])), text))
