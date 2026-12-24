"""Cách khai báo một bài của mục Đội tuyển trong scripts/contest/sets/<mã bộ đề>.py.

Tệp nguồn chỉ ghi dữ liệu vào. build.py tính kết quả bằng lời giải mẫu, đối chiếu với lời giải thứ hai rồi ghi ra
src/data/contest/items/<mã bộ đề>.json. Đề viết bằng lời của PyHero. Bài lấy từ đề thi thật có dữ liệu nhỏ hơn đề gốc
để Python chạy kịp.
"""
import importlib
import sys
from fractions import Fraction
from pathlib import Path

HERE = Path(__file__).parent
SETS = HERE / 'sets'
sys.path[:0] = [str(p) for p in (HERE, SETS, HERE.parent / 'cross_check') if str(p) not in sys.path]

from recipe import A, B, D, E, G, I, L, M, P, Q, R, S, T, U, W, X, make_input  # noqa: E402, F401
from registry import CHECKS  # noqa: E402

SPECS = {}
EXAMS = {}
FORMAT_LABELS = ('Vào:', 'Ra:', 'Giới hạn:', 'Chấm điểm:')


def so(text):
    """Mọi số nguyên trong dữ liệu vào."""
    return list(map(int, text.split()))


def dong(text):
    """Dữ liệu vào thành bảng số, mỗi dòng một danh sách."""
    return [list(map(int, line.split())) for line in text.strip().split('\n')]


def in_ra(value):
    """Kết quả của lời giải thứ hai: chữ, số, hoặc danh sách (mỗi phần tử một dòng)."""
    if isinstance(value, (list, tuple)):
        return '\n'.join(' '.join(map(str, v)) if isinstance(v, (list, tuple)) else str(v) for v in value)
    return str(value)


def lam_tron(x, k):
    """Phân số x viết với k chữ số thập phân. Nằm gần đúng giữa hai cách làm tròn thì báo lỗi, vì mỗi cách tính sẽ ra một kết quả."""
    y = abs(x) * 10 ** k
    if abs(y % 1 - Fraction(1, 2)) < Fraction(1, 10 ** 6):
        raise ValueError(f'{x} làm tròn tới {k} chữ số thập phân không chắc chắn')
    y = int(y + Fraction(1, 2))
    return f"{'-' if x < 0 and y else ''}{y // 10 ** k}.{y % 10 ** k:0{k}}"


def bo_de(ma, ten, loai, nam, phut, cac_bai):
    """Khai báo một đề thi thật chưa có trong danh mục, build.py sẽ thêm vào. Đề đã có mã VNOI thì không cần.

    loai: tinh, tre, khu-vuc, icpc, sinh-vien (xem src/data/contest/types.ts). cac_bai: [(tên bài, điểm)] theo thứ tự a, b, c.
    """
    icpc = loai == 'icpc'
    EXAMS[ma] = {
        'id': ma, 'title': ten, 'kind': loai, 'year': nam, 'origin': 'real', 'durationMin': phut, 'scoring': 'icpc' if icpc else 'oi',
        'problems': [{'label': chr(65 + i) if icpc else f'Bài {i + 1}', 'name': name, 'points': points} for i, (name, points) in enumerate(cac_bai)],
    }


def bai(ma, muc, chu_de, de, giai, goi_y, vd, sinh, hai, an=(), lon=(), phan=None, tep=None, ten=None, bo=None, ngoai=(), mot_phia=None):
    """Khai báo một bài.

    ma: 'voi05-a'. muc: 4 hoặc 5. de: đề bài, các dòng Vào:, Ra:, Giới hạn: đặt ở cuối.
    goi_y: mỗi dòng một gợi ý, dòng cuối giải thích cách làm.
    vd: các dữ liệu ví dụ. an: test ẩn viết tay (dữ liệu, gợi ý). lon: dữ liệu lớn (các mảnh công thức, gợi ý).
    sinh(r): dữ liệu nhỏ ngẫu nhiên. hai(dữ liệu): lời giải thứ hai làm theo cách khác.
    phan: các mức điểm [(phần trăm, điều kiện viết như trong đề 'N ≤ 1000', hàm cho biết dữ liệu có thỏa điều kiện không)],
    mức sau gồm cả mức trước. Các test bằng điểm nhau thì bỏ trống.
    tep: vào ra bằng tệp, 'BAI1' cho BAI1.INP và BAI1.OUT. Bỏ trống thì đọc bàn phím, in màn hình.
    Phần còn lại là ghi chú cho bước đối chiếu đề với test, xem scripts/test_quality/notes.py:
    ten: tên trong đề ứng với phần nào của dữ liệu. bo: mốc không thể chạm. ngoai: tên không phải dữ liệu vào.
    mot_phia: điều kiện của lời giải mẫu luôn cho một kết quả.
    """
    item_id = f'dt-{ma}'
    lines = de.strip().split('\n')
    phan = [phan] if isinstance(phan, tuple) else phan
    if phan:
        lines.append('Chấm điểm: ' + ' '.join(f'{p}% số điểm dành cho các test có {what}.' for p, what, _ in phan))
    *hints, why = goi_y.strip().split('\n')
    SPECS[item_id] = {
        'id': item_id,
        'level': muc,
        'concept': chu_de,
        'prompt': '\n'.join(x for x in lines if not x.startswith(FORMAT_LABELS)),
        'reqs': [x for x in lines if x.startswith(FORMAT_LABELS)],
        'sol': giai.strip() + '\n',
        'hints': hints,
        'why': why,
        'file': tep,
        'part': phan and [(percent, belongs) for percent, _, belongs in phan],
        'examples': list(vd),
        'hidden': [(x, None) if isinstance(x, str) else x for x in an],
        'large': [([parts] if isinstance(parts, str) else parts, hint) for parts, hint in lon],
        'notes': {'NAMES': ten, 'UNREACHABLE': bo, 'NOT_INPUT': ngoai, 'ONE_SIDED': mot_phia},
    }
    CHECKS[item_id] = (sinh, lambda text: in_ra(hai(text)))


def load(names=None):
    """Nạp tệp nguồn của các bộ đề, không ghi tên thì nạp hết."""
    for name in names or sorted(p.stem for p in SETS.glob('*.py')):
        importlib.import_module(name)
    return SPECS


def add_notes(notes):
    """Đưa ghi chú của các bài vào scripts/test_quality/notes.py."""
    for item_id, spec in SPECS.items():
        for kind, value in spec['notes'].items():
            if value:
                getattr(notes, kind)[item_id] = value
