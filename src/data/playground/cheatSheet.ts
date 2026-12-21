export interface CheatSnippet {
  title: string;
  desc: string;
  code: string;
}

export interface CheatCategory {
  id: string;
  label: string;
  items: CheatSnippet[];
}

export const PYTHON_CHEAT_SHEET: CheatCategory[] = [
  {
    id: 'io',
    label: 'Nhập / Xuất & Tệp',
    items: [
      { title: 'Đọc nhiều số 1 dòng', desc: 'Tách khoảng trắng → int', code: 'a, b = map(int, input().split())\n' },
      { title: 'Đọc mảng số nguyên', desc: 'Chuyển cả dòng thành list', code: 'arr = list(map(int, input().split()))\n' },
      {
        title: 'Đọc nhanh toàn bộ stdin',
        desc: 'Hợp khi dữ liệu lớn',
        code: 'import sys\ndata = list(map(int, sys.stdin.read().split()))\n',
      },
      {
        title: 'Đọc / Ghi tệp .INP / .OUT',
        desc: 'Khung bài thi tệp chuẩn',
        code: 'with open("BAI1.INP") as f:\n    data = f.read().split()\n\nwith open("BAI1.OUT", "w") as f:\n    print(0, file=f)\n',
      },
    ],
  },
  {
    id: 'str',
    label: 'Chuỗi & f-string',
    items: [
      { title: 'In căn chỉnh / số thập phân', desc: 'f-string 2 chữ số lẻ', code: 'print(f"{x:.2f} | {n:04d}")\n' },
      { title: 'Đảo ngược chuỗi', desc: 'Slicing bước -1', code: 's_rev = s[::-1]\n' },
      { title: 'Nối list thành chuỗi', desc: 'Cách nhau dấu cách', code: 'print(" ".join(map(str, arr)))\n' },
    ],
  },
  {
    id: 'ds',
    label: 'List / Dict / Set',
    items: [
      { title: 'List 2D đúng cách', desc: 'Tránh bẫy nhân bản hàng', code: 'grid = [[0] * m for _ in range(n)]\n' },
      { title: 'Đếm tần suất Counter', desc: 'Lấy phần tử phổ biến nhất', code: 'from collections import Counter\ncnt = Counter(arr)\n' },
      { title: 'Sắp xếp nhiều tiêu chí', desc: 'Giảm theo x[1], tăng theo x[0]', code: 'items.sort(key=lambda x: (-x[1], x[0]))\n' },
    ],
  },
  {
    id: 'algo',
    label: 'Thuật toán & Thư viện',
    items: [
      { title: 'Tìm kiếm nhị phân bisect', desc: 'bisect_left / bisect_right', code: 'from bisect import bisect_left, bisect_right\npos = bisect_left(a, x)\n' },
      { title: 'Hàng đợi 2 đầu (BFS)', desc: 'popleft O(1)', code: 'from collections import deque\nq = deque([0])\n' },
      { title: 'Heap ưu tiên (Dijkstra)', desc: 'Min-heap chuẩn', code: 'import heapq\npq = [(0, 0)]\nheapq.heappush(pq, (d, v))\n' },
      { title: 'ƯCLN / BCNN / Căn nguyên', desc: 'Chính xác tuyệt đối', code: 'from math import gcd, lcm, isqrt, comb\n' },
    ],
  },
];
