"""In mã băm dữ liệu vào của mọi test lớn trong các bộ đề, dựng bằng scripts/contest/recipe.py: {"mã bài": ["mã băm", ...]}"""
import hashlib
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts' / 'contest'))
from recipe import make_input  # noqa: E402

digests = {}
for path in (ROOT / 'src' / 'data' / 'contest' / 'items').glob('*.json'):
    for item in json.loads(path.read_text(encoding='utf-8')):
        digests[item['id']] = [hashlib.sha256(make_input(parts).encode()).hexdigest() for parts, *_ in item.get('large', [])]
json.dump(digests, sys.stdout)
