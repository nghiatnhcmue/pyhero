"""Lời giải thứ hai cho các bài VNOI chương 2 (src/data/vnoi/graded.ts)."""
from registry import check


def _post(r):
    return f"{r.randint(1, 1000)} {r.randint(1, 1000)}\n"


@check("b2-61", _post)
def _(stdin):
    return str(sum(int(t) for t in stdin.split()))
