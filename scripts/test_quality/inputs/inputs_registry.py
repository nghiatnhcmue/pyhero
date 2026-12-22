"""Khai báo dữ liệu hợp lệ của từng bài: hàm sinh ngẫu nhiên đúng điều kiện đề và các mốc biên cần có."""
from fractions import Fraction

INPUTS = {}


def inputs(item_id, generate=None, *edges):
    """generate(rng) trả về nội dung nhập, bộ tham số của hàm, hoặc lời gọi hàm viết sẵn."""
    INPUTS[item_id] = (generate, edges)


def row(*ranges):
    """Các số nguyên trên một dòng, mỗi số nằm trong một khoảng [thấp, cao]."""
    return lambda r: ' '.join(str(r.randint(*x)) for x in ranges)


def col(*ranges):
    """Mỗi dòng một số nguyên."""
    return lambda r: '\n'.join(str(r.randint(*x)) for x in ranges)


def args(*ranges):
    """Bộ tham số nguyên của hàm."""
    return lambda r: tuple(r.randint(*x) for x in ranges)


def pick(*choices):
    return lambda r: r.choice(choices)


def one_of(*makers):
    """Mỗi lần chọn ngẫu nhiên một cách sinh, để có cả trường hợp thường và trường hợp hiếm."""
    return lambda r: r.choice(makers)(r)


def dec(r, low, high, digits=1):
    """Số thập phân viết gọn như người dùng gõ: 7.5 hoặc 8."""
    n = r.randint(low * 10 ** digits, high * 10 ** digits)
    if n % 10 ** digits == 0:
        return str(n // 10 ** digits)
    return f'{n / 10 ** digits:.{digits}f}'.rstrip('0')


def no_tie(make, value, digits):
    """Bỏ dữ liệu có kết quả nằm sát giữa hai số làm tròn, nơi mỗi cách tính đúng có thể cho một đáp án khác nhau."""
    def generate(r):
        while True:
            data = make(r)
            exact = Fraction(value(data)) * 10 ** digits
            if abs(exact - exact.__floor__() - Fraction(1, 2)) > Fraction(1, 1000):
                return data
    return generate


def numbers(data):
    return [Fraction(x) for x in str(data).split()]


def lst(size, value, sep=' ', head=True):
    """Dòng đầu là n, dòng sau là n số nguyên."""
    def generate(r):
        a = [r.randint(*value) for _ in range(r.randint(*size))]
        body = sep.join(map(str, a))
        return f'{len(a)}\n{body}' if head else body
    return generate


def arr(size, value):
    """Hàm nhận một danh sách số nguyên."""
    return lambda r: ([r.randint(*value) for _ in range(r.randint(*size))],)


def word(r, alphabet, low, high):
    return ''.join(r.choice(alphabet) for _ in range(r.randint(low, high)))
