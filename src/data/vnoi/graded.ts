// Bài trên VNOI được PyHero chấm tự động.
// PyHero không chép đề gốc. Đề viết ngắn (de), test, lời giải mẫu và gợi ý ở đây do PyHero tự soạn,
// dữ liệu nhỏ hơn đề gốc để Python chạy kịp trên trình duyệt.
import type { CodeBossExercise, ExerciseLevel } from '../../types/curriculum.ts';
import { lines, rng, seq } from '../curriculum/bigData.ts';
import { level, prog, type LargeTestSpec, type TestSpec } from '../curriculum/build.ts';

export interface VnoiGradedItem {
  /** Số thứ tự chương */
  unit: number;
  /** Mã bài trên VNOI */
  code: string;
  /** Tên bài trên VNOI */
  name: string;
  item: CodeBossExercise;
}

interface VnoiSpec {
  /** Đề viết bằng lời của PyHero. Bài nào hiện cho học sinh thì phải có. */
  de?: string;
  /** Tóm tắt định dạng vào ra, viết lại bằng lời của PyHero */
  format: string[];
  io: TestSpec[];
  large?: LargeTestSpec[];
  sol: string;
  hints: string[];
}

function vnoi(
  id: string,
  code: string,
  name: string,
  lv: ExerciseLevel,
  concept: string,
  why: string,
  spec: VnoiSpec,
): VnoiGradedItem {
  const prompt =
    spec.de ??
    `Đọc đề bài "${name}" (mã ${code.toUpperCase()}) trên VNOI rồi viết chương trình ở đây. ` +
    'PyHero chấm bằng bộ test riêng, dữ liệu nhỏ hơn đề gốc, nên đạt ở đây chưa chắc đạt trên VNOI.';
  const [item] = level(lv, [
    prog(id, concept, name, prompt, why, { io: spec.io, large: spec.large, reqs: spec.format, sol: spec.sol, hints: spec.hints }),
  ]);
  return { unit: Number(id.slice(1, id.indexOf('-'))), code, name, item };
}

const word = (n: number, f: (i: number) => number) => Array.from({ length: n }, (_, i) => 'abcdefgh'[f(i) % 8]).join('');

export const VNOI_GRADED: VnoiGradedItem[] = [
  // Chương 17: Tham lam và quy hoạch động
  vnoi('b17-61', 'liq', 'Dãy con tăng dài nhất (bản dễ)', 3, 'Quy hoạch động: dãy con tăng dài nhất', 'Mỗi f[i] chỉ phụ thuộc các vị trí đứng trước, nên tính lần lượt từ trái sang phải.', {
    format: ['Vào: dòng đầu là N, dòng hai là N số nguyên.', 'Ra: độ dài dãy con tăng ngặt dài nhất.'],
    io: [
      ['5\n3 1 4 1 5', '3'],
      ['4\n9 7 5 3', '1'],
      ['1\n42', '1', 'Dãy chỉ có một số.'],
      ['6\n2 2 2 3 3 4', '3', 'Có các số bằng nhau, mà dãy con phải tăng ngặt.'],
      ['5\n-3 -2 -1 0 1', '5', 'Có số âm.'],
      ['3\n14 8 10\n', '2', 'Số lớn nhất đứng đầu.'],
    ],
    large: [[() => `1000\n${seq(1000, (i) => ((i * 7919) % 9973) + 1)}`, '35', 'Dãy 1000 số.']],
    sol: 'from bisect import bisect_left\n\nn = int(input())\na = list(map(int, input().split()))\nd = []\nfor x in a:\n    i = bisect_left(d, x)\n    if i == len(d):\n        d.append(x)\n    else:\n        d[i] = x\nprint(len(d))',
    hints: ['Gọi f[i] là độ dài dãy con tăng dài nhất kết thúc tại vị trí i.', 'f[i] = 1 + max(f[j]) với j < i và a[j] < a[i]. Không có j nào thì f[i] = 1. Đáp án là số lớn nhất trong f.'],
  }),
  vnoi('b17-62', 'vsteps', 'Bậc thang', 3, 'Quy hoạch động: đếm số cách', 'Muốn đứng ở bậc i thì bước cuối xuất phát từ bậc i - 1 hoặc i - 2, nên cộng hai số cách đó.', {
    format: ['Vào: dòng đầu là N và K; dòng hai là K chỉ số bậc hỏng, tăng dần (K = 0 thì dòng này trống).', 'Ra: số cách leo từ bậc 1 lên bậc N, lấy dư cho 14062008.'],
    io: [
      ['5 1\n3', '1'],
      ['4 0\n\n', '3'],
      ['6 2\n2 4', '1', 'Hai bậc hỏng xen kẽ.'],
      ['5 2\n3 4', '0', 'Hai bậc hỏng liền nhau thì không leo qua được.'],
      ['1 0\n\n', '1', 'Đã đứng sẵn ở bậc cuối.'],
      ['3 1\n2', '1', 'Bậc giữa hỏng.'],
      ['17 0\n\n', '1597', 'Không có bậc nào bị hỏng, dòng thứ hai trống.'],
    ],
    large: [[() => `100000 1000\n${seq(1000, (i) => 50 + i * 97)}`, '13843512', 'Cầu thang 100000 bậc: lấy dư sau mỗi phép cộng.']],
    sol: 'n, k = map(int, input().split())\nhong = set(map(int, input().split()))\nM = 14062008\nf = [0] * (n + 1)\nf[1] = 1\nfor i in range(2, n + 1):\n    if i not in hong:\n        f[i] = (f[i - 1] + f[i - 2]) % M\nprint(f[n])',
    hints: ['Số cách lên bậc i bằng số cách lên bậc i - 1 cộng số cách lên bậc i - 2.', 'Bậc hỏng có 0 cách. Lấy dư sau mỗi phép cộng để số không quá lớn.'],
  }),
  vnoi('b17-63', 'nktick', 'Xếp hàng mua vé', 4, 'Quy hoạch động: chọn ghép cặp liền kề', 'Người cuối hàng hoặc tự mua vé, hoặc nhờ người ngay trước mua hộ, nên chỉ cần so sánh hai trường hợp.', {
    format: ['Vào: dòng đầu là N; dòng hai là N số t[1..N]; dòng ba là N - 1 số r[1..N-1].', 'Ra: tổng thời gian bán vé nhỏ nhất.'],
    io: [
      ['3\n4 5 6\n6 8', '12'],
      ['2\n3 4\n9', '7'],
      ['1\n5\n\n', '5', 'Chỉ có một người, dòng ba trống.'],
      ['4\n10 10 10 10\n1 1 1', '2', 'Nhờ mua hộ rất lợi.'],
      ['2\n3 4\n5', '5', 'Mua hộ lợi hơn.'],
      ['4\n7 16 9 3\n21 19 2\n', '23', 'Nên mua chung ở hai người cuối.'],
    ],
    large: [[() => `20000\n${seq(20000, (i) => ((i * 37) % 30000) + 1)}\n${seq(19999, (i) => ((i * 91) % 30000) + 1)}`, '124480443', 'Hàng 20000 người.']],
    sol: 'n = int(input())\nt = list(map(int, input().split()))\nr = list(map(int, input().split()))\nf = [0] * (n + 1)\nf[1] = t[0]\nfor i in range(2, n + 1):\n    f[i] = min(f[i - 1] + t[i - 1], f[i - 2] + r[i - 2])\nprint(f[n])',
    hints: ['Gọi f[i] là thời gian nhỏ nhất để bán vé cho i người đầu hàng.', 'Người i tự mua: f[i - 1] + t[i]. Người i nhờ người i - 1: f[i - 2] + r[i - 1]. Lấy số nhỏ hơn.'],
  }),
  vnoi('b17-64', 'qbstr', 'Xâu con chung dài nhất', 4, 'Quy hoạch động trên hai xâu', 'Xét ký tự cuối của hai xâu: giống nhau thì ghép được, khác nhau thì bỏ ký tự cuối của một trong hai xâu.', {
    format: ['Vào: dòng một là xâu A, dòng hai là xâu B.', 'Ra: độ dài xâu dài nhất là xâu con của cả A và B (giữ thứ tự, không cần liền nhau).'],
    io: [
      ['abcde\nace', '3'],
      ['python\nphp', '2'],
      ['abc\nxyz', '0', 'Không có ký tự chung.'],
      ['aaaa\naa', '2', 'Ký tự lặp lại.'],
      ['a\na', '1', 'Hai xâu một ký tự giống nhau.'],
      ['abc\ncba', '1', 'Thứ tự ngược nhau.'],
      ['ccc\nac\n', '1', 'Một ký tự lặp lại nhiều lần ở xâu đầu.'],
    ],
    large: [[() => `${word(500, (i) => (i * 7919 + i * i * 13) % 2003)}\n${word(480, (i) => (i * 104729 + i * i * 17 + 5) % 1999)}`, '250', 'Hai xâu dài khoảng 500 ký tự.']],
    sol: 'a = input().strip()\nb = input().strip()\nprev = [0] * (len(b) + 1)\nfor x in a:\n    cur = [0]\n    for j, y in enumerate(b):\n        if x == y:\n            cur.append(prev[j] + 1)\n        else:\n            cur.append(max(prev[j + 1], cur[j]))\n    prev = cur\nprint(prev[-1])',
    hints: ['Gọi f[i][j] là đáp án cho i ký tự đầu của A và j ký tự đầu của B.', 'A[i] == B[j] thì f[i][j] = f[i-1][j-1] + 1, ngược lại f[i][j] = max(f[i-1][j], f[i][j-1]).'],
  }),

  // Chương 20: Đường đi ngắn nhất
  vnoi('b20-61', 'qbschool', 'Đến trường', 4, 'Dijkstra: đếm số đường đi ngắn nhất', 'Khi một đỉnh được lấy ra khỏi hàng đợi, khoảng cách và số đường đi tới nó đã cố định, vì mọi cạnh đều dài dương.', {
    format: ['Vào: dòng đầu là N và M; M dòng sau, mỗi dòng K U V L. K = 1 là đường một chiều từ U tới V, K = 2 là đường hai chiều, L là độ dài.', 'Ra: độ dài đường đi ngắn nhất từ nút 1 tới nút N và số đường đi ngắn nhất.'],
    io: [
      ['4 4\n2 1 2 1\n2 2 4 1\n2 1 3 1\n2 3 4 1', '2 2'],
      ['3 3\n1 1 2 2\n1 2 3 2\n1 3 1 1', '4 1'],
      ['3 3\n1 3 1 1\n2 1 2 4\n2 2 3 4', '8 1', 'Đường một chiều không đi ngược được.'],
      ['2 2\n2 1 2 7\n1 1 2 7', '7 2', 'Hai con đường khác nhau cùng độ dài.'],
      ['1 0', '0 1', 'Nhà và trường ở cùng một nút.'],
      ['3 5\n2 1 2 3\n2 1 2 2\n2 3 2 1\n1 1 3 4\n1 1 3 1\n', '1 1', 'Nhiều con đường nối cùng hai nút.'],
      ['2 1\n2 2 1 3', '3 1', 'Đường hai chiều ghi ngược.'],
      ['2 1\n1 1 2 5', '5 1', 'Chỉ có một đường một chiều.'],
      ['4 5\n1 1 2 1\n1 1 3 1\n1 2 4 1\n1 3 4 1\n1 1 4 5', '2 2', 'Có hai đường ngắn nhất và một đường dài hơn.'],
      ['5 6\n2 1 2 1\n2 1 3 1\n2 2 4 1\n2 3 4 1\n2 4 5 1\n1 1 5 9', '3 2', 'Hai đường gặp nhau rồi đi tiếp.'],
      ['3 3\n1 1 2 2\n1 2 3 2\n1 3 2 1', '4 1', 'Có đường một chiều đi ngược lại.'],
      ['4 4\n2 4 3 2\n2 3 2 2\n2 2 1 2\n1 1 4 7', '6 1', 'Các đường ghi ngược thứ tự.'],
      ['7 7\n2 1 2 4\n2 1 2 2\n2 3 2 3\n2 4 3 3\n2 5 4 1\n2 6 5 4\n2 6 7 3\n', '16 1', 'Hai đường cùng nối hai nút, dài khác nhau.'],
    ],
    large: [[() => `5000 20000\n${lines(4999, (i) => `2 ${i + 1} ${i + 2} ${((i * 13) % 5) + 1}`)}\n${lines(15001, (i) => `${1 + (i % 2)} ${1 + ((i * 7919) % 5000)} ${1 + ((i * 104729 + 17) % 5000)} ${((i * 31) % 5) + 1}`)}`, '16 108', '5000 nút, 20000 con đường.']],
    sol: 'import heapq\n\nn, m = map(int, input().split())\ng = [[] for _ in range(n + 1)]\nfor _ in range(m):\n    k, u, v, l = map(int, input().split())\n    g[u].append((v, l))\n    if k == 2:\n        g[v].append((u, l))\nINF = float("inf")\nd = [INF] * (n + 1)\nc = [0] * (n + 1)\nd[1], c[1] = 0, 1\nh = [(0, 1)]\nwhile h:\n    du, u = heapq.heappop(h)\n    if du > d[u]:\n        continue\n    for v, l in g[u]:\n        if du + l < d[v]:\n            d[v], c[v] = du + l, c[u]\n            heapq.heappush(h, (d[v], v))\n        elif du + l == d[v]:\n            c[v] += c[u]\nprint(d[n], c[n])',
    hints: ['Chạy Dijkstra từ nút 1, đồng thời giữ c[v] là số đường đi ngắn nhất tới v.', 'Tìm được đường ngắn hơn tới v thì c[v] = c[u]. Tìm được đường dài bằng d[v] thì c[v] += c[u].'],
  }),
  vnoi('b20-62', 'nkcity', 'Xây dựng thành phố', 4, 'Cây khung: cạnh lớn nhất nhỏ nhất', 'Kruskal thêm cạnh từ ngắn tới dài. Cạnh làm cả thành phố liên thông là cạnh lớn nhất bắt buộc phải dùng.', {
    format: ['Vào: dòng đầu là N và M; M dòng sau, mỗi dòng u v t là tuyến đường hai chiều xây trong thời gian t.', 'Ra: thời gian sớm nhất để các trọng điểm liên thông, biết thời gian chung bằng thời gian của tuyến lâu nhất được chọn.'],
    io: [
      ['3 3\n1 2 5\n2 3 2\n1 3 4', '4'],
      ['4 4\n1 2 1\n2 3 1\n3 4 9\n1 4 3', '3'],
      ['2 1\n1 2 7', '7', 'Chỉ có một tuyến đường.'],
      ['4 6\n1 2 5\n1 3 5\n1 4 5\n2 3 5\n2 4 5\n3 4 5', '5', 'Mọi tuyến đều mất thời gian như nhau.'],
      ['3 3\n1 2 1\n1 2 9\n2 3 4', '4', 'Hai tuyến nối cùng hai trọng điểm.'],
      ['3 2\n1 2 10\n2 3 9', '10', 'Phải so theo giá trị số.'],
      ['3 3\n1 2 4\n2 3 4\n1 3 4', '4', 'Các tuyến có thời gian bằng nhau.'],
      ['4 3\n1 2 1\n1 3 2\n1 4 3', '3', 'Mọi trọng điểm nối với trọng điểm 1.'],
      ['4 4\n3 4 9\n1 2 1\n1 3 8\n2 4 7', '8', 'Các tuyến chưa sắp xếp theo thời gian.'],
      ['5 6\n1 2 3\n2 3 3\n1 3 3\n3 4 20\n4 5 4\n3 5 25', '20', 'Hai vùng chỉ nối với nhau bằng tuyến lâu.'],
      ['4 5\n2 4 5\n1 2 10\n1 4 10\n2 3 8\n3 4 9\n', '10', 'Trọng điểm 1 chỉ có các tuyến lâu.'],
    ],
    large: [[() => `1000 9999\n${lines(999, (i) => `${i + 1} ${i + 2} ${((i * 7919) % 100000) + 1}`)}\n${lines(9000, (i) => `${(i % 1000) + 1} ${((i % 1000) + 2 + Math.floor(i / 1000)) % 1000 + 1} ${((i * 104729) % 100000) + 1}`)}`, '13000', '1000 trọng điểm, gần 10000 tuyến đường.']],
    sol: 'n, m = map(int, input().split())\ne = []\nfor _ in range(m):\n    u, v, t = map(int, input().split())\n    e.append((t, u, v))\ne.sort()\ncha = list(range(n + 1))\n\ndef goc(x):\n    while cha[x] != x:\n        cha[x] = cha[cha[x]]\n        x = cha[x]\n    return x\n\nnhom = n\nkq = 0\nfor t, u, v in e:\n    a, b = goc(u), goc(v)\n    if a != b:\n        cha[a] = b\n        kq = t\n        nhom -= 1\n        if nhom == 1:\n            break\nprint(kq)',
    hints: ['Sắp các tuyến đường tăng dần theo thời gian rồi thêm dần như thuật toán Kruskal.', 'Dùng DSU để biết hai trọng điểm đã liên thông chưa. Tuyến cuối cùng được thêm vào chính là đáp án.'],
  }),
  vnoi('b20-63', 'dhfrbus', 'Vé xe miễn phí', 5, 'Dijkstra trên trạng thái mở rộng', 'Trạng thái gồm nút đang đứng và số vé đã dùng. Mỗi tuyến xe hoặc trả tiền, hoặc dùng thêm một vé, rồi chạy Dijkstra trên các trạng thái đó.', {
    format: ['Vào: dòng đầu là n m k s t; m dòng sau, mỗi dòng i j c là tuyến xe hai chiều giá c đồng.', 'Ra: chi phí nhỏ nhất đi từ s tới t khi dùng không quá k vé miễn phí.'],
    io: [
      ['4 3 1 1 4\n1 2 5\n2 3 7\n3 4 2', '7'],
      ['6 7 1 1 6\n1 2 2\n2 3 2\n3 6 2\n1 4 1\n4 5 1\n5 6 30\n2 5 9', '2'],
      ['4 3 5 1 4\n1 2 5\n2 3 7\n3 4 2', '0', 'Số vé nhiều hơn số tuyến phải đi.'],
      ['3 2 1 2 2\n1 2 3\n2 3 4', '0', 'Điểm đi trùng điểm đến.'],
      ['5 4 2 1 5\n1 2 4\n2 3 9\n3 4 8\n4 5 3', '7', 'Dùng hai vé cho hai tuyến đắt nhất trên đường 1-2-3-4-5.'],
      ['7 13 1 7 1\n1 2 15\n2 3 2\n3 4 5\n4 5 4\n5 6 14\n6 7 7\n3 6 11\n4 6 6\n3 5 5\n5 7 15\n2 7 0\n1 3 3\n1 7 0\n', '0', 'Có tuyến xe giá 0.'],
      ['2 1 0 1 2\n1 2 5', '5', 'Không có vé miễn phí.'],
      ['2 1 1 1 2\n1 2 5', '0', 'Một vé cho một tuyến.'],
      ['3 3 1 1 3\n1 2 4\n2 3 4\n1 3 9', '0', 'Dùng vé cho tuyến đi thẳng.'],
      ['4 3 1 4 1\n1 2 5\n2 3 7\n3 4 2', '7', 'Đi từ nút cuối về nút đầu.'],
      ['4 4 1 1 4\n1 2 3\n2 4 10\n1 3 5\n3 4 6', '3', 'Có vé thì nên đi đường có tuyến đắt.'],
      ['5 5 2 1 5\n1 2 6\n2 3 6\n3 4 6\n4 5 6\n1 5 30', '0', 'Tuyến đi thẳng rất đắt nhưng dùng vé là đủ.'],
      ['4 4 0 1 4\n1 2 3\n2 4 10\n1 3 5\n3 4 6', '11', 'Không có vé nào.'],
      ['7 8 3 7 2\n1 2 3\n2 3 7\n3 4 14\n4 5 2\n5 6 11\n6 7 1\n1 4 13\n1 3 5\n', '3', 'Có ba vé cho năm tuyến phải đi.'],
      ['2 1 0 1 2\n1 2 500', '500', 'Giá vé 500 và không có vé miễn phí.'],
    ],
    large: [[() => `5000 14999 3 1 5000\n${lines(4999, (i) => `${i + 1} ${i + 2} ${((i * 37) % 1000) + 1}`)}\n${lines(10000, (i) => `${(i % 4990) + 1} ${(i % 4990) + 3 + Math.floor(i / 4990)} ${((i * 7919) % 1000000) + 1}`)}`, '2483845', '5000 nút, gần 15000 tuyến xe, 3 vé.']],
    sol: 'import heapq\n\nn, m, k, s, t = map(int, input().split())\ng = [[] for _ in range(n + 1)]\nfor _ in range(m):\n    i, j, c = map(int, input().split())\n    g[i].append((j, c))\n    g[j].append((i, c))\nINF = float("inf")\nd = [[INF] * (k + 1) for _ in range(n + 1)]\nd[s][0] = 0\nh = [(0, s, 0)]\nwhile h:\n    du, u, dung = heapq.heappop(h)\n    if du > d[u][dung]:\n        continue\n    for v, c in g[u]:\n        if du + c < d[v][dung]:\n            d[v][dung] = du + c\n            heapq.heappush(h, (du + c, v, dung))\n        if dung < k and du < d[v][dung + 1]:\n            d[v][dung + 1] = du\n            heapq.heappush(h, (du, v, dung + 1))\nprint(min(d[t]))',
    hints: ['Gọi d[v][x] là chi phí nhỏ nhất để tới v khi đã dùng x vé.', 'Từ trạng thái (u, x) đi tuyến u - v: trả tiền thì tới (v, x) thêm c đồng, dùng vé thì tới (v, x + 1) không mất tiền. Đáp án là số nhỏ nhất trong d[t].'],
  }),
  vnoi('b20-64', 'qbmst', 'Cây khung nhỏ nhất (HEAP)', 3, 'Cây khung nhỏ nhất: Kruskal', 'Cạnh ngắn nhất không tạo chu trình luôn nằm trong một cây khung nhỏ nhất, nên xét cạnh theo thứ tự tăng dần.', {
    format: ['Vào: dòng đầu là n và m; m dòng sau, mỗi dòng u v c là một cạnh trọng số c. Đồ thị liên thông.', 'Ra: tổng trọng số cây khung nhỏ nhất.'],
    io: [
      ['4 5\n1 2 3\n2 3 1\n3 4 4\n4 1 2\n1 3 5', '6'],
      ['3 3\n1 2 0\n2 3 0\n1 3 0', '0'],
      ['2 1\n1 2 9', '9', 'Hai đỉnh, một cạnh.'],
      ['4 6\n1 2 1\n2 3 1\n3 4 1\n4 1 1\n1 3 1\n2 4 1', '3', 'Mọi cạnh bằng nhau.'],
      ['3 3\n1 2 5\n1 2 1\n2 3 2', '3', 'Hai cạnh nối cùng hai đỉnh.'],
      ['3 3\n1 2 12\n1 3 2\n2 3 8', '10', 'Phải so theo giá trị số.'],
      ['4 3\n1 2 5\n2 3 5\n3 4 5', '15', 'Đồ thị đã là một cây.'],
      ['4 5\n1 2 1\n2 3 2\n1 3 3\n3 4 10\n2 4 9', '12', 'Cạnh tạo thành vòng phải bỏ qua.'],
      ['5 5\n5 4 3\n4 3 1\n3 5 2\n1 2 7\n2 3 6', '16', 'Các cạnh ghi từ số lớn về số nhỏ.'],
    ],
    large: [[() => `10000 15000\n${lines(9999, (i) => `${i + 1} ${i + 2} ${(i * 7919) % 10001}`)}\n${lines(5001, (i) => `${i + 1} ${i + 3} ${(i * 104729) % 10001}`)}`, '39107027', '10000 đỉnh, 15000 cạnh.']],
    sol: 'import sys\n\ndata = sys.stdin.read().split()\nn, m = int(data[0]), int(data[1])\ne = sorted((int(data[2 + 3 * i + 2]), int(data[2 + 3 * i]), int(data[2 + 3 * i + 1])) for i in range(m))\ncha = list(range(n + 1))\n\ndef goc(x):\n    while cha[x] != x:\n        cha[x] = cha[cha[x]]\n        x = cha[x]\n    return x\n\ntong = 0\nfor c, u, v in e:\n    a, b = goc(u), goc(v)\n    if a != b:\n        cha[a] = b\n        tong += c\nprint(tong)',
    hints: ['Sắp các cạnh tăng dần theo trọng số rồi xét lần lượt.', 'Dùng DSU: hai đầu cạnh chưa cùng nhóm thì lấy cạnh đó, cộng trọng số và gộp hai nhóm.'],
  }),

  // Chương 22: Cấu trúc dữ liệu nâng cao
  vnoi('b22-61', 'ioibin', 'Các thùng nước', 3, 'DSU: gộp nhóm và hỏi cùng nhóm', 'Mở van là gộp hai nhóm, câu hỏi là so sánh gốc của hai thùng. DSU làm cả hai việc gần như tức thì.', {
    format: ['Vào: dòng đầu là P; P dòng sau, mỗi dòng X Y Z. Z = 1 là mở van giữa X và Y, Z = 2 là câu hỏi.', 'Ra: với mỗi câu hỏi, in 1 nếu X và Y thông nhau, ngược lại in 0, mỗi số một dòng.'],
    io: [
      ['5\n1 2 1\n2 3 1\n1 3 2\n1 4 2\n3 4 2', '1\n0\n0'],
      ['3\n5 5 2\n4 9 1\n9 4 2', '1\n1'],
      ['4\n1 2 2\n1 2 1\n2 1 1\n2 1 2', '0\n1', 'Mở lại một van đã mở.'],
      ['6\n1 2 1\n3 4 1\n2 3 1\n1 4 2\n5 1 2\n5 6 2', '1\n0\n0', 'Nước chảy qua nhiều van liên tiếp.'],
      ['1\n5 5 2', '1', 'Hỏi một thùng với chính nó.'],
      ['4\n1 2 1\n1 2 1\n2 1 2\n3 1 2', '1\n0', 'Mở một van hai lần.'],
      ['5\n1 2 1\n3 4 1\n1 3 2\n2 4 1\n1 3 2', '0\n1', 'Hỏi trước và sau khi nối hai nhóm.'],
      ['3\n10 20 1\n20 10 2\n10 2 2', '1\n0', 'Số của thùng có hai chữ số.'],
      ['4\n1 2 1\n3 2 1\n3 1 2\n1 4 2', '1\n0', 'Hai thùng thông nhau qua thùng thứ ba.'],
    ],
    large: [[() => {
      const r = rng(7);
      return `7000\n${lines(7000, (i) => `${r(3000) + 1} ${r(3000) + 1} ${i % 7 < 5 ? 1 : 2}`)}`;
    }, '0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n1\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n1\n0\n0\n1\n0\n0\n0\n0\n0\n0\n1\n0\n1\n0\n0\n0\n1\n0\n1\n0\n1\n1\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n1\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n1\n0\n1\n1\n0\n0\n1\n0\n1\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n1\n0\n1\n0\n0\n0\n1\n0\n0\n1\n0\n0\n0\n1\n0\n1\n1\n0\n0\n1\n0\n1\n0\n1\n0\n1\n0\n0\n0\n0\n1\n1\n1\n0\n0\n1\n0\n1\n0\n0\n1\n1\n1\n0\n0\n0\n1\n1\n1\n0\n0\n1\n1\n0\n1\n1\n0\n1\n0\n0\n0\n0\n0\n0\n1\n0\n1\n0\n1\n1\n1\n1\n1\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n1\n1\n0\n1\n0\n0\n0\n0\n0\n1\n0\n0\n1\n1\n1\n1\n0\n1\n1\n1\n0\n1\n1\n0\n1\n1\n1\n0\n1\n0\n0\n1\n1\n0\n0\n1\n1\n1\n1\n0\n1\n0\n0\n0\n1\n1\n1\n0\n0\n1\n1\n1\n1\n1\n0\n1\n0\n0\n1\n1\n0\n0\n1\n0\n0\n1\n1\n0\n1\n0\n0\n1\n0\n1\n0\n0\n0\n0\n0\n1\n0\n1\n1\n1\n1\n1\n0\n0\n1\n0\n0\n0\n0\n1\n1\n1\n1\n0\n0\n0\n1\n0\n1\n0\n0\n0\n0\n0\n0\n1\n0\n1\n1\n1\n0\n0\n1\n0\n1\n1\n1\n0\n0\n1\n0\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n0\n1\n0\n0\n1\n0\n0\n1\n1\n0\n1\n1\n0\n1\n0\n0\n1\n0\n0\n0\n0\n1\n1\n0\n1\n1\n0\n0\n1\n0\n0\n0\n0\n1\n0\n1\n0\n1\n1\n1\n0\n1\n1\n0\n1\n1\n0\n1\n1\n0\n1\n1\n1\n0\n1\n0\n1\n0\n0\n0\n1\n0\n1\n1\n1\n0\n0\n1\n0\n1\n1\n1\n0\n1\n1\n0\n1\n1\n0\n1\n0\n0\n0\n1\n1\n1\n0\n0\n1\n0\n0\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n1\n1\n0\n1\n1\n0\n0\n0\n0\n1\n1\n1\n0\n0\n1\n1\n0\n0\n1\n1\n0\n0\n0\n0\n0\n1\n1\n1\n0\n1\n0\n1\n0\n1\n1\n1\n1\n1\n0\n1\n1\n1\n0\n1\n0\n1\n0\n0\n1\n1\n1\n1\n1\n1\n0\n0\n1\n0\n1\n1\n0\n0\n1\n0\n1\n1\n1\n1\n1\n1\n0\n1\n0\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n1\n1\n0\n0\n1\n1\n0\n0\n1\n1\n1\n1\n1\n1\n1\n0\n1\n1\n0\n0\n1\n1\n1\n0\n0\n1\n0\n0\n1\n1\n1\n1\n1\n1\n1\n0\n1\n1\n0\n0\n0\n1\n1\n0\n1\n1\n0\n0\n1\n1\n1\n0\n1\n1\n1\n1\n0\n1\n1\n1\n1\n0\n0\n1\n1\n1\n1\n1\n0\n0\n1\n1\n1\n0\n0\n0\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n0\n1\n1\n0\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n1\n0\n1\n1\n1\n1\n1\n0\n1\n0\n0\n1\n0\n1\n1\n1\n0\n1\n1\n0\n1\n1\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n0\n1\n1\n1\n0\n1\n1\n1\n1\n0\n0\n0\n1\n1\n0\n1\n0\n1\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n0\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n1\n0\n0\n0\n0\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n0\n1\n1\n0\n1\n0\n1\n1\n1\n1\n0\n1\n1\n0\n1\n1\n1\n0\n1\n1\n0\n1\n0\n1\n0\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n0\n1\n1\n1\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n0\n1\n0\n1\n1\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n1\n0\n1\n0\n1\n1\n1\n1\n1\n1\n1\n0\n1\n0\n1\n0\n0\n0\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n0\n0\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n0\n0\n1\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n0\n0\n1\n1\n1\n1\n0\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n0\n1\n1\n1\n1\n1\n0\n1\n1\n1\n1\n0\n1\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n1\n0\n1\n1\n1\n0\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n0\n0\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n1\n0\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n0\n1\n1\n0\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n1\n0\n1\n1\n1\n1\n1\n1\n1\n1\n1\n0\n1\n1\n0\n1\n1\n0\n1\n1\n1\n1\n1\n1\n1\n1', '7000 yêu cầu trên 3000 thùng.']],
    sol: 'import sys\n\ndata = sys.stdin.read().split()\np = int(data[0])\ncha = list(range(10001))\n\ndef goc(x):\n    while cha[x] != x:\n        cha[x] = cha[cha[x]]\n        x = cha[x]\n    return x\n\nkq = []\nfor i in range(p):\n    x, y, z = int(data[1 + 3 * i]), int(data[2 + 3 * i]), int(data[3 + 3 * i])\n    if z == 1:\n        cha[goc(x)] = goc(y)\n    else:\n        kq.append("1" if goc(x) == goc(y) else "0")\nprint("\\n".join(kq))',
    hints: ['Mỗi thùng giữ cha[x]. Gốc của nhóm là thùng có cha là chính nó.', 'Mở van: gán gốc của X làm con của gốc của Y. Câu hỏi: so sánh gốc của X và gốc của Y.'],
  }),
  vnoi('b22-62', 'nkinv', 'Dãy nghịch thế', 4, 'Cây Fenwick: đếm số lớn hơn đã gặp', 'Đi từ trái sang phải, mỗi số tạo nghịch thế với các số đã gặp mà lớn hơn nó. Cây Fenwick trên giá trị đếm việc đó trong O(log).', {
    format: ['Vào: dòng đầu là N; N dòng sau, mỗi dòng một số a[i].', 'Ra: số cặp u < v mà a[u] > a[v].'],
    io: [
      ['4\n4\n3\n2\n1', '6'],
      ['5\n1\n2\n3\n4\n5', '0'],
      ['5\n2\n2\n2\n1\n1', '6', 'Hai số bằng nhau không tạo nghịch thế.'],
      ['1\n7', '0', 'Chỉ có một số.'],
      ['2\n1\n1', '0', 'Hai số bằng nhau.'],
      ['3\n1\n3\n2', '1', 'Chỉ có một cặp ở cuối dãy.'],
      ['2\n2\n1', '1', 'Chỉ có hai số.'],
      ['4\n10\n9\n100\n8', '4', 'Phải so theo giá trị số.'],
      ['5\n3\n1\n3\n1\n3', '3', 'Có số lặp lại.'],
    ],
    large: [[() => `20000\n${lines(20000, (i) => String(((i * 7919) % 60000) + 1))}`, '99971250', 'Dãy 20000 số: duyệt mọi cặp sẽ quá chậm.']],
    sol: 'import sys\n\ndata = sys.stdin.read().split()\nn = int(data[0])\na = list(map(int, data[1:1 + n]))\nM = max(a)\nbit = [0] * (M + 1)\ndem = 0\nfor i, x in enumerate(a):\n    s = 0\n    j = x\n    while j > 0:\n        s += bit[j]\n        j -= j & -j\n    dem += i - s\n    j = x\n    while j <= M:\n        bit[j] += 1\n        j += j & -j\nprint(dem)',
    hints: ['Khi xét a[i], số nghịch thế mới bằng số lượng các số đứng trước lớn hơn a[i], tức i trừ đi số lượng số đứng trước không vượt quá a[i].', 'Dùng cây Fenwick đánh dấu các giá trị đã gặp để đếm số lượng giá trị không vượt quá x.'],
  }),
  vnoi('b22-63', 'mink', 'Huyền thoại Lục Vân Tiên', 4, 'Hàng đợi hai đầu: nhỏ nhất trên cửa sổ trượt', 'Hàng đợi giữ các vị trí có giá trị tăng dần. Phần tử đầu hàng luôn là nhỏ nhất của cửa sổ, mỗi phần tử vào và ra đúng một lần.', {
    format: ['Vào: dòng đầu là T; mỗi bộ test gồm dòng N k và dòng N số A[1..N].', 'Ra: mỗi bộ test in một dòng gồm N - k + 1 số, số thứ j là giá trị nhỏ nhất của A[j..j+k-1].'],
    io: [
      ['1\n5 3\n4 2 5 1 3', '2 1 1'],
      ['2\n3 1\n7 8 9\n2 2\n5 5', '7 8 9\n5'],
      ['1\n4 4\n9 3 7 5', '3', 'k bằng N nên chỉ có một phương án.'],
      ['1\n6 2\n1 1 1 1 1 1', '1 1 1 1 1', 'Mọi số bằng nhau.'],
      ['1\n1 1\n5', '5', 'N = k = 1.'],
      ['1\n5 1\n5 3 1 2 4', '5 3 1 2 4', 'k bằng 1.'],
      ['1\n5 2\n5 4 3 2 1', '4 3 2 1', 'Dãy giảm dần.'],
      ['1\n5 2\n1 2 3 4 5', '1 2 3 4', 'Dãy tăng dần nên số nhỏ nhất luôn rời đoạn.'],
      ['1\n4 2\n10 9 8 11', '9 8 8', 'Phải so theo giá trị số.'],
      ['3\n1 1\n3\n2 1\n4 5\n2 2\n9 7', '3\n4 5\n7', 'Có ba bộ test trong một lần nhập.'],
      ['1\n3 2\n4 14 12\n', '4 12', 'Số nhỏ nhất đứng đầu dãy.'],
    ],
    large: [[() => `2\n17000 16000\n${seq(17000, (i) => ((i * 7919) % 99991) + 1)}\n17000 16500\n${seq(17000, (i) => ((i * 104729) % 1000) + 1)}`, '1 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2\n1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1', 'Hai dãy 17000 số, cửa sổ rất dài.']],
    sol: 'from collections import deque\n\nt = int(input())\nfor _ in range(t):\n    n, k = map(int, input().split())\n    a = list(map(int, input().split()))\n    q = deque()\n    kq = []\n    for i, x in enumerate(a):\n        while q and a[q[-1]] >= x:\n            q.pop()\n        q.append(i)\n        if q[0] <= i - k:\n            q.popleft()\n        if i >= k - 1:\n            kq.append(a[q[0]])\n    print(*kq)',
    hints: ['Giữ trong deque các vị trí có giá trị tăng dần từ đầu tới cuối.', 'Trước khi thêm x, bỏ ở cuối các vị trí có giá trị lớn hơn hoặc bằng x. Bỏ ở đầu vị trí đã ra khỏi cửa sổ. Khi đó a[q[0]] là nhỏ nhất.'],
  }),
  vnoi('b22-64', 'nklineup', 'Xếp hàng', 4, 'Bảng thưa: lớn nhất và nhỏ nhất trên đoạn', 'Dãy không đổi nên dựng trước bảng thưa cho max và min, mỗi câu hỏi trả lời bằng hai đoạn độ dài lũy thừa của 2 phủ kín đoạn cần hỏi.', {
    format: ['Vào: dòng đầu là N và Q; N dòng sau là chiều cao từng con bò; Q dòng sau, mỗi dòng A B.', 'Ra: với mỗi câu hỏi, in hiệu giữa chiều cao lớn nhất và nhỏ nhất trong đoạn từ A tới B, mỗi số một dòng.'],
    io: [
      ['5 3\n3\n1\n4\n1\n5\n1 3\n2 4\n5 5', '3\n3\n0'],
      ['4 2\n10\n1\n10\n1\n1 4\n2 3', '9\n9'],
      ['1 1\n9\n1 1', '0', 'Đoạn chỉ có một con bò.'],
      ['6 3\n2\n2\n2\n2\n2\n8\n1 5\n1 6\n6 6', '0\n6\n0', 'Phần lớn các con bò cao bằng nhau.'],
      ['2 1\n1\n1000000\n1 2', '999999', 'Hai con bò chênh lệch lớn.'],
      ['3 3\n5\n3\n9\n1 1\n1 3\n2 3', '0\n6\n6', 'Hỏi đoạn một con bò, cả hàng và đoạn cuối.'],
      ['4 2\n1\n2\n3\n4\n1 4\n2 3', '3\n1', 'Chiều cao tăng dần.'],
      ['3 1\n10\n9\n100\n1 2', '1', 'Phải so theo giá trị số.'],
      ['5 2\n9\n7\n5\n3\n1\n1 5\n3 5', '8\n4', 'Chiều cao giảm dần.'],
    ],
    large: [[() => `20000 1000\n${lines(20000, (i) => String(((i * 7919) % 9973) + 1))}\n${lines(1000, (i) => { const a = ((i * 104729) % 20000) + 1; const b = ((i * 1299709) % 20000) + 1; return `${Math.min(a, b)} ${Math.max(a, b)}`; })}`, '0\n9972\n9972\n9970\n9726\n9972\n9972\n9971\n9776\n9972\n9972\n9971\n9826\n9972\n9972\n9970\n9948\n9972\n9972\n9971\n9948\n9970\n9972\n9970\n9948\n9971\n9972\n9970\n9951\n9971\n9972\n9972\n9951\n9970\n9972\n9970\n9951\n9971\n9972\n9970\n9951\n9971\n9972\n9970\n9951\n9970\n9972\n9970\n9970\n9972\n9972\n9970\n9951\n9972\n9972\n9970\n9954\n9970\n9972\n9972\n9970\n9971\n9972\n9972\n9954\n9971\n9972\n9972\n9954\n9972\n9971\n9970\n9972\n9972\n9972\n9970\n9957\n9972\n9972\n9970\n9957\n9972\n9971\n9970\n9970\n9972\n9972\n9970\n9957\n9972\n9972\n9969\n9957\n9971\n9972\n9970\n9970\n9971\n9972\n9970\n9960\n9971\n9972\n9969\n9970\n9971\n9971\n9970\n9970\n9971\n9971\n9970\n9963\n9971\n9972\n9966\n9970\n9972\n9972\n9970\n9970\n9972\n9972\n9970\n9966\n9972\n9972\n9963\n9970\n9972\n9972\n9972\n9970\n9971\n9972\n9972\n9963\n9971\n9971\n9963\n9972\n9972\n9971\n9970\n9972\n9972\n9971\n9970\n9966\n9972\n9971\n9960\n9970\n9972\n9971\n9970\n9970\n9972\n9971\n9970\n9969\n9972\n9972\n9957\n9970\n9972\n9972\n9970\n9970\n9971\n9972\n9957\n9970\n9972\n9971\n9957\n9970\n9972\n9971\n9954\n9970\n9971\n9971\n9954\n9972\n9972\n9972\n9957\n9970\n9972\n9972\n9954\n9970\n9972\n9972\n9954\n9971\n9972\n9972\n9954\n9970\n9972\n9972\n9972\n9970\n9971\n9972\n9951\n9972\n9972\n9971\n9951\n9972\n9972\n9971\n9951\n9972\n9972\n9970\n9948\n9972\n9972\n9971\n9948\n9970\n9972\n9971\n9951\n9970\n9972\n9970\n9926\n9971\n9972\n9972\n9948\n9970\n9972\n9972\n9948\n9970\n9972\n9970\n9948\n9971\n9972\n9970\n9701\n9970\n9972\n9971\n8810\n9972\n9972\n9970\n9726\n9972\n9972\n9970\n9948\n9970\n9972\n9972\n9948\n9971\n9972\n9972\n9948\n9971\n9972\n9972\n9948\n9970\n9972\n9972\n9972\n9972\n9972\n9970\n9948\n9972\n9972\n9970\n9948\n9972\n9972\n9971\n9951\n9972\n9972\n9970\n9951\n9972\n9972\n9970\n9951\n9970\n9972\n9970\n9970\n9971\n9972\n9970\n9954\n9971\n9972\n9970\n9954\n9970\n9972\n9970\n9970\n9971\n9971\n9970\n9957\n9971\n9972\n9970\n9957\n9970\n9972\n9970\n9970\n9972\n9972\n9970\n9957\n9972\n9972\n9970\n9957\n9972\n9972\n9972\n9970\n9971\n9972\n9972\n9957\n9971\n9972\n9972\n9960\n9972\n9971\n9970\n9972\n9972\n9971\n9970\n9960\n9972\n9972\n9970\n9963\n9972\n9971\n9970\n9970\n9972\n9971\n9970\n9963\n9972\n9972\n9963\n9960\n9972\n9972\n9970\n9970\n9971\n9972\n9970\n9963\n9971\n9972\n9966\n9970\n9972\n9971\n9963\n9970\n9971\n9971\n9970\n9966\n9971\n9972\n9963\n9970\n9972\n9972\n9960\n9970\n9972\n9972\n9970\n9970\n9972\n9972\n9960\n9970\n9972\n9972\n9972\n9970\n9971\n9972\n9972\n9970\n9971\n9971\n9957\n9972\n9972\n9971\n9960\n9972\n9972\n9971\n9970\n9972\n9972\n9971\n9957\n9970\n9972\n9971\n9957\n9970\n9972\n9971\n9970\n9970\n9972\n9972\n9954\n9970\n9972\n9972\n9954\n9970\n9971\n9972\n9954\n9971\n9972\n9970\n9951\n9970\n9972\n9971\n9951\n9970\n9971\n9971\n9951\n9972\n9972\n9970\n9951\n9970\n9972\n9972\n9951\n9970\n9972\n9972\n9951\n9971\n9972\n9972\n9951\n9970\n9972\n9972\n9948\n9970\n9971\n9972\n9948\n9972\n9972\n9970\n9948\n9972\n9972\n9971\n9801\n9972\n9972\n9970\n9726\n9972\n9972\n9970\n9701\n9970\n9972\n9971\n9676\n9970\n9972\n9970\n9948\n9971\n9972\n9970\n9801\n9970\n9972\n9972\n9851\n9970\n9971\n9970\n9948\n9971\n9972\n9970\n9948\n9970\n9972\n9971\n9948\n9972\n9972\n9970\n9948\n9972\n9972\n9970\n9951\n9972\n9972\n9972\n9951\n9971\n9972\n9972\n9951\n9971\n9972\n9972\n9954\n9970\n9972\n9972\n9972\n9972\n9971\n9970\n9951\n9972\n9972\n9970\n9954\n9972\n9972\n9970\n9954\n9972\n9971\n9970\n9954\n9972\n9972\n9970\n9954\n9972\n9972\n9970\n9970\n9971\n9972\n9970\n9957\n9971\n9972\n9970\n9957\n9971\n9972\n9969\n9970\n9971\n9971\n9970\n9960\n9971\n9972\n9970\n9960\n9971\n9972\n9966\n9970\n9972\n9972\n9970\n9970\n9972\n9972\n9970\n9960\n9972\n9972\n9972\n9970\n9971\n9972\n9972\n9970\n9971\n9972\n9972\n9963\n9972\n9971\n9966\n9972\n9972\n9971\n9970\n9972\n9972\n9972\n9970\n9966\n9972\n9971\n9963\n9970\n9972\n9971\n9970\n9970\n9972\n9972\n9960\n9966\n9972\n9972\n9960\n9970\n9971\n9972\n9970\n9970\n9971\n9972\n9960\n9970\n9972\n9971\n9960\n9970\n9971\n9971\n9970\n9970\n9971\n9970\n9960\n9970\n9972\n9972\n9957\n9970\n9972\n9972\n9970\n9970\n9972\n9972\n9957\n9970\n9972\n9972\n9954\n9970\n9971\n9972\n9972\n9970\n9971\n9970\n9954\n9972\n9972\n9971\n9954\n9972\n9972\n9971\n9970\n9972\n9972\n9970\n9954\n9970\n9972\n9971\n9954\n9970\n9972\n9971\n9970\n9970\n9972\n9970\n9951\n9970\n9972\n9972\n9951\n9970\n9972\n9972\n9948\n9971\n9972\n9970\n9948\n9970\n9972\n9971\n9948\n9970\n9972\n9971\n9948\n9972\n9972\n9970\n9851\n9972\n9972\n9972\n9801\n9970\n9972\n9972\n9726\n9971\n9972\n9972\n8810\n9970\n9972\n9972\n9701\n9970\n9972\n9972\n9776\n9972\n9972\n9970\n9801\n9972\n9972\n9971\n9948\n9972\n9972\n9970\n9948\n9972\n9972\n9970\n9948\n9972\n9972\n9971\n9951\n9970\n9972\n9970\n9951\n9971\n9972\n9970\n9951\n9971\n9972\n9972\n9951\n9970\n9971\n9970\n9951\n9971\n9972\n9970\n9951\n9971\n9972\n9970\n9951\n9972\n9972\n9970\n9970\n9972\n9972\n9970\n9954\n9972\n9972\n9972\n9954\n9971\n9972\n9972\n9970\n9971\n9972\n9972\n9957\n9971\n9972\n9972\n9972\n9972\n9971\n9970\n9972\n9972\n9972\n9970\n9957\n9972\n9972\n9969\n9957\n9972\n9971\n9970\n9970\n9972\n9972\n9970\n9960\n9972\n9972\n9969\n9970\n9971\n9972\n9970\n9970\n9971\n9972\n9970\n9960\n9971\n9972\n9966\n9970\n9971\n9971\n9970\n9970\n9971\n9971\n9970\n9963\n9971\n9972\n9963\n9970\n9972\n9972\n9970\n9970\n9972\n9972\n9970\n9963\n9972\n9972\n9960\n9970\n9971\n9972\n9972\n9970\n9971\n9972\n9972\n9966\n9972\n9971\n9960\n9972\n9972\n9971\n9970\n9972\n9972\n9971\n9970\n9969\n9972\n9971\n9960\n9970\n9972\n9971\n9970\n9970\n9972\n9971\n9957\n9970\n9972\n9972\n9957\n9970\n9972\n9972\n9970\n9970\n9971\n9972\n9954\n9970\n9972\n9971\n9957\n9970\n9972\n9971\n9970\n9970\n9971\n9970\n9954\n9972\n9972\n9972\n9954\n9970\n9972\n9972\n9970\n9970\n9972\n9972\n9954\n9970\n9972\n9972\n9951\n9970\n9972\n9972\n9972\n9970\n9971\n9970\n9951\n9972\n9972\n9971\n9948\n9972\n9972\n9971\n9951\n9972\n9972\n9970\n9951\n9972\n9972\n9971\n9948\n9970\n9972\n9971\n9948\n9970\n9972\n9970\n9948\n9971\n9972\n9972\n9776\n9970\n9972\n9972\n9701\n9971\n9972\n9970', '20000 con bò, 1000 câu hỏi.']],
    sol: 'import sys\n\ndata = sys.stdin.read().split()\nn, q = int(data[0]), int(data[1])\nh = list(map(int, data[2:2 + n]))\nlon, nho = [h], [h]\nj = 1\nwhile (1 << j) <= n:\n    a, b, nua = lon[-1], nho[-1], 1 << (j - 1)\n    so = n - (1 << j) + 1\n    lon.append([max(a[i], a[i + nua]) for i in range(so)])\n    nho.append([min(b[i], b[i + nua]) for i in range(so)])\n    j += 1\nkq = []\nfor t in range(q):\n    l, r = int(data[2 + n + 2 * t]) - 1, int(data[3 + n + 2 * t])\n    k = (r - l).bit_length() - 1\n    cao = max(lon[k][l], lon[k][r - (1 << k)])\n    thap = min(nho[k][l], nho[k][r - (1 << k)])\n    kq.append(cao - thap)\nprint("\\n".join(map(str, kq)))',
    hints: ['lon[j][i] là chiều cao lớn nhất của 2 mũ j con bò bắt đầu từ i, dựng từ hai nửa lon[j - 1].', 'Đoạn độ dài L được phủ bởi hai đoạn độ dài 2 mũ k (k lớn nhất mà 2 mũ k không vượt quá L), một đoạn tính từ đầu, một đoạn kết thúc ở cuối.'],
  }),

  // Chương 16: Ngăn xếp, hàng đợi và đồ thị
  vnoi('b16-61', 'vmunch', 'Gặm cỏ', 3, 'BFS trên lưới: đường đi ngắn nhất', 'BFS loang từ chỗ Bessie theo từng lớp, nên lần đầu chạm tới chuồng chính là đường ngắn nhất.', {
    format: ['Vào: dòng đầu là R và C; R dòng sau, mỗi dòng C ký tự: "." là cỏ, "*" là đá, "B" là chuồng, "C" là chỗ Bessie đứng.', 'Ra: số ô cỏ Bessie ăn được trên đường ngắn nhất về chuồng.'],
    io: [
      ['3 3\nB..\n.*.\n..C', '4'],
      ['3 4\nB*..\n.*.*\n...C', '5'],
      ['1 2\nBC', '1', 'Bessie đứng ngay cạnh chuồng.'],
      ['4 5\nB....\n****.\n.....\nC****', '11', 'Phải đi vòng qua bức tường đá.'],
      ['3 4\nB.*.\n.**.\n...C', '5', 'Đường về chuồng phải đi lên trên.'],
      ['2 2\nB.\n.C', '2', 'Hai đường ngắn nhất như nhau.'],
      ['6 5\nB....\n...*.\n**.*.\n.C**.\n.....\n.*...\n', '12', 'Phải đi xuống dưới rồi mới vòng về chuồng.'],
      ['3 3\nB..\n...\nC..\n', '2', 'Không có vật cản, có nhiều đường đi.'],
      ['4 1\nC\n.\n.\nB', '3', 'Đồng cỏ chỉ có một cột, hai đầu là Bessie và chuồng.'],
      ['1 4\nC..B', '3', 'Đồng cỏ chỉ có một hàng, hai đầu là Bessie và chuồng.'],
    ],
    large: [[() => {
      const r = rng(11);
      const g: string[][] = Array.from({ length: 100 }, (_, i) => Array.from({ length: 100 }, (_, j) => (i === 0 || j === 99 || r(10) >= 3 ? '.' : '*')));
      g[0][0] = 'B';
      g[99][99] = 'C';
      return `100 100\n${g.map((row) => row.join('')).join('\n')}`;
    }, '198', 'Đồng cỏ 100 x 100.']],
    sol: 'from collections import deque\n\nr, c = map(int, input().split())\ng = [input().strip() for _ in range(r)]\nfor i in range(r):\n    for j in range(c):\n        if g[i][j] == "C":\n            bd = (i, j)\nd = [[-1] * c for _ in range(r)]\nd[bd[0]][bd[1]] = 0\nq = deque([bd])\nwhile q:\n    i, j = q.popleft()\n    if g[i][j] == "B":\n        print(d[i][j])\n        break\n    for x, y in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):\n        if 0 <= x < r and 0 <= y < c and g[x][y] != "*" and d[x][y] < 0:\n            d[x][y] = d[i][j] + 1\n            q.append((x, y))',
    hints: ['Mỗi bước đi sang ô kề cạnh là ăn thêm một ô cỏ, trừ bước cuối vào chuồng. Hãy đếm xem số ô cỏ liên hệ thế nào với số bước.', 'Dùng BFS từ ô C, lưu d[i][j] là số bước ít nhất. Không đi vào ô "*" và không ra ngoài bản đồ.'],
  }),
  vnoi('b16-62', 'vbgrass', 'Bãi cỏ ngon nhất', 3, 'Đếm vùng liên thông trên lưới', 'Mỗi lần gặp một ô "#" chưa thăm là gặp một khóm mới, loang để đánh dấu cả khóm đó.', {
    format: ['Vào: dòng đầu là R và C; R dòng sau, mỗi dòng C ký tự "#" hoặc ".".', 'Ra: số khóm cỏ trên cánh đồng (các ô "#" chung cạnh thuộc cùng một khóm).'],
    io: [
      ['3 4\n#..#\n#...\n..##', '3'],
      ['2 2\n..\n..', '0'],
      ['1 5\n#.#.#', '3', 'Các khóm chỉ có một ô.'],
      ['4 4\n#.#.\n#.#.\n....\n.##.', '3', 'Khóm hai ô nằm dọc và nằm ngang.'],
      ['2 3\n#.#\n###', '1', 'Khóm hình chữ U: phải loang lên trên.'],
      ['2 2\n.#\n##', '1', 'Phải loang sang trái.'],
      ['1 1\n#', '1', 'Cánh đồng một ô.'],
      ['3 3\n#.#\n.#.\n#.#', '5', 'Các ô chéo nhau không cùng khóm.'],
    ],
    large: [[() => {
      const r = rng(13);
      const g = Array.from({ length: 99 }, () => Array<string>(99).fill('.'));
      for (let i = 0; i < 99; i += 3) {
        for (let j = 0; j < 99; j += 3) {
          const k = r(4);
          if (k >= 1) g[i][j] = '#';
          if (k === 2) g[i][j + 1] = '#';
          if (k === 3) g[i + 1][j] = '#';
        }
      }
      return `99 99\n${g.map((row) => row.join('')).join('\n')}`;
    }, '816', 'Cánh đồng 99 x 99.']],
    sol: 'r, c = map(int, input().split())\ng = [input().strip() for _ in range(r)]\nthay = [[False] * c for _ in range(r)]\ndem = 0\nfor i in range(r):\n    for j in range(c):\n        if g[i][j] == "#" and not thay[i][j]:\n            dem += 1\n            thay[i][j] = True\n            st = [(i, j)]\n            while st:\n                a, b = st.pop()\n                for x, y in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):\n                    if 0 <= x < r and 0 <= y < c and g[x][y] == "#" and not thay[x][y]:\n                        thay[x][y] = True\n                        st.append((x, y))\nprint(dem)',
    hints: ['Duyệt mọi ô. Gặp ô "#" chưa đánh dấu thì tăng số khóm lên 1.', 'Từ ô đó dùng ngăn xếp hoặc hàng đợi đánh dấu mọi ô "#" kề cạnh, để không đếm lại khóm này.'],
  }),
  vnoi('b16-63', 'nkguard', 'Bảo vệ nông trang', 4, 'Loang vùng cùng độ cao, kề 8 hướng', 'Mỗi đỉnh đồi là một vùng cùng độ cao, nên loang cả vùng rồi xem có ô kề nào cao hơn không.', {
    format: ['Vào: dòng đầu là N và M; N dòng sau, mỗi dòng M số là độ cao các ô.', 'Ra: số đỉnh đồi. Hai ô kề nhau khi chung cạnh hoặc chung góc.'],
    io: [
      ['3 3\n1 1 1\n1 5 1\n1 1 1', '1'],
      ['2 3\n3 1 3\n3 1 3', '2'],
      ['2 2\n7 7\n7 7', '1', 'Cả bản đồ bằng phẳng.'],
      ['3 3\n5 0 0\n0 5 0\n0 0 5', '1', 'Hai ô chung góc cũng là kề nhau.'],
      ['1 1\n5', '1', 'Bản đồ một ô.'],
      ['1 4\n1 2 2 1', '1', 'Đỉnh đồi gồm hai ô cao bằng nhau.'],
      ['3 4\n3 3 2 3\n2 1 0 1\n3 0 0 0\n', '3', 'Đỉnh đồi nằm ở mép của nông trang.'],
      ['2 3\n1 2 4\n4 2 1\n', '2', 'Hai đỉnh đồi ở hai góc đối diện.'],
      ['5 2\n2 3\n1 3\n0 0\n2 1\n0 0\n', '2', 'Có vùng đất phẳng và vùng thấp ở giữa.'],
      ['1 3\n9 10 9', '1', 'Độ cao có cả số một chữ số và số hai chữ số.'],
    ],
    large: [[() => {
      const r = rng(17);
      return `150 150\n${lines(150, () => seq(150, () => r(5)))}`;
    }, '1750', 'Bản đồ 150 x 150 có nhiều vùng bằng phẳng.']],
    sol: 'import sys\nfrom collections import deque\n\ndata = sys.stdin.read().split()\nn, m = int(data[0]), int(data[1])\nh = [list(map(int, data[2 + i * m: 2 + (i + 1) * m])) for i in range(n)]\nthay = [[False] * m for _ in range(n)]\ndem = 0\nfor si in range(n):\n    for sj in range(m):\n        if thay[si][sj]:\n            continue\n        thay[si][sj] = True\n        q = deque([(si, sj)])\n        dinh = True\n        while q:\n            i, j = q.popleft()\n            for x in range(max(0, i - 1), min(n, i + 2)):\n                for y in range(max(0, j - 1), min(m, j + 2)):\n                    if h[x][y] > h[i][j]:\n                        dinh = False\n                    elif h[x][y] == h[i][j] and not thay[x][y]:\n                        thay[x][y] = True\n                        q.append((x, y))\n        if dinh:\n            dem += 1\nprint(dem)',
    hints: ['Loang từ một ô chưa thăm sang mọi ô kề (8 hướng) có cùng độ cao.', 'Trong lúc loang, nếu gặp ô kề cao hơn thì vùng này không phải đỉnh đồi. Loang hết vùng rồi mới quyết định có đếm hay không.'],
  }),
  vnoi('b16-64', 'ads', 'Quảng cáo', 4, 'Đếm chu trình độc lập bằng DSU', 'Mỗi con đường nối hai đại lý đã thông nhau tạo thêm đúng một chu trình có đoạn đường mới, nên đáp án là số con đường như vậy.', {
    format: ['Vào: dòng đầu là N và M; M dòng sau, mỗi dòng là hai đại lý được nối bởi một con đường.', 'Ra: số nhân viên nhiều nhất có thể phân công.'],
    io: [
      ['4 4\n1 2\n2 3\n3 1\n3 4', '1'],
      ['3 2\n1 2\n2 3', '0'],
      ['6 6\n1 2\n2 3\n3 1\n4 5\n5 6\n6 4', '2', 'Hai cụm đại lý tách rời nhau.'],
      ['4 6\n1 2\n1 3\n1 4\n2 3\n2 4\n3 4', '3', 'Mọi cặp đại lý đều có đường nối.'],
      ['3 3\n1 2\n2 3\n3 1', '1', 'Ba đại lý nối vòng.'],
      ['5 5\n2 5\n1 4\n2 3\n1 2\n4 5\n', '1', 'Mọi cạnh tạo thành một vòng.'],
    ],
    large: [[() => {
      const r = rng(19);
      const seen = new Set<string>();
      const out: string[] = [];
      while (out.length < 5000) {
        const u = r(2000) + 1;
        const v = r(2000) + 1;
        const key = u < v ? `${u} ${v}` : `${v} ${u}`;
        if (u !== v && !seen.has(key)) {
          seen.add(key);
          out.push(`${u} ${v}`);
        }
      }
      return `2000 5000\n${out.join('\n')}`;
    }, '3017', '2000 đại lý, 5000 con đường.']],
    sol: 'n, m = map(int, input().split())\ncha = list(range(n + 1))\n\ndef goc(x):\n    while cha[x] != x:\n        cha[x] = cha[cha[x]]\n        x = cha[x]\n    return x\n\ndem = 0\nfor _ in range(m):\n    u, v = map(int, input().split())\n    a, b = goc(u), goc(v)\n    if a == b:\n        dem += 1\n    else:\n        cha[a] = b\nprint(dem)',
    hints: ['Một hành trình là một chu trình. Thử thêm từng con đường vào bản đồ và xem khi nào xuất hiện chu trình mới.', 'Dùng DSU: con đường nối hai đại lý đã cùng nhóm thì tạo thêm một hành trình, ngược lại thì gộp hai nhóm.'],
  }),

  // Chương 21: Quy hoạch động nâng cao
  vnoi('b21-61', 'lem3', 'TRIP', 4, 'Quy hoạch động trạng thái: đi qua mọi đỉnh', 'Trạng thái gồm tập các nước đã đi và nước đang đứng. Thứ tự đi trước đó không quan trọng, nên số trạng thái chỉ là 2 mũ N nhân N.', {
    format: ['Vào: dòng đầu là N; N dòng sau, dòng i gồm N số, số thứ j là giá vé từ nước i tới nước j.', 'Ra: chi phí nhỏ nhất của hành trình đi qua mỗi nước đúng một lần.'],
    io: [
      ['3\n0 1 9\n9 0 1\n1 9 0', '2'],
      ['4\n0 5 1 9\n5 0 9 2\n1 9 0 9\n9 2 9 0', '8'],
      ['6\n0 3 3 3 3 3\n3 0 3 3 3 3\n3 3 0 3 3 3\n3 3 3 0 3 3\n3 3 3 3 0 3\n3 3 3 3 3 0', '15', 'Mọi vé cùng giá.'],
      ['4\n0 1 100 100\n100 0 100 1\n1 100 0 100\n100 100 100 0', '3', 'Giá vé hai chiều khác nhau.'],
      ['5\n0 5 26 26 30\n22 0 17 13 2\n23 30 0 28 26\n29 9 19 0 5\n7 4 6 11 0\n', '29', 'Năm nước, giá vé hai chiều khác nhau.'],
      ['1\n0', '0', 'Chỉ có một nước.'],
      ['2\n0 5\n3 0', '3', 'Hai nước.'],
      ['2\n0 7\n7 0', '7', 'Chỉ có hai nước.'],
      ['3\n0 5 1\n5 0 1\n1 1 0', '2', 'Nước cuối nằm ở giữa hành trình.'],
      ['4\n0 1 1 1\n9 0 9 9\n9 9 0 9\n9 9 9 0', '19', 'Từ nước đầu đi đâu cũng rẻ nhưng chỉ đi được một lần.'],
      ['2\n0 500\n300 0', '300', 'Giá vé đều từ 300 trở lên.'],
    ],
    large: [[() => {
      const r = rng(23);
      return `11\n${lines(11, (i) => seq(11, (j) => (i === j ? 0 : r(10000) + 1)))}`;
    }, '10694', '11 nước.']],
    sol: 'n = int(input())\nc = [list(map(int, input().split())) for _ in range(n)]\nINF = float("inf")\nf = [[INF] * n for _ in range(1 << n)]\nfor v in range(n):\n    f[1 << v][v] = 0\nfor mask in range(1, 1 << n):\n    for v in range(n):\n        cur = f[mask][v]\n        if cur == INF:\n            continue\n        for w in range(n):\n            if not mask >> w & 1:\n                nm = mask | 1 << w\n                if cur + c[v][w] < f[nm][w]:\n                    f[nm][w] = cur + c[v][w]\nprint(min(f[(1 << n) - 1]))',
    hints: ['Gọi f[mask][v] là chi phí nhỏ nhất khi đã đi qua tập nước mask (biểu diễn bằng bit) và đang đứng ở nước v.', 'Từ f[mask][v] bay tới nước w chưa có trong mask: cập nhật f[mask | 1 << w][w]. Đáp án là số nhỏ nhất của f[tập đầy đủ][v].'],
  }),
  vnoi('b21-62', 'qbselect', 'VOI 06 Bài 1 - Chọn ô', 4, 'Quy hoạch động bitmask theo cột', 'Mỗi cột chỉ có 4 ô nên cách chọn trong một cột là một mặt nạ 4 bit. Hai cột liền nhau hợp lệ khi hai mặt nạ không có bit chung.', {
    de: 'Cho bảng gồm 4 hàng, n cột, mỗi ô ghi một số nguyên. Chọn ít nhất một ô sao cho không có hai ô nào được chọn mà chung cạnh. Tìm tổng lớn nhất của các ô được chọn.',
    format: ['Vào: dòng đầu là n; bốn dòng sau, mỗi dòng n số là một hàng của bảng 4 × n.', 'Ra: tổng lớn nhất của một tập ô khác rỗng, không có hai ô nào chung cạnh.'],
    io: [
      ['2\n1 2\n3 4\n5 6\n7 8', '18'],
      ['1\n-5\n-2\n-7\n-1', '-1'],
      ['3\n0 0 0\n0 0 0\n0 0 0\n0 0 0', '0', 'Toàn số 0.'],
      ['4\n5 -1 5 -1\n-1 5 -1 5\n5 -1 5 -1\n-1 5 -1 5', '40', 'Các số lớn xếp kiểu bàn cờ.'],
      ['1\n1\n2\n3\n4', '6', 'Bảng 4 x 1.'],
      ['1\n5\n-1\n-1\n5', '10', 'Chọn ô đầu và ô cuối của cột.'],
      ['2\n-3 -5\n-2 -9\n-8 -7\n-6 -4', '-2', 'Mọi ô đều âm nên phải chọn đúng một ô.'],
      ['3\n5 5 5\n5 5 5\n5 5 5\n5 5 5', '30', 'Mọi ô bằng nhau.'],
      ['2\n9 8\n-1 -1\n-1 -1\n7 9', '18', 'Hàng đầu và hàng cuối có số lớn.'],
      ['2\n2 8\n-6 -5\n4 5\n-6 -4\n', '13', 'Hai ô tốt nhất nằm cùng một cột.'],
      ['1\n-500\n-200\n-300\n-400', '-200', 'Mọi ô đều từ -200 trở xuống.'],
    ],
    large: [[() => {
      const r = rng(29);
      return `3000\n${lines(4, () => seq(3000, () => r(60001) - 30000))}`;
    }, '60010503', 'Bảng 4 x 3000.']],
    sol: 'import sys\n\ndata = list(map(int, sys.stdin.read().split()))\nn = data[0]\na = [data[1 + i * n: 1 + (i + 1) * n] for i in range(4)]\nmat_na = [s for s in range(16) if s & (s >> 1) == 0]\nhop = [[y for y in range(len(mat_na)) if mat_na[x] & mat_na[y] == 0] for x in range(len(mat_na))]\nf = [0] * len(mat_na)\nfor j in range(n):\n    gia = [sum(a[i][j] for i in range(4) if s >> i & 1) for s in mat_na]\n    if j == 0:\n        f = gia\n    else:\n        f = [gia[x] + max(f[y] for y in hop[x]) for x in range(len(mat_na))]\nlon = max(max(hang) for hang in a)\nprint(max(f) if lon > 0 else lon)',
    hints: ['Gọi f[j][s] là tổng lớn nhất khi xét xong cột j và cột j chọn các ô theo mặt nạ s (không có hai bit 1 liền nhau).', 'f[j][s] = tổng các ô của s ở cột j + max f[j - 1][t] với s & t == 0. Cẩn thận: tập ô phải khác rỗng, nên khi mọi số đều âm thì đáp án là số lớn nhất.'],
  }),
  vnoi('b21-63', 'mixup2', 'Đàn bò hỗn loạn', 5, 'Quy hoạch động bitmask: đếm hoán vị', 'Đếm thứ tự xếp theo tập bò đã đứng vào hàng và cô bò đứng cuối. Cô tiếp theo chỉ cần chênh lệch đủ lớn với cô đứng cuối.', {
    format: ['Vào: dòng đầu là N và K; N dòng sau, mỗi dòng là số seri của một cô bò.', 'Ra: số cách xếp hàng sao cho hai cô đứng cạnh nhau có số seri chênh lệch lớn hơn K.'],
    io: [
      ['5 1\n1\n2\n3\n4\n5', '14'],
      ['4 5\n1\n3\n9\n12', '8'],
      ['4 100\n1\n2\n3\n4', '0', 'Không có cách xếp nào.'],
      ['6 1\n10\n20\n30\n40\n50\n60', '720', 'Mọi cách xếp đều thỏa mãn.'],
      ['1 5\n7', '1', 'Chỉ có một cô bò.'],
      ['2 3\n1\n4', '0', 'Chênh lệch đúng bằng K không được tính.'],
      ['2 1\n5\n9', '2', 'Hai cô bò chênh lệch lớn hơn K.'],
      ['3 1\n1\n2\n3', '0', 'Không có cách xếp nào.'],
      ['3 1\n1\n3\n5', '6', 'Mọi cách xếp đều được.'],
      ['2 3\n1\n5', '2', 'Chênh lệch chỉ lớn hơn K đúng 1.'],
      ['4 1\n3\n4\n2\n1', '2', 'Các số seri chưa sắp xếp.'],
    ],
    large: [[() => {
      const r = rng(31);
      const s = new Set<number>();
      while (s.size < 11) s.add(r(25000) + 1);
      return `11 3000\n${[...s].join('\n')}`;
    }, '34560', '11 cô bò.']],
    sol: 'import sys\n\ndata = list(map(int, sys.stdin.read().split()))\nn, k = data[0], data[1]\ns = data[2:2 + n]\nduoc = [[abs(s[i] - s[j]) > k for j in range(n)] for i in range(n)]\nf = [[0] * n for _ in range(1 << n)]\nfor i in range(n):\n    f[1 << i][i] = 1\nfor mask in range(1, 1 << n):\n    for i in range(n):\n        c = f[mask][i]\n        if c:\n            for j in range(n):\n                if not mask >> j & 1 and duoc[i][j]:\n                    f[mask | 1 << j][j] += c\nprint(sum(f[(1 << n) - 1]))',
    hints: ['Gọi f[mask][i] là số cách xếp các cô bò trong tập mask sao cho cô i đứng cuối.', 'Thêm cô j chưa có trong mask vào cuối hàng khi |s[i] - s[j]| > K. Đáp án là tổng f[tập đầy đủ][i].'],
  }),
  vnoi('b21-64', 'atcoder_dp_s', 'Atcoder Educational DP Contest S - Digit Sum', 5, 'Quy hoạch động chữ số', 'Đi từ chữ số đầu của K. Khi một chữ số đã nhỏ hơn chữ số tương ứng của K, các chữ số sau được chọn tự do, nên chỉ cần nhớ tổng chữ số chia cho D dư bao nhiêu.', {
    format: ['Vào: dòng một là số K (có thể dài hàng trăm chữ số), dòng hai là D.', 'Ra: số lượng số từ 1 tới K có tổng các chữ số chia hết cho D, lấy dư cho 1000000007.'],
    io: [
      ['20\n3', '6'],
      ['100\n1', '100'],
      ['9\n10', '0', 'Không có số nào.'],
      ['1000\n7', '139', 'K có bốn chữ số.'],
      ['1\n1', '1', 'K = 1, D = 1.'],
      ['10\n1', '10', 'K có hai chữ số, D bằng 1.'],
      ['25\n5', '4', 'K có hai chữ số.'],
      ['99\n9', '11', 'K gồm toàn chữ số 9.'],
      ['10\n10', '0', 'Không có số nào thỏa mãn.'],
      ['19\n10', '1', 'Chính K thỏa mãn.'],
      ['18\n10', '0', 'K nhỏ hơn số đầu tiên thỏa mãn đúng 1.'],
      ['5\n100', '0', 'D lớn hơn mọi tổng chữ số.'],
    ],
    large: [[() => {
      const r = rng(37);
      return `${Array.from({ length: 300 }, (_, i) => (i === 0 ? 9 : r(10))).join('')}\n58`;
    }, '137323683', 'K có 300 chữ số.']],
    sol: 'K = input().strip()\nD = int(input())\nM = 10 ** 9 + 7\nf = [0] * D\nchat = 0\nfor ch in K:\n    c = int(ch)\n    g = [0] * D\n    for r in range(D):\n        v = f[r]\n        if v:\n            for x in range(10):\n                g[(r + x) % D] = (g[(r + x) % D] + v) % M\n    for x in range(c):\n        g[(chat + x) % D] += 1\n    f = g\n    chat = (chat + c) % D\nprint((f[0] + (1 if chat == 0 else 0) - 1) % M)',
    hints: ['Đếm các số từ 0 tới K có cùng số chữ số với K (cho phép số 0 ở đầu), rồi bỏ số 0 ra.', 'f[r] là số cách đã chắc chắn nhỏ hơn K với tổng chữ số chia D dư r. Thêm chữ số mới x thì r chuyển thành (r + x) % D. Ngoài ra giữ riêng nhánh còn bằng đúng K.'],
  }),

  // Chương 12: Bảng hai chiều
  vnoi('b12-61', 'bonus', 'VOI 11 Bài 1 - Phần thưởng', 4, 'Tổng tiền tố hai chiều', 'Bảng tổng tiền tố cho tổng mọi hình chữ nhật bằng bốn phép cộng trừ, nên thử hết các hình vuông k × k vẫn nhanh.', {
    de: 'Bảng gồm n hàng, n cột, mỗi ô có một món quà với giá trị cho trước. Được chọn một hình vuông k × k nằm trọn trong bảng và nhận mọi món quà trong đó. Tìm tổng giá trị lớn nhất nhận được.',
    format: ['Vào: dòng đầu là n và k; n dòng sau, mỗi dòng n số là giá trị món quà trong từng ô.', 'Ra: tổng giá trị lớn nhất của các ô trong một hình vuông k × k nằm trọn trong bảng.'],
    io: [
      ['3 2\n1 2 3\n4 5 6\n7 8 9', '28'],
      ['2 2\n1 1\n1 1', '4'],
      ['3 1\n5 1 1\n1 1 1\n1 1 9', '9', 'Hình vuông 1 x 1.'],
      ['4 2\n9 9 0 0\n9 9 0 0\n0 0 8 8\n0 0 8 8', '36', 'Hình vuông tốt nhất ở góc trên bên trái.'],
      ['1 1\n0\n', '0', 'Bảng một ô có giá trị 0.'],
      ['3 3\n1 1 1\n1 1 1\n1 1 1', '9', 'k bằng n.'],
    ],
    large: [[() => {
      const r = rng(43);
      return `200 80\n${lines(200, () => seq(200, () => r(1001)))}`;
    }, '3282057', 'Bảng 200 x 200, hình vuông 80 x 80.']],
    sol: 'import sys\n\ndata = sys.stdin.read().split()\nn, k = int(data[0]), int(data[1])\nS = [[0] * (n + 1) for _ in range(n + 1)]\nfor i in range(n):\n    hang = data[2 + i * n: 2 + (i + 1) * n]\n    duoi, tren = S[i + 1], S[i]\n    for j in range(n):\n        duoi[j + 1] = duoi[j] + tren[j + 1] - tren[j] + int(hang[j])\nbest = 0\nfor i in range(k, n + 1):\n    for j in range(k, n + 1):\n        v = S[i][j] - S[i - k][j] - S[i][j - k] + S[i - k][j - k]\n        if v > best:\n            best = v\nprint(best)',
    hints: ['Gọi S[i][j] là tổng các ô trong hình chữ nhật từ ô (1, 1) tới ô (i, j).', 'Tổng hình vuông có góc dưới phải (i, j) là S[i][j] - S[i - k][j] - S[i][j - k] + S[i - k][j - k].'],
  }),
  vnoi('b12-62', 'qbmax', 'Đường đi có tổng lớn nhất', 4, 'Quy hoạch động trên bảng', 'Tổng lớn nhất để tới một ô chỉ phụ thuộc ba ô ở cột trước, nên tính lần lượt từng cột từ trái sang phải.', {
    format: ['Vào: dòng đầu là m và n; m dòng sau, mỗi dòng n số của bảng.', 'Ra: tổng lớn nhất trên đường đi từ một ô của cột 1 tới một ô của cột n, mỗi bước sang cột kế tiếp ở hàng trên, cùng hàng hoặc hàng dưới.'],
    io: [
      ['2 3\n1 5 1\n2 1 9', '16'],
      ['1 4\n-1 -2 -3 -4', '-10'],
      ['3 1\n-5\n7\n2', '7', 'Bảng chỉ có một cột.'],
      ['3 3\n9 -9 9\n-9 -9 -9\n9 -9 9', '9', 'Cột giữa toàn số âm.'],
      ['1 1\n-7', '-7', 'Bảng một ô.'],
      ['3 3\n6 -6 2\n9 -4 -3\n-5 4 -4\n', '10', 'Đường đi tốt nhất bắt đầu ở giữa cột đầu.'],
      ['2 3\n-100 -100 -100\n-100 -100 -100', '-300', 'Mọi ô đều bằng -100.'],
    ],
    large: [[() => {
      const r = rng(47);
      return `100 100\n${lines(100, () => seq(100, () => r(201) - 100))}`;
    }, '6739', 'Bảng 100 x 100.']],
    sol: 'import sys\n\ndata = sys.stdin.read().split()\nm, n = int(data[0]), int(data[1])\na = [list(map(int, data[2 + i * n: 2 + (i + 1) * n])) for i in range(m)]\nf = [a[i][0] for i in range(m)]\nfor j in range(1, n):\n    f = [a[i][j] + max(f[x] for x in (i - 1, i, i + 1) if 0 <= x < m) for i in range(m)]\nprint(max(f))',
    hints: ['Gọi f[i][j] là tổng lớn nhất của đường đi kết thúc tại ô (i, j).', 'f[i][j] = a[i][j] + max của f[i - 1][j - 1], f[i][j - 1], f[i + 1][j - 1] (bỏ các ô ra ngoài bảng). Đáp án là số lớn nhất ở cột cuối.'],
  }),

  // Chương 13: Sắp xếp và tìm kiếm
  vnoi('b13-61', 'nksgame', 'VOI 08 Bài 1 - Trò chơi với dãy số', 4, 'Sắp xếp và tìm kiếm nhị phân', 'Với mỗi b[i], số c[j] tốt nhất là số gần -b[i] nhất. Sắp xếp c rồi tìm nhị phân thì chỉ cần xét hai số kề vị trí tìm được.', {
    de: 'Cho hai dãy số nguyên b và c, mỗi dãy có n số. Chọn một số b_i ở dãy thứ nhất và một số c_j ở dãy thứ hai. Tìm giá trị nhỏ nhất của |b_i + c_j|.',
    format: ['Vào: dòng đầu là n; dòng hai là n số b; dòng ba là n số c.', 'Ra: giá trị nhỏ nhất của |b[i] + c[j]|.'],
    io: [
      ['3\n1 5 -4\n2 7 -6', '1'],
      ['2\n10 20\n-20 5', '0'],
      ['1\n1000000000\n1000000000', '2000000000', 'Hai số đều rất lớn.'],
      ['4\n-1 -2 -3 -4\n-5 -6 -7 -8', '6', 'Toàn số âm.'],
      ['1\n-3\n3', '0', 'Hai số đối nhau.'],
      ['1\n0\n0', '0', 'Hai số 0.'],
      ['3\n16 -50 44\n-16 -21 22', '0', 'Kết quả bằng 0 có ngay từ số đầu tiên của mỗi dãy.'],
    ],
    large: [[() => {
      const r = rng(53);
      return `20000\n${seq(20000, () => 2 * r(1000000000) - 999999999)}\n${seq(20000, () => 2 * r(1000000000) - 1000000000)}`;
    }, '1', 'Hai dãy 20000 số: thử mọi cặp sẽ quá chậm.']],
    sol: 'from bisect import bisect_left\n\nn = int(input())\nb = list(map(int, input().split()))\nc = sorted(map(int, input().split()))\nbest = None\nfor x in b:\n    i = bisect_left(c, -x)\n    for j in (i - 1, i):\n        if 0 <= j < n:\n            v = abs(x + c[j])\n            if best is None or v < best:\n                best = v\nprint(best)',
    hints: ['|b[i] + c[j]| nhỏ nhất khi c[j] gần -b[i] nhất.', 'Sắp xếp c. Với mỗi b[i], dùng bisect_left(c, -b[i]) và xét hai số đứng ngay trước và tại vị trí đó.'],
  }),
  vnoi('b13-62', 'bwpoints', 'VOI 11 Bài 4 - Nối điểm đen trắng', 4, 'Sắp xếp rồi tham lam', 'Sau khi sắp xếp, nối hai điểm khác màu đứng liền nhau là lựa chọn không bao giờ thiệt, vì đoạn nối ngắn nhất không chặn thêm điểm nào.', {
    de: 'Trên trục số có n điểm đen và n điểm trắng, không có hai điểm nào trùng nhau. Nối một điểm đen với một điểm trắng thì được một đoạn thẳng. Tìm số đoạn thẳng nhiều nhất nối được sao cho hai đoạn bất kì không có điểm chung.',
    format: ['Vào: dòng đầu là n; dòng hai là tọa độ n điểm đen; dòng ba là tọa độ n điểm trắng. Mọi điểm khác nhau.', 'Ra: số k lớn nhất để nối được k cặp đen trắng mà các đoạn nối đôi một không có điểm chung.'],
    io: [
      ['2\n1 2\n3 4', '1'],
      ['3\n1 3 5\n2 4 6', '3'],
      ['1\n-5\n5', '1', 'Chỉ có một cặp.'],
      ['3\n1 2 3\n-1 -2 -3', '1', 'Hai màu nằm về hai phía.'],
      ['2\n10 13\n9 0\n', '1', 'Phải so theo giá trị số, 9 nhỏ hơn 10.'],
    ],
    large: [[() => {
      const r = rng(59);
      const s = new Set<number>();
      while (s.size < 40000) s.add(r(2000000001) - 1000000000);
      const v = [...s];
      return `20000\n${v.slice(0, 20000).join(' ')}\n${v.slice(20000).join(' ')}`;
    }, '13337', '20000 điểm mỗi màu.']],
    sol: 'n = int(input())\na = list(map(int, input().split()))\nb = list(map(int, input().split()))\np = sorted([(x, 0) for x in a] + [(x, 1) for x in b])\nk = 0\ni = 0\nwhile i + 1 < len(p):\n    if p[i][1] != p[i + 1][1]:\n        k += 1\n        i += 2\n    else:\n        i += 1\nprint(k)',
    hints: ['Sắp xếp mọi điểm theo tọa độ, nhớ màu của từng điểm.', 'Duyệt từ trái sang phải: hai điểm liền nhau khác màu thì nối chúng và bỏ qua cả hai, ngược lại bỏ qua điểm bên trái.'],
  }),
  vnoi('b13-63', 'c11cave', 'Hang động', 4, 'Sắp xếp và đếm bằng tìm kiếm nhị phân', 'Ở độ cao y, măng đá cao từ y trở lên bị phá, nhũ đá dài từ H - y + 1 trở lên bị phá. Sắp xếp hai loại riêng rồi đếm bằng tìm kiếm nhị phân.', {
    format: ['Vào: dòng đầu là N (chẵn) và H; dòng hai là N số h[1..N]. Vị trí lẻ là măng đá mọc từ đáy, vị trí chẵn là nhũ đá treo từ trần.', 'Ra: số chướng ngại vật ít nhất phải phá khi bay ở một độ cao từ 1 tới H, và số độ cao cho kết quả đó.'],
    io: [
      ['2 5\n3 1', '0 1'],
      ['6 4\n1 3 2 2 3 1', '3 4'],
      ['2 1\n1 1', '2 1', 'Hang chỉ cao 1 đơn vị.'],
      ['4 10\n9 9 9 9', '2 2', 'Vật cản rất dài.'],
      ['4 12\n10 4 8 3\n', '2 11', 'Các cột chưa được sắp xếp.'],
      ['4 12\n4 11 4 6\n', '1 2', 'Phải so theo giá trị số, 6 nhỏ hơn 11.'],
    ],
    large: [[() => {
      const r = rng(61);
      return `20000 100000\n${seq(20000, () => r(99999) + 1)}`;
    }, '9850 4', 'Hang dài 20000, cao 100000.']],
    sol: 'from bisect import bisect_left\n\nn, H = map(int, input().split())\nh = list(map(int, input().split()))\nmang = sorted(h[0::2])\nnhu = sorted(h[1::2])\nbest, dem = None, 0\nfor y in range(1, H + 1):\n    pha = len(mang) - bisect_left(mang, y) + len(nhu) - bisect_left(nhu, H - y + 1)\n    if best is None or pha < best:\n        best, dem = pha, 1\n    elif pha == best:\n        dem += 1\nprint(best, dem)',
    hints: ['Bay ở độ cao y thì phá măng đá có chiều cao từ y trở lên, và phá nhũ đá có chiều dài từ H - y + 1 trở lên.', 'Sắp xếp riêng măng đá và nhũ đá. Số phần tử lớn hơn hoặc bằng x trong dãy đã sắp là len(dãy) - bisect_left(dãy, x).'],
  }),
  vnoi('b13-64', 'mstick', 'Wooden Sticks', 5, 'Sắp xếp và dãy con giảm dài nhất', 'Sau khi sắp theo độ dài, mỗi lần chuẩn bị là một dãy có trọng lượng không giảm. Số dãy ít nhất cần dùng bằng độ dài dãy con giảm ngặt dài nhất của trọng lượng.', {
    format: ['Vào: dòng đầu là T; mỗi test gồm dòng N và N dòng sau, mỗi dòng hai số l w là độ dài và trọng lượng một đoạn gỗ.', 'Ra: mỗi test in một dòng là thời gian chuẩn bị ít nhất.'],
    io: [
      ['1\n4\n1 1\n2 2\n3 3\n4 4', '1'],
      ['2\n2\n1 2\n2 1\n3\n5 5\n5 5\n5 5', '2\n1'],
      ['1\n4\n1 4\n2 3\n3 2\n4 1', '4', 'Mỗi đoạn gỗ phải chuẩn bị riêng.'],
      ['1\n3\n5 3\n5 1\n5 2', '1', 'Cùng độ dài, khác trọng lượng.'],
      ['1\n1\n7 7', '1', 'Chỉ có một đoạn gỗ.'],
      ['2\n4\n4 3\n6 5\n5 4\n5 6\n1\n4 4\n', '2\n1', 'Hai bộ dữ liệu có số que khác nhau.'],
      ['1\n2\n9 5\n10 6', '1', 'Độ dài có cả số một chữ số và số hai chữ số.'],
      ['1\n2\n5 9\n6 10', '1', 'Trọng lượng có cả số một chữ số và số hai chữ số.'],
    ],
    large: [[() => {
      const r = rng(67);
      return `3\n${lines(3, () => `5000\n${lines(5000, () => `${r(10000) + 1} ${r(10000) + 1}`)}`)}`;
    }, '134\n132\n133', 'Ba test, mỗi test 5000 đoạn gỗ.']],
    sol: 'import sys\nfrom bisect import bisect_left\n\ndata = sys.stdin.read().split()\nt = int(data[0])\np = 1\nfor _ in range(t):\n    n = int(data[p])\n    p += 1\n    go = sorted((int(data[p + 2 * i]), int(data[p + 2 * i + 1])) for i in range(n))\n    p += 2 * n\n    d = []\n    for _, w in go:\n        i = bisect_left(d, -w)\n        if i == len(d):\n            d.append(-w)\n        else:\n            d[i] = -w\n    print(len(d))',
    hints: ['Sắp các đoạn gỗ theo độ dài, cùng độ dài thì theo trọng lượng. Mỗi lượt không mất thời gian là một dãy có trọng lượng không giảm.', 'Số lượt ít nhất bằng độ dài dãy con giảm ngặt dài nhất của trọng lượng. Đổi dấu trọng lượng rồi tìm dãy con tăng ngặt dài nhất bằng bisect.'],
  }),

  // Chương 14: Kĩ thuật dãy số và số học
  vnoi('b14-61', 'minroad', 'VOI 14 Bài 1 - Con đường Tùng Trúc', 4, 'Hai con trỏ trên dãy đã sắp xếp', 'Khi đầu phải tiến lên, vị trí đầu trái tốt nhất không bao giờ lùi lại, nên hai con trỏ cùng đi một chiều.', {
    de: 'Dọc con đường có n cây, cây thứ i ở vị trí d và thuộc loại k: 1 là tùng, 2 là trúc. Tìm đoạn đường ngắn nhất có ít nhất a cây tùng và ít nhất b cây trúc.',
    format: ['Vào: dòng đầu là n, a, b; n dòng sau, mỗi dòng d k là vị trí của một cây và loại cây (1 là tùng, 2 là trúc).', 'Ra: độ dài ngắn nhất của đoạn đường có ít nhất a cây tùng và b cây trúc, không có thì in -1.'],
    io: [
      ['4 1 1\n10 1\n12 1\n15 2\n30 2', '3'],
      ['3 2 1\n5 1\n1 2\n9 2', '-1'],
      ['2 1 1\n1000000000 1\n1 2', '999999999', 'Hai cây ở hai đầu con đường.'],
      ['6 2 2\n1 1\n2 1\n3 1\n100 2\n101 2\n102 2', '99', 'Hai loại cây nằm tách xa nhau.'],
      ['2 1 1\n5 1\n6 2', '1', 'Hai cây đứng cạnh nhau.'],
      ['6 2 1\n25 1\n50 1\n31 2\n8 2\n49 1\n34 1\n', '9', 'Các cây chưa được sắp theo vị trí.'],
    ],
    large: [[() => {
      const r = rng(71);
      const s = new Set<number>();
      while (s.size < 50000) s.add(r(1000000000) + 1);
      return `50000 30 40\n${[...s].map((d) => `${d} ${r(2) + 1}`).join('\n')}`;
    }, '683698', '50000 cây.']],
    sol: 'import sys\n\ndata = sys.stdin.read().split()\nn, a, b = int(data[0]), int(data[1]), int(data[2])\ncay = sorted((int(data[3 + 2 * i]), int(data[4 + 2 * i])) for i in range(n))\ndem = [0, 0, 0]\nbest = -1\nl = 0\nfor r in range(n):\n    dem[cay[r][1]] += 1\n    while dem[1] >= a and dem[2] >= b:\n        dai = cay[r][0] - cay[l][0]\n        if best < 0 or dai < best:\n            best = dai\n        dem[cay[l][1]] -= 1\n        l += 1\nprint(best)',
    hints: ['Sắp các cây theo vị trí. Đoạn đường tốt nhất luôn bắt đầu và kết thúc ở một cây.', 'Đưa đầu phải r đi lần lượt. Khi đoạn [l, r] đã đủ cây, ghi nhận độ dài rồi dịch l sang phải để thử đoạn ngắn hơn.'],
  }),
  vnoi('b14-62', 'twosum', 'Dãy 2-Sum', 4, 'Tổng tiền tố và tìm kiếm', 'Các số không âm nên tổng tiền tố không giảm. Điểm chia của đoạn là nơi tổng tiền tố bằng đúng trung bình hai đầu, tìm được bằng tìm kiếm nhị phân.', {
    format: ['Vào: dòng đầu là N; N dòng sau, mỗi dòng một số A[i] không âm.', 'Ra: độ dài dãy con liên tiếp dài nhất tách được thành hai phần liền nhau có tổng bằng nhau, không có thì in 0.'],
    io: [
      ['4\n1\n2\n3\n0', '4'],
      ['3\n5\n1\n7', '0'],
      ['2\n0\n0', '2', 'Hai số 0.'],
      ['5\n1\n1\n1\n1\n9', '4', 'Đoạn dài nhất không chứa số cuối.'],
      ['5\n1\n5\n1\n0\n3\n', '0', 'Có số 0 xen giữa.'],
      ['6\n4\n0\n0\n4\n1\n5\n', '5', 'Đoạn tốt nhất có hai số 0 ở giữa.'],
      ['1\n5', '0', 'Chỉ có một số.'],
    ],
    large: [[() => {
      const r = rng(73);
      return `600\n${lines(600, () => String(r(100)))}`;
    }, '592', 'Dãy 600 số.']],
    sol: 'import sys\nfrom bisect import bisect_left\n\ndata = sys.stdin.read().split()\nn = int(data[0])\nP = [0]\nfor x in data[1:1 + n]:\n    P.append(P[-1] + int(x))\nbest = 0\nfor i in range(n + 1):\n    for j in range(n, i + best, -1):\n        hai = P[j] - P[i]\n        if hai % 2 == 0:\n            v = P[i] + hai // 2\n            k = bisect_left(P, v, i + 1, j)\n            if k < j and P[k] == v:\n                best = j - i\n                break\nprint(best)',
    hints: ['Gọi P là tổng tiền tố. Đoạn từ i + 1 tới j tách được tại k khi P[k] - P[i] = P[j] - P[k], tức P[k] = (P[i] + P[j]) / 2.', 'P không giảm nên tìm k trong khoảng (i, j) bằng bisect_left. Thử j từ lớn tới nhỏ để dừng sớm.'],
  }),
  vnoi('b14-63', 'nkseq', 'Dãy số', 5, 'Tổng tiền tố trên vòng tròn', 'Mọi tổng từ vị trí cắt đều là hiệu hai tổng tiền tố. Điều kiện tất cả dương trở thành so sánh với giá trị nhỏ nhất ở hai phía.', {
    format: ['Vào: dòng đầu là n; dòng hai là n số a[1..n] được viết trên một vòng tròn.', 'Ra: số vị trí j mà khi cắt vòng tròn tại j, mọi tổng a[j] + ... + (một số liền sau đó) đều dương.'],
    io: [
      ['3\n1 1 1', '3'],
      ['4\n2 -1 -1 3', '1'],
      ['1\n0', '0', 'Số 0 không dương.'],
      ['5\n-1 -1 -1 -1 -1', '0', 'Toàn số âm.'],
      ['8\n-5 0 1 1 1 4 -3 3\n', '2', 'Có số 0 và số âm.'],
      ['2\n-4 4\n', '0', 'Tổng cả vòng bằng 0.'],
      ['1\n5', '1', 'Một số dương.'],
    ],
    large: [[() => {
      const r = rng(79);
      return `100000\n${seq(100000, () => r(20001) - 9000)}`;
    }, '21161', 'Dãy 100000 số.']],
    sol: 'n = int(input())\na = list(map(int, input().split()))\nP = [0] * (n + 1)\nfor i in range(n):\n    P[i + 1] = P[i] + a[i]\ntong = P[n]\nINF = float("inf")\nhau = [INF] * (n + 2)\nfor k in range(n, 0, -1):\n    hau[k] = min(P[k], hau[k + 1])\ndem = 0\ndau = INF\nfor j in range(1, n + 1):\n    if hau[j] > P[j - 1] and tong + dau > P[j - 1]:\n        dem += 1\n    dau = min(dau, P[j])\nprint(dem)',
    hints: ['Gọi P là tổng tiền tố. Tổng từ a[j] tới a[k] (k >= j) là P[k] - P[j - 1]. Phần vòng lại tới a[k] (k < j) là tổng cả dãy - P[j - 1] + P[k].', 'Vị trí j tốt khi min P[j..n] > P[j - 1] và tổng cả dãy + min P[1..j-1] > P[j - 1]. Tính sẵn min từ phải sang và từ trái sang.'],
  }),

  // Chương 15: Đệ quy và quay lui
  vnoi('b15-61', 'vcowflix', 'Đi xem phim', 3, 'Duyệt mọi tập con', 'Chỉ có tối đa 16 con bò nên có thể xét mọi nhóm bò. Giữ tập các tổng đạt được và thêm dần từng con là cách gọn nhất.', {
    format: ['Vào: dòng đầu là C và N; N dòng sau, mỗi dòng là khối lượng một con bò.', 'Ra: tổng khối lượng lớn nhất của một nhóm bò không vượt quá C.'],
    io: [
      ['250 3\n100\n120\n140', '240'],
      ['100 2\n30\n70', '100'],
      ['100 2\n101\n150', '0', 'Không con bò nào lên được xe.'],
      ['300 4\n100\n100\n100\n100', '300', 'Các con bò nặng bằng nhau.'],
      ['100 1\n100', '100', 'Một con bò nặng đúng C.'],
    ],
    large: [[() => {
      const r = rng(83);
      return `5000 16\n${lines(16, () => String(r(900) + 100))}`;
    }, '5000', '16 con bò.']],
    sol: 'c, n = map(int, input().split())\ntong = {0}\nfor _ in range(n):\n    w = int(input())\n    tong |= {t + w for t in tong if t + w <= c}\nprint(max(tong))',
    hints: ['Mỗi con bò hoặc lên xe hoặc ở lại, nên có 2 mũ N nhóm. Với N không quá 16 thì xét hết được.', 'Giữ một tập các tổng khối lượng đạt được, ban đầu là {0}. Thêm từng con bò: mỗi tổng t sinh thêm t + w nếu không quá C.'],
  }),
  vnoi('b15-62', 'power', 'Lũy thừa', 4, 'Duyệt số mũ và căn bậc k', 'Số mũ không quá 40 vì 2 mũ 40 đã lớn hơn 10^12. Thử k từ lớn xuống, với mỗi k chỉ cần xét số x nhỏ nhất có x^k không nhỏ hơn l.', {
    format: ['Vào: dòng đầu là số test; mỗi dòng sau gồm hai số l r (2 ≤ l ≤ r ≤ 10^12).', 'Ra: mỗi test in một dòng dạng "Case #i: k", với k là số mũ lớn nhất để có số nguyên dương x mà l ≤ x^k ≤ r.'],
    io: [
      ['2\n8 8\n3 5', 'Case #1: 3\nCase #2: 2'],
      ['1\n2 3', 'Case #1: 1'],
      ['1\n549755813888 549755813888', 'Case #1: 39', 'Lũy thừa rất cao của 2.'],
      ['1\n1000 1100', 'Case #1: 10', 'Trong đoạn có một lũy thừa của 2.'],
      ['1\n2 2', 'Case #1: 1', 'l = r = 2.'],
      ['1\n1000000000000 1000000000000', 'Case #1: 12', 'r = 10^12 = 10 mũ 12.'],
      ['1\n61640 61690\n', 'Case #1: 1', 'Đoạn hẹp nằm ở vùng số lớn.'],
      ['1\n4216 4930\n', 'Case #1: 3', 'Có nhiều số thỏa mãn trong đoạn.'],
    ],
    large: [[() => {
      const r = rng(89);
      return `300\n${lines(300, () => {
        const l = r(999999999) * 1000 + r(1000) + 2;
        return `${l} ${Math.min(l + r(1000000), 1000000000000)}`;
      })}`;
    }, 'Case #1: 2\nCase #2: 1\nCase #3: 1\nCase #4: 1\nCase #5: 2\nCase #6: 1\nCase #7: 1\nCase #8: 1\nCase #9: 1\nCase #10: 1\nCase #11: 2\nCase #12: 1\nCase #13: 1\nCase #14: 2\nCase #15: 1\nCase #16: 1\nCase #17: 2\nCase #18: 1\nCase #19: 1\nCase #20: 1\nCase #21: 2\nCase #22: 2\nCase #23: 1\nCase #24: 1\nCase #25: 2\nCase #26: 1\nCase #27: 1\nCase #28: 2\nCase #29: 2\nCase #30: 1\nCase #31: 1\nCase #32: 1\nCase #33: 1\nCase #34: 2\nCase #35: 1\nCase #36: 1\nCase #37: 2\nCase #38: 1\nCase #39: 1\nCase #40: 1\nCase #41: 1\nCase #42: 1\nCase #43: 2\nCase #44: 1\nCase #45: 1\nCase #46: 1\nCase #47: 2\nCase #48: 1\nCase #49: 2\nCase #50: 1\nCase #51: 1\nCase #52: 2\nCase #53: 1\nCase #54: 2\nCase #55: 2\nCase #56: 2\nCase #57: 1\nCase #58: 1\nCase #59: 1\nCase #60: 1\nCase #61: 2\nCase #62: 1\nCase #63: 1\nCase #64: 2\nCase #65: 2\nCase #66: 2\nCase #67: 1\nCase #68: 2\nCase #69: 2\nCase #70: 2\nCase #71: 2\nCase #72: 1\nCase #73: 2\nCase #74: 1\nCase #75: 1\nCase #76: 1\nCase #77: 1\nCase #78: 2\nCase #79: 2\nCase #80: 1\nCase #81: 1\nCase #82: 1\nCase #83: 2\nCase #84: 1\nCase #85: 1\nCase #86: 2\nCase #87: 2\nCase #88: 1\nCase #89: 1\nCase #90: 2\nCase #91: 1\nCase #92: 1\nCase #93: 1\nCase #94: 1\nCase #95: 1\nCase #96: 2\nCase #97: 2\nCase #98: 1\nCase #99: 1\nCase #100: 1\nCase #101: 1\nCase #102: 2\nCase #103: 2\nCase #104: 1\nCase #105: 1\nCase #106: 1\nCase #107: 1\nCase #108: 1\nCase #109: 1\nCase #110: 1\nCase #111: 1\nCase #112: 2\nCase #113: 1\nCase #114: 1\nCase #115: 1\nCase #116: 1\nCase #117: 2\nCase #118: 1\nCase #119: 2\nCase #120: 1\nCase #121: 1\nCase #122: 1\nCase #123: 1\nCase #124: 1\nCase #125: 1\nCase #126: 2\nCase #127: 1\nCase #128: 2\nCase #129: 2\nCase #130: 2\nCase #131: 2\nCase #132: 1\nCase #133: 1\nCase #134: 1\nCase #135: 2\nCase #136: 1\nCase #137: 2\nCase #138: 1\nCase #139: 1\nCase #140: 1\nCase #141: 2\nCase #142: 2\nCase #143: 2\nCase #144: 1\nCase #145: 2\nCase #146: 1\nCase #147: 1\nCase #148: 2\nCase #149: 2\nCase #150: 1\nCase #151: 2\nCase #152: 2\nCase #153: 1\nCase #154: 1\nCase #155: 2\nCase #156: 2\nCase #157: 2\nCase #158: 2\nCase #159: 1\nCase #160: 1\nCase #161: 1\nCase #162: 1\nCase #163: 2\nCase #164: 2\nCase #165: 1\nCase #166: 2\nCase #167: 1\nCase #168: 1\nCase #169: 1\nCase #170: 2\nCase #171: 1\nCase #172: 2\nCase #173: 1\nCase #174: 1\nCase #175: 2\nCase #176: 1\nCase #177: 1\nCase #178: 2\nCase #179: 1\nCase #180: 2\nCase #181: 1\nCase #182: 1\nCase #183: 2\nCase #184: 2\nCase #185: 1\nCase #186: 1\nCase #187: 2\nCase #188: 2\nCase #189: 2\nCase #190: 2\nCase #191: 2\nCase #192: 2\nCase #193: 2\nCase #194: 2\nCase #195: 2\nCase #196: 2\nCase #197: 2\nCase #198: 2\nCase #199: 2\nCase #200: 1\nCase #201: 2\nCase #202: 2\nCase #203: 1\nCase #204: 2\nCase #205: 1\nCase #206: 1\nCase #207: 2\nCase #208: 1\nCase #209: 2\nCase #210: 1\nCase #211: 2\nCase #212: 2\nCase #213: 2\nCase #214: 4\nCase #215: 2\nCase #216: 2\nCase #217: 1\nCase #218: 2\nCase #219: 1\nCase #220: 1\nCase #221: 1\nCase #222: 1\nCase #223: 2\nCase #224: 2\nCase #225: 2\nCase #226: 1\nCase #227: 1\nCase #228: 2\nCase #229: 2\nCase #230: 1\nCase #231: 1\nCase #232: 2\nCase #233: 1\nCase #234: 1\nCase #235: 2\nCase #236: 2\nCase #237: 1\nCase #238: 1\nCase #239: 1\nCase #240: 2\nCase #241: 2\nCase #242: 2\nCase #243: 1\nCase #244: 2\nCase #245: 1\nCase #246: 2\nCase #247: 1\nCase #248: 1\nCase #249: 1\nCase #250: 2\nCase #251: 2\nCase #252: 2\nCase #253: 2\nCase #254: 2\nCase #255: 2\nCase #256: 1\nCase #257: 1\nCase #258: 2\nCase #259: 1\nCase #260: 1\nCase #261: 1\nCase #262: 1\nCase #263: 1\nCase #264: 1\nCase #265: 2\nCase #266: 1\nCase #267: 1\nCase #268: 1\nCase #269: 1\nCase #270: 2\nCase #271: 2\nCase #272: 1\nCase #273: 1\nCase #274: 1\nCase #275: 2\nCase #276: 2\nCase #277: 2\nCase #278: 1\nCase #279: 1\nCase #280: 1\nCase #281: 1\nCase #282: 2\nCase #283: 1\nCase #284: 1\nCase #285: 1\nCase #286: 1\nCase #287: 1\nCase #288: 1\nCase #289: 1\nCase #290: 2\nCase #291: 2\nCase #292: 1\nCase #293: 2\nCase #294: 2\nCase #295: 2\nCase #296: 2\nCase #297: 1\nCase #298: 1\nCase #299: 1\nCase #300: 1', '300 test với số tới 10^12.']],
    sol: 'def can_duoi(l, k):\n    x = max(1, int(round(l ** (1 / k))))\n    while x > 1 and (x - 1) ** k >= l:\n        x -= 1\n    while x ** k < l:\n        x += 1\n    return x\n\nt = int(input())\nfor i in range(1, t + 1):\n    l, r = map(int, input().split())\n    k = 40\n    while can_duoi(l, k) ** k > r:\n        k -= 1\n    print(f"Case #{i}: {k}")',
    hints: ['Với mỗi k, số x tốt nhất là số nhỏ nhất có x^k >= l. Chỉ cần kiểm tra x^k <= r.', 'Lấy x gần đúng bằng round(l ** (1 / k)) rồi chỉnh lên xuống bằng số nguyên để tránh sai số số thực. Thử k từ 40 giảm dần.'],
  }),
  vnoi('b15-63', 'dttui1', 'Cái túi 1', 5, 'Chia đôi tập (gặp nhau ở giữa)', 'Chia các cục vàng làm hai nửa, liệt kê mọi cách chọn trong từng nửa rồi ghép. 2 lần 2 mũ 15 nhỏ hơn rất nhiều so với 2 mũ 30.', {
    format: ['Vào: dòng đầu là N và M; N dòng sau, mỗi dòng W V là trọng lượng và giá trị của một cục vàng.', 'Ra: tổng giá trị lớn nhất của các cục vàng chọn được với tổng trọng lượng không vượt quá M.'],
    io: [
      ['3 10\n5 10\n4 40\n6 30', '70'],
      ['2 1\n2 5\n3 6', '0'],
      ['1 100000000\n100000000 100000000', '100000000', 'Cục vàng vừa khít túi.'],
      ['4 5\n1 1\n1 1\n1 1\n5 10', '10', 'Một cục lớn lợi hơn nhiều cục nhỏ.'],
      ['5 14\n15 28\n7 23\n16 25\n22 29\n29 20\n', '23', 'Có cục vàng nặng hơn sức chứa của túi.'],
      ['1 1\n1 1', '1', 'Một cục vàng nặng 1.'],
      ['7 38\n8 25\n2 1\n23 17\n25 5\n12 39\n7 28\n30 50\n', '93', 'Phải bỏ món nặng dù giá trị cao.'],
      ['3 34\n12 44\n25 39\n5 50\n', '94', 'Không lấy được mọi món.'],
    ],
    large: [[() => {
      const r = rng(97);
      const items = Array.from({ length: 30 }, () => [r(100000000) + 1, r(100000000) + 1]);
      const half = Math.floor(items.reduce((s, [w]) => s + w, 0) / 2);
      return `30 ${half}\n${items.map(([w, v]) => `${w} ${v}`).join('\n')}`;
    }, '1097924087', '30 cục vàng: thử cả 2 mũ 30 cách sẽ quá chậm.']],
    sol: 'import sys\nfrom bisect import bisect_right\n\ndata = list(map(int, sys.stdin.read().split()))\nn, M = data[0], data[1]\nvang = [(data[2 + 2 * i], data[3 + 2 * i]) for i in range(n)]\n\ndef liet_ke(ds):\n    kq = [(0, 0)]\n    for w, v in ds:\n        kq += [(a + w, b + v) for a, b in kq if a + w <= M]\n    return kq\n\nA = liet_ke(vang[: n // 2])\nB = sorted(liet_ke(vang[n // 2:]))\nw_b, v_b = [], []\nfor w, v in B:\n    if not v_b or v > v_b[-1]:\n        w_b.append(w)\n        v_b.append(v)\nbest = 0\nfor w, v in A:\n    i = bisect_right(w_b, M - w) - 1\n    if i >= 0:\n        best = max(best, v + v_b[i])\nprint(best)',
    hints: ['Liệt kê mọi cách chọn trong nửa đầu và mọi cách chọn trong nửa sau, mỗi cách là một cặp (trọng lượng, giá trị).', 'Sắp nửa sau theo trọng lượng, chỉ giữ các cách có giá trị tăng dần. Với mỗi cách ở nửa đầu, tìm nhị phân cách tốt nhất ở nửa sau còn vừa túi.'],
  }),

  // Chương 19: Hình học tọa độ
  vnoi('b19-61', 'geo_o', 'Kiểm tra điểm thuộc đường thẳng', 2, 'Thay tọa độ vào phương trình đường thẳng', 'Điểm nằm trên đường thẳng khi tọa độ của nó làm phương trình đúng. Số nguyên của Python không bị tràn nên phép tính luôn chính xác.', {
    format: ['Vào: một dòng gồm năm số nguyên x y A B C.', 'Ra: YES nếu điểm (x, y) nằm trên đường thẳng Ax + By + C = 0, ngược lại NO.'],
    io: [
      ['1 2 2 -1 0', 'YES'],
      ['0 0 1 1 1', 'NO'],
      ['1000000000 -1000000000 1000000000 1000000000 0', 'YES', 'Các số rất lớn.'],
      ['5 7 0 1 -7', 'YES', 'Đường thẳng nằm ngang.'],
      ['4 9 3 -2 7', 'NO', 'Điểm nằm gần nhưng không thuộc đường thẳng.'],
      ['0 0 0 1 0', 'YES', 'Đường thẳng y = 0 đi qua gốc tọa độ.'],
      ['3 5 -2 0 5', 'NO', 'Đường thẳng đứng, điểm nằm ngoài.'],
      ['-3 4 4 3 0', 'YES', 'Đường thẳng đi qua gốc tọa độ.'],
      ['2 3 1 1 -5', 'YES', 'Điểm nằm trên đường thẳng nghiêng.'],
      ['2 3 1 1 -6', 'NO', 'Vế trái bằng -1.'],
      ['2 3 1 1 -4', 'NO', 'Vế trái bằng 1.'],
      ['0 0 3 4 0', 'YES', 'Điểm là gốc tọa độ.'],
    ],
    sol: 'x, y, a, b, c = map(int, input().split())\nprint("YES" if a * x + b * y + c == 0 else "NO")',
    hints: ['Thay x và y vào biểu thức Ax + By + C.', 'Biểu thức bằng 0 thì in YES, ngược lại in NO.'],
  }),
  vnoi('b19-62', 'geo_r', 'Kiểm tra hai điểm khác phía với đường thẳng', 3, 'Dấu của biểu thức đường thẳng', 'Biểu thức ax + by + c dương ở một nửa mặt phẳng và âm ở nửa còn lại, nên hai điểm cùng phía khi hai giá trị cùng dấu.', {
    format: ['Vào: một dòng gồm bảy số nguyên x0 y0 x1 y1 a b c. Hai điểm không nằm trên đường thẳng.', 'Ra: YES nếu hai điểm (x0, y0) và (x1, y1) nằm cùng phía so với đường thẳng ax + by + c = 0, ngược lại NO.'],
    io: [
      ['1 1 3 3 1 -1 1', 'YES'],
      ['0 0 4 0 1 0 -2', 'NO'],
      ['-10 -10 10 10 1 1 0', 'NO', 'Hai điểm đối xứng qua đường thẳng.'],
      ['2 5 2 -5 0 1 -6', 'YES', 'Đường thẳng nằm ngang.'],
      ['-2 6 0 9 -7 7 19\n', 'YES', 'Tọa độ âm.'],
      ['-3 8 5 9 2 -8 18', 'YES', 'Hai điểm cùng nằm ở phía âm.'],
      ['0 0 5 5 1 0 -3', 'NO', 'Đường thẳng đứng, hai điểm khác phía.'],
      ['2 -7 9 -1 0 1 4', 'NO', 'Đường nằm ngang, hai điểm khác phía.'],
      ['3 3 3 3 1 1 1', 'YES', 'Hai điểm trùng nhau.'],
      ['1 0 0 1 1 -1 0', 'NO', 'Hai điểm đối xứng qua đường thẳng.'],
      ['8 3 2 -1 -5 0 6', 'YES', 'Cùng phía âm với đường thẳng đứng.'],
    ],
    sol: 'x0, y0, x1, y1, a, b, c = map(int, input().split())\nf0 = a * x0 + b * y0 + c\nf1 = a * x1 + b * y1 + c\nprint("YES" if f0 * f1 > 0 else "NO")',
    hints: ['Tính f = ax + by + c cho từng điểm.', 'Hai giá trị cùng dấu thì hai điểm cùng phía: tích của chúng dương.'],
  }),
  vnoi('b19-63', 'geo_q', 'Kiểm tra điểm thuộc đoạn thẳng', 3, 'Tích có hướng và khung bao', 'P thuộc đoạn AB khi P thẳng hàng với A, B và nằm trong hình chữ nhật có hai góc là A và B.', {
    format: ['Vào: một dòng gồm sáu số nguyên xP yP xA yA xB yB, A khác B.', 'Ra: YES nếu điểm P nằm trên đoạn thẳng AB (kể cả hai đầu mút), ngược lại NO.'],
    io: [
      ['1 1 0 0 2 2', 'YES'],
      ['3 3 0 0 2 2', 'NO'],
      ['0 0 0 0 5 1', 'YES', 'P trùng đầu mút A.'],
      ['1 1 0 0 3 1', 'NO', 'P nằm trong khung bao nhưng lệch khỏi đoạn.'],
      ['-1000000000 -1000000000 1000000000 1000000000 0 0', 'NO', 'P nằm trên đường thẳng AB nhưng ngoài đoạn.'],
      ['-2 4 -3 -4 -2 4\n', 'YES', 'P trùng đầu mút B.'],
      ['3 -1 3 1 3 5\n', 'NO', 'Đoạn thẳng đứng, P nằm dưới đoạn.'],
      ['2 0 0 0 4 0', 'YES', 'Đoạn nằm ngang, P ở giữa.'],
      ['5 5 2 5 4 5', 'NO', 'Nằm trên đường kéo dài về bên phải.'],
      ['-2 5 2 5 1 5', 'NO', 'Nằm trên đường kéo dài về bên trái.'],
      ['3 5 3 2 3 -4', 'NO', 'Nằm trên đường kéo dài lên phía trên.'],
      ['3 -6 3 2 3 -4', 'NO', 'Nằm trên đường kéo dài xuống phía dưới.'],
      ['0 0 4 2 -4 -2', 'YES', 'Điểm P ở chính giữa, A nằm bên phải B.'],
      ['1 2 0 0 2 2', 'NO', 'Nằm trong khung bao nhưng không thẳng hàng.'],
      ['4 5 5 5 0 4', 'NO', 'Lệch khỏi đoạn thẳng rất ít.'],
    ],
    sol: 'xp, yp, xa, ya, xb, yb = map(int, input().split())\ncheo = (xb - xa) * (yp - ya) - (yb - ya) * (xp - xa)\ntrong = min(xa, xb) <= xp <= max(xa, xb) and min(ya, yb) <= yp <= max(ya, yb)\nprint("YES" if cheo == 0 and trong else "NO")',
    hints: ['Tích có hướng của AB và AP bằng 0 nghĩa là P nằm trên đường thẳng AB.', 'Thêm điều kiện xP nằm giữa xA, xB và yP nằm giữa yA, yB.'],
  }),
  vnoi('b19-64', 'qbpoint', 'Bộ ba điểm thẳng hàng', 4, 'Đếm theo hướng đã chuẩn hóa', 'Cố định điểm có chỉ số nhỏ nhất của bộ ba, hai điểm còn lại phải cùng hướng nhìn từ nó. Chuẩn hóa hướng bằng ước chung lớn nhất để so sánh chính xác.', {
    format: ['Vào: dòng đầu là N; N dòng sau, mỗi dòng là tọa độ x y của một điểm. Các điểm khác nhau.', 'Ra: số bộ ba điểm thẳng hàng.'],
    io: [
      ['4\n0 0\n1 1\n2 2\n3 0', '1'],
      ['3\n0 0\n1 0\n0 1', '0'],
      ['4\n0 0\n1 0\n2 0\n3 0', '4', 'Mọi điểm trên một đường thẳng.'],
      ['5\n0 0\n0 2\n2 0\n2 2\n1 1', '2', 'Hai đường chéo cắt nhau ở giữa.'],
      ['3\n0 0\n1 2\n2 4', '1', 'Ba điểm trên đường dốc.'],
      ['1\n5 5', '0', 'Chỉ có một điểm.'],
      ['2\n4 4\n4 0', '0', 'Chỉ có hai điểm.'],
      ['3\n0 0\n0 1\n0 2', '1', 'Ba điểm thẳng đứng.'],
      ['4\n-1 1\n0 0\n1 -1\n2 -2', '4', 'Bốn điểm trên đường dốc xuống.'],
      ['3\n0 0\n2 4\n-1 -2', '1', 'Hai điểm nằm ở hai phía của điểm đầu tiên.'],
      ['5\n0 0\n1 1\n3 3\n1 2\n2 4', '2', 'Hai đường thẳng cùng đi qua một điểm.'],
      ['6\n2 2\n2 1\n4 3\n3 0\n2 4\n1 4', '2', 'Các điểm nằm rải rác, có đường ngang và đường nghiêng.'],
    ],
    large: [[() => {
      const r = rng(101);
      const s = new Set<string>();
      while (s.size < 300) s.add(`${r(30)} ${r(30)}`);
      return `300\n${[...s].join('\n')}`;
    }, '23270', '300 điểm trên lưới 30 x 30: thử mọi bộ ba sẽ chậm.']],
    sol: 'import sys\nfrom collections import Counter\nfrom math import gcd\n\ndata = list(map(int, sys.stdin.read().split()))\nn = data[0]\np = [(data[1 + 2 * i], data[2 + 2 * i]) for i in range(n)]\ndem = 0\nfor i in range(n):\n    xi, yi = p[i]\n    huong = Counter()\n    for j in range(i + 1, n):\n        dx, dy = p[j][0] - xi, p[j][1] - yi\n        g = gcd(dx, dy)\n        dx, dy = dx // g, dy // g\n        if dx < 0 or (dx == 0 and dy < 0):\n            dx, dy = -dx, -dy\n        huong[(dx, dy)] += 1\n    for c in huong.values():\n        dem += c * (c - 1) // 2\nprint(dem)',
    hints: ['Với mỗi điểm i, xét các điểm j đứng sau và tính hướng (dx, dy) từ i tới j, chia cho gcd và đổi dấu để hai hướng ngược nhau trùng nhau.', 'Nếu có c điểm cùng một hướng thì được c * (c - 1) / 2 bộ ba có điểm i đứng đầu.'],
  }),

  // Chương 2: Kiểu dữ liệu, toán tử và input()
  vnoi('b2-61', 'post', 'A cộng B', 1, 'Đọc hai số trên một dòng', 'input() trả về một xâu. Tách xâu bằng split() rồi đổi từng phần sang số nguyên mới cộng được.', {
    format: ['Vào: một dòng gồm hai số nguyên A và B, cách nhau một dấu cách.', 'Ra: tổng A + B.'],
    io: [
      ['2 5', '7'],
      ['1000 1000', '2000'],
      ['1 1', '2', 'Hai số nhỏ nhất.'],
      ['999 1', '1000', 'Tổng có thêm một chữ số.'],
      ['-7 3', '-4', 'Có số âm.'],
      ['0 0', '0', 'Hai số bằng 0.'],
      ['1000000000 1000000000', '2000000000', 'Tổng vượt quá 2 tỉ.'],
    ],
    sol: 'a, b = map(int, input().split())\nprint(a + b)',
    hints: ['Hai số nằm trên cùng một dòng: dùng input().split() để tách.', 'Đổi sang số bằng map(int, ...) rồi in a + b.'],
  }),

  // Chương 4: Vòng lặp for và range()
  vnoi('b4-61', 'nd_thpt_2223_a', 'Số đẹp', 2, 'Tổng các chữ số', 'Duyệt từng chữ số của N và cộng lại, rồi xét chữ số hàng đơn vị của tổng bằng phép chia lấy dư cho 10.', {
    format: ['Vào: một số tự nhiên N (0 ≤ N ≤ 10^9).', 'Ra: 1 nếu chữ số hàng đơn vị của tổng các chữ số của N là 9, ngược lại 0.'],
    io: [
      ['18', '1'],
      ['123', '0'],
      ['0', '0', 'N bằng 0.'],
      ['991', '1', 'Tổng các chữ số có hai chữ số.'],
      ['1000000000', '0', 'N lớn nhất.'],
      ['9', '1', 'N có một chữ số.'],
      ['199', '1', 'Tổng các chữ số là 19.'],
      ['999999999', '0', 'Chín chữ số 9.'],
      ['99', '0', 'Mọi chữ số đều là 9.'],
      ['900000000', '1', 'Chỉ có một chữ số khác 0.'],
      ['27\n', '1', 'Tổng các chữ số đúng bằng 9.'],
    ],
    sol: 'n = input().strip()\nt = 0\nfor ch in n:\n    t += int(ch)\nprint(1 if t % 10 == 9 else 0)',
    hints: ['Đọc N dưới dạng xâu rồi duyệt for qua từng ký tự, đổi sang số và cộng dồn.', 'Chữ số hàng đơn vị của t là t % 10.'],
  }),
  vnoi('b4-62', 'nkabd', 'Số phong phú', 3, 'Tổng các ước của một số', 'Ước của x đi theo cặp d và x // d, nên chỉ cần duyệt d tới căn bậc hai của x.', {
    format: ['Vào: một dòng gồm hai số L và R (1 ≤ L ≤ R ≤ 10^5).', 'Ra: số lượng số phong phú trong đoạn [L, R]: số có tổng các ước nhỏ hơn nó lớn hơn chính nó.'],
    io: [
      ['1 20', '3'],
      ['12 12', '1'],
      ['1 11', '0', 'Chưa có số phong phú nào.'],
      ['945 945', '1', 'Số lẻ cũng có thể là số phong phú.'],
      ['85 168\n', '20', 'Đoạn có nhiều số phong phú.'],
      ['1 1', '0', 'Đoạn chỉ gồm số 1.'],
      ['99990 100000', '3', 'Sát giới hạn trên.'],
    ],
    large: [['20000 25000', '1239', '5000 số: duyệt mọi ước tới x / 2 sẽ quá chậm.']],
    sol: 'l, r = map(int, input().split())\ns = [0] * (r + 1)\nfor d in range(1, r // 2 + 1):\n    for k in range(2 * d, r + 1, d):\n        s[k] += d\nprint(sum(1 for x in range(l, r + 1) if s[x] > x))',
    hints: ['Với mỗi x, tính tổng các ước nhỏ hơn x. Duyệt d từ 1 tới căn bậc hai của x: d là ước thì x // d cũng là ước.', 'Cẩn thận đừng cộng chính x, và đừng cộng hai lần khi d * d == x.'],
  }),

  // Chương 5: Vòng lặp while
  vnoi('b5-61', 'nknumfre', 'Số thân thiện', 3, 'Đảo ngược số bằng while', 'Lấy dần chữ số cuối bằng % 10 và bỏ nó bằng // 10 cho tới khi số bằng 0, ta được số đảo ngược.', {
    format: ['Vào: một dòng gồm hai số a và b (10 ≤ a ≤ b ≤ 30000).', 'Ra: số lượng số thân thiện trong đoạn [a, b]: số mà nó và số đảo ngược của nó có ước chung lớn nhất bằng 1.'],
    io: [
      ['10 15', '3'],
      ['31 31', '1'],
      ['22 22', '0', 'Số đối xứng có ước chung lớn nhất là chính nó.'],
      ['100 120', '12', 'Số có chữ số 0 ở cuối.'],
      ['336 416\n', '39', 'Đoạn có cả số tròn chục.'],
      ['10 10', '1', 'Số 10 đảo ngược thành 1.'],
      ['30000 30000', '0', 'Số lớn nhất.'],
    ],
    large: [['10 30000', '12979', 'Cả đoạn từ 10 tới 30000.']],
    sol: 'from math import gcd\n\na, b = map(int, input().split())\ndem = 0\nfor x in range(a, b + 1):\n    y, t = 0, x\n    while t > 0:\n        y = y * 10 + t % 10\n        t //= 10\n    if gcd(x, y) == 1:\n        dem += 1\nprint(dem)',
    hints: ['Đảo ngược x: lặp while t > 0, mỗi bước y = y * 10 + t % 10 rồi t //= 10.', 'Dùng math.gcd(x, y) để tính ước chung lớn nhất.'],
  }),

  // Chương 6: Danh sách
  vnoi('b6-61', 'ndccard', 'Các lá bài Blackjack', 3, 'Duyệt bộ ba trong danh sách', 'Chọn ba lá khác nhau nghĩa là ba chỉ số i < j < k. Duyệt hết các bộ ba và giữ tổng lớn nhất không vượt quá M.', {
    format: ['Vào: dòng đầu là N và M; tiếp theo là N số nguyên dương khác nhau ghi trên các lá bài.', 'Ra: tổng lớn nhất của ba lá bài khác nhau mà không vượt quá M (đề đảm bảo luôn có).'],
    io: [
      ['5 21\n10\n4\n8\n2\n9', '21'],
      ['4 100\n10\n20\n30\n40', '90'],
      ['3 6\n1\n2\n3', '6', 'Chỉ có đúng ba lá bài.'],
      ['5 10\n7\n6\n1\n2\n3', '10', 'Lá lớn nhất vẫn được dùng.'],
      ['9 77\n25\n58\n8\n36\n41\n13\n7\n37\n57\n', '77', 'Chín lá bài chưa sắp xếp.'],
      ['4 10\n1\n2\n3\n100', '6', 'Có lá lớn hơn M.'],
      ['4 35\n2\n14\n19\n8\n', '35', 'Các lá bài chưa được sắp xếp.'],
    ],
    large: [[() => {
      const r = rng(103);
      const s = new Set<number>();
      while (s.size < 150) s.add(r(10000) + 1);
      return `150 15000\n${[...s].join('\n')}`;
    }, '15000', '150 lá bài.']],
    sol: 'import sys\n\ndata = list(map(int, sys.stdin.read().split()))\nn, m = data[0], data[1]\na = sorted(data[2:2 + n])\nbest = 0\nfor i in range(n):\n    j, k = i + 1, n - 1\n    while j < k:\n        s = a[i] + a[j] + a[k]\n        if s > m:\n            k -= 1\n        else:\n            best = max(best, s)\n            j += 1\nprint(best)',
    hints: ['Các số có thể nằm trên nhiều dòng: đọc hết bằng sys.stdin.read().split().', 'Ba vòng for lồng nhau với i < j < k, giữ tổng lớn nhất mà không vượt quá M.'],
  }),

  // Chương 7: Xâu ký tự
  vnoi('b7-61', 'hp_thpt_21_a', 'THPT Hải Phòng 2021 - Bài 1', 2, 'Lọc chữ cái Latin trong xâu', 'Duyệt từng ký tự, chỉ giữ ký tự nằm trong khoảng a tới z hoặc A tới Z.', {
    de: 'Cho xâu S gồm chữ cái, chữ số, dấu cách và ký tự đặc biệt. Bỏ đi mọi ký tự không phải chữ cái Latin (a tới z, A tới Z), các chữ còn lại giữ nguyên thứ tự.',
    format: ['Vào: một dòng là xâu S gồm chữ cái, chữ số, dấu cách và ký tự đặc biệt.', 'Ra: xâu S sau khi bỏ mọi ký tự không phải chữ cái Latin.'],
    io: [
      ['Py#thon 3.12!', 'Python'],
      ['abc', 'abc'],
      ['1 + 2 = 3 la ba', 'laba', 'Phần lớn là chữ số và dấu.'],
      ['  He@llo   W*orld  ', 'HelloWorld', 'Có dấu cách ở đầu và cuối.'],
      ['azAZ 09 !?', 'azAZ', 'Có chữ a, z, A, Z ở hai đầu bảng chữ cái.'],
      ['A1b2C3', 'AbC', 'Chữ xen với chữ số.'],
      ['a[b]c^d_e`f{g}|h~', 'abcdefgh', 'Các ký tự [ ] ^ _ ` { } | ~ không phải chữ cái.'],
    ],
    sol: 's = input()\nprint("".join(c for c in s if "a" <= c <= "z" or "A" <= c <= "Z"))',
    hints: ['Duyệt for c in s và chỉ giữ lại các ký tự là chữ cái Latin.', 'So sánh "a" <= c <= "z" hoặc "A" <= c <= "Z", rồi ghép các ký tự giữ lại bằng "".join(...).'],
  }),
  vnoi('b7-62', 'bedao_m15_uppercase', 'Bedao Mini Contest 15 - UPPERCASE', 2, 'Tách từ và viết hoa chữ cái đầu', 'split() tách xâu thành các từ và bỏ hết dấu cách thừa. Viết hoa ký tự đầu của từng từ rồi nối lại.', {
    format: ['Vào: một dòng là xâu s gồm chữ thường, chữ hoa và dấu cách.', 'Ra: xâu sau khi xóa mọi dấu cách và viết hoa chữ cái đầu của mỗi từ.'],
    io: [
      ['xin chao viet nam', 'XinChaoVietNam'],
      ['python', 'Python'],
      ['a b c', 'ABC', 'Mỗi từ chỉ có một chữ cái.'],
      ['  hoc   lap trinh  ', 'HocLapTrinh', 'Nhiều dấu cách liền nhau.'],
      ['Hello World', 'HelloWorld', 'Chữ đầu đã viết hoa sẵn.'],
      ['A', 'A', 'Một chữ cái.'],
      ['   x', 'X', 'Có dấu cách ở đầu.'],
    ],
    sol: 's = input()\nprint("".join(w[0].upper() + w[1:] for w in s.split()))',
    hints: ['s.split() cho danh sách các từ, không còn dấu cách.', 'Với mỗi từ w, ghép w[0].upper() với w[1:], rồi nối tất cả bằng "".join(...).'],
  }),
  vnoi('b7-63', 'c11str2', 'Tiền tố và hậu tố', 3, 'So khớp phần cuối với phần đầu', 'Xâu c ngắn nhất là a nối với phần còn lại của b sau đoạn chồng lên nhau dài nhất giữa cuối a và đầu b.', {
    format: ['Vào: dòng một là xâu a, dòng hai là xâu b (chữ cái thường).', 'Ra: xâu c ngắn nhất nhận a làm phần đầu và b làm phần cuối.'],
    io: [
      ['hello\nloan', 'helloan'],
      ['abc\nxyz', 'abcxyz'],
      ['aaaa\naaab', 'aaaab', 'Phần chồng lên nhau dài.'],
      ['abcd\nbc', 'abcdbc', 'b nằm bên trong a nhưng không ở cuối.'],
      ['abc\nabc', 'abc', 'Hai xâu giống nhau.'],
      ['ab\nabcd', 'abcd', 'a là phần đầu của b.'],
      ['a\nb', 'ab', 'Hai xâu một ký tự khác nhau.'],
      ['aba\nbab', 'abab', 'Chồng lên nhau một phần.'],
    ],
    large: [[() => {
      const r = rng(107);
      const w = (n: number) => Array.from({ length: n }, () => 'ab'[r(2)]).join('');
      const chung = w(1500);
      return `${w(500)}${chung}\n${chung}${w(400)}`;
    }, 'aababaaaaaaabbbababaaaaabbbaababaaaabaaabaaabababbbbbbbbaaaaaabaaabaabbbabbbbbaaaabaabbbaaababaabbaabbbabbaaaaaaababbbbaabbaabaaaabaababbababbbaabbabaabbababbbbbaababbbaababbaaaaaaabbaaaababaabbbaaaabbabaabbbbababbbbbbaabaababbbaaabaaabaababaababaabaabaaababaabababbbbbabbaabbbaabbaabbbbaabbbababaaaaabbaaaaabababbababbbbaabbbababaabaabaaabbaaaaaabbaabbbabaaababaabababababaababaabbabaabaabababbbaabbbbbbaaaaaabbbababbbbbabaaabaaaabbbaaabbbababbbababaaababbabbaaaaaabaaabbaaabaabaaabbaabbbaabbabbbbbbbbaaababbaaabbabaaaabaaababbaabaababbbabbabbabaaabbbaabaababbabaabbbabbabbababbbbabbababababbbbbbabaabaaaaabbababababbaaaabbaabaaaababaabbbaaababbabbbbbaabbaaabbbbbbababbaababaaaaaabaabbabbbbaabbbbabaaaaabaaabaabbbaabbaaabbabbbabbbaaabbbbabbaaabbbababbbababbabbbbbbbaaaaababbabbabbabbbaaaaaabbbbbbaabaababbbabaabbbaaaaaaabbabbbbbbbbbbaababaaabaabbaaaaabaabbbabbbaababbbbaaabbabbbabaabbaabbbbaabbbbbbabbbaaaabbbaaaaabbabbababbaaaaaaabababbaabaabaabaaabaaaabbabbabbabaaaabbaabbbbbbabbaaabaabababbabababbbbbabbabbaabababbbababbabaabbbabbbaaabbabbabbaaabababaabbbbbbaaabaabababaababbaaabbbbabaabaaaabbabaabaaaaaabaaaaababaababbbbaaaaababbaabbbbaababbbbabbbabbabbaaabbbaabababaaababaaabbabbbbabaabbbababbbababaabaabababbababbabaabaabbababaabaababaabababbabbbbbababbbaabbaaaaaabbaaabaabbbaaaabaaabbaaabbabaababaaaaabbababbaabaabaabbbabababaaabababaabbaaaabbaabaabaabbabbaaabababbababbbabbaababbababbbbbbabababbbbaabaaabbbaaaabaabaaabaababbbaaaaaababbabbbabaaaaabbbbbbbababbbabaaaaaaaababababbaaaabbaabbabbbaaaaabbbbabbbbabbaaaabbbbaaaaaaaaabbaaabaababbaaababbbababaaaabbaababbbbbaabbbaabaabbbaabababbbbaaaabbabaaabbaababbbaabbabbabbabaababaaabbbababbaabbabbaaabbbbbabbaaaaaaaabbaaabbbaaaabbbaaababaaabbaabababaabbaabbbaaabbbbabaababbabaaabbbaababbabbabbaaabaabaaabbbabbabbbabbababbaabbaaaaaabaabaababbbbaaabbbbabaaababababbabaaabbabaababababbbbaaaaabababababbabaabbbbabaabaaaaaaababaabbababbaaaabaabbbabbbbbabaaabaabbabbbbbbaaaaabbaaabaabbaabaabbbaaababbbbabbbbbabbabbabbbbbbaabbbbaabbbbbaaabbaaababbabbaababbbbaaaaaaabbbbbabbaaabaaabaaabaababbbaabbaabbbaabbabaabbbbbbbaaaabbabaaabaaabaaaabbbbbabbbaabbbbabbaabbabbbabbababbabbabbbbbbaaabbbaaabbaabaabaabbaabaabbbabaabbbaaaaaaaabababaabaaabbababbaaaaaabbaabbbbbbaaabaabbababbbaaabaabbbbaaabbbbaaabbbbbbbbababbbbbbababbabababbabaaababbbabaaaabbaabbaababbaabbaaaaaaababaabbbaabbbbaaaaabbaabbababbabbabbaabbaababaabaabbabbabbaaabaabbbabbababbbbaabaabbaababbaaa', 'Hai xâu dài khoảng 2000 ký tự.']],
    sol: 'a = input().strip()\nb = input().strip()\nk = min(len(a), len(b))\nwhile k > 0 and a[len(a) - k:] != b[:k]:\n    k -= 1\nprint(a + b[k:])',
    hints: ['c = a + phần còn lại của b. Muốn c ngắn thì phần cuối của a phải trùng với phần đầu của b càng dài càng tốt.', 'Thử k từ min(len(a), len(b)) giảm dần, dừng khi a[len(a) - k:] == b[:k].'],
  }),

  // Chương 9: Thư viện math và số học
  vnoi('b9-61', 'pnumber', 'Tìm số nguyên tố', 3, 'Sàng số nguyên tố', 'Sàng Eratosthenes đánh dấu bội của từng số nguyên tố, nên tìm được mọi số nguyên tố tới B trong một lần.', {
    format: ['Vào: một dòng gồm hai số A và B (1 ≤ A ≤ B ≤ 200000).', 'Ra: mọi số nguyên tố trong đoạn [A, B] theo thứ tự tăng dần, mỗi số một dòng.'],
    io: [
      ['10 20', '11\n13\n17\n19'],
      ['1 2', '2'],
      ['90 100', '97', 'Chỉ có một số nguyên tố.'],
      ['199990 200000', '199999', 'Gần giới hạn trên.'],
      ['317 437\n', '317\n331\n337\n347\n349\n353\n359\n367\n373\n379\n383\n389\n397\n401\n409\n419\n421\n431\n433', 'Đoạn ở giữa.'],
      ['40 49', '41\n43\n47', 'B = 49 là bình phương của số nguyên tố 7.'],
      ['2 2', '2', 'Chỉ có số 2.'],
      ['1 10', '2\n3\n5\n7', 'Bắt đầu từ 1: số 1 không phải số nguyên tố.'],
    ],
    large: [['196000 200000', '196003\n196033\n196039\n196043\n196051\n196073\n196081\n196087\n196111\n196117\n196139\n196159\n196169\n196171\n196177\n196181\n196187\n196193\n196201\n196247\n196271\n196277\n196279\n196291\n196303\n196307\n196331\n196337\n196379\n196387\n196429\n196439\n196453\n196459\n196477\n196499\n196501\n196519\n196523\n196541\n196543\n196549\n196561\n196579\n196583\n196597\n196613\n196643\n196657\n196661\n196663\n196681\n196687\n196699\n196709\n196717\n196727\n196739\n196751\n196769\n196771\n196799\n196817\n196831\n196837\n196853\n196871\n196873\n196879\n196901\n196907\n196919\n196927\n196961\n196991\n196993\n197003\n197009\n197023\n197033\n197059\n197063\n197077\n197083\n197089\n197101\n197117\n197123\n197137\n197147\n197159\n197161\n197203\n197207\n197221\n197233\n197243\n197257\n197261\n197269\n197273\n197279\n197293\n197297\n197299\n197311\n197339\n197341\n197347\n197359\n197369\n197371\n197381\n197383\n197389\n197419\n197423\n197441\n197453\n197479\n197507\n197521\n197539\n197551\n197567\n197569\n197573\n197597\n197599\n197609\n197621\n197641\n197647\n197651\n197677\n197683\n197689\n197699\n197711\n197713\n197741\n197753\n197759\n197767\n197773\n197779\n197803\n197807\n197831\n197837\n197887\n197891\n197893\n197909\n197921\n197927\n197933\n197947\n197957\n197959\n197963\n197969\n197971\n198013\n198017\n198031\n198043\n198047\n198073\n198083\n198091\n198097\n198109\n198127\n198139\n198173\n198179\n198193\n198197\n198221\n198223\n198241\n198251\n198257\n198259\n198277\n198281\n198301\n198313\n198323\n198337\n198347\n198349\n198377\n198391\n198397\n198409\n198413\n198427\n198437\n198439\n198461\n198463\n198469\n198479\n198491\n198503\n198529\n198533\n198553\n198571\n198589\n198593\n198599\n198613\n198623\n198637\n198641\n198647\n198659\n198673\n198689\n198701\n198719\n198733\n198761\n198769\n198811\n198817\n198823\n198827\n198829\n198833\n198839\n198841\n198851\n198859\n198899\n198901\n198929\n198937\n198941\n198943\n198953\n198959\n198967\n198971\n198977\n198997\n199021\n199033\n199037\n199039\n199049\n199081\n199103\n199109\n199151\n199153\n199181\n199193\n199207\n199211\n199247\n199261\n199267\n199289\n199313\n199321\n199337\n199343\n199357\n199373\n199379\n199399\n199403\n199411\n199417\n199429\n199447\n199453\n199457\n199483\n199487\n199489\n199499\n199501\n199523\n199559\n199567\n199583\n199601\n199603\n199621\n199637\n199657\n199669\n199673\n199679\n199687\n199697\n199721\n199729\n199739\n199741\n199751\n199753\n199777\n199783\n199799\n199807\n199811\n199813\n199819\n199831\n199853\n199873\n199877\n199889\n199909\n199921\n199931\n199933\n199961\n199967\n199999', 'Sàng tới 200000.']],
    sol: 'a, b = map(int, input().split())\nnt = [True] * (b + 1)\nnt[0] = False\nif b >= 1:\n    nt[1] = False\ni = 2\nwhile i * i <= b:\n    if nt[i]:\n        for k in range(i * i, b + 1, i):\n            nt[k] = False\n    i += 1\nprint("\\n".join(str(x) for x in range(a, b + 1) if nt[x]))',
    hints: ['Tạo danh sách nt toàn True, đánh dấu 0 và 1 không phải số nguyên tố.', 'Với mỗi i còn là số nguyên tố, đánh dấu i * i, i * i + i, ... là hợp số. Cuối cùng in các số từ A tới B còn đánh dấu True.'],
  }),
  vnoi('b9-62', 'etf', 'Phi hàm Euler', 4, 'Phân tích thừa số nguyên tố', 'phi(n) = n nhân với (1 - 1/p) cho mỗi ước nguyên tố p của n, nên chỉ cần tìm các ước nguyên tố khác nhau.', {
    format: ['Vào: dòng đầu là T; T dòng sau, mỗi dòng một số n (1 ≤ n ≤ 10^6).', 'Ra: mỗi dòng một số là phi(n): số các số từ 1 tới n nguyên tố cùng nhau với n.'],
    io: [
      ['3\n6\n7\n12', '2\n6\n4'],
      ['1\n1', '1'],
      ['2\n1000000\n999983', '400000\n999982', 'Số lớn và số nguyên tố lớn.'],
      ['1\n36', '12', 'Số chính phương.'],
      ['5\n34\n130\n2\n234\n14\n', '16\n48\n1\n72\n6', 'Có n = 2.'],
      ['1\n999999', '466560', 'Số lớn có nhiều ước nguyên tố.'],
    ],
    large: [[() => {
      const r = rng(109);
      return `500\n${lines(500, () => String(r(1000000) + 1))}`;
    }, '69696\n339360\n155904\n496800\n109984\n46112\n125658\n187200\n174504\n33088\n605616\n172096\n242424\n143268\n344440\n882366\n763156\n511056\n259672\n408240\n512976\n450800\n90560\n456192\n420336\n184080\n23328\n9120\n346320\n361984\n258240\n230580\n263088\n650272\n338184\n260960\n379904\n501696\n61248\n326184\n629856\n290840\n472500\n184896\n17280\n362496\n604440\n566376\n288052\n260000\n330672\n281856\n363792\n321080\n191232\n32904\n422280\n124656\n12656\n102960\n245280\n28368\n60336\n165280\n334800\n472560\n439600\n512640\n73656\n67956\n269136\n268486\n32344\n104172\n176104\n106368\n371520\n197280\n322272\n50112\n41696\n236664\n352608\n17268\n190400\n142560\n66960\n248160\n68698\n153600\n183000\n572056\n182400\n9792\n78080\n42960\n388608\n65888\n532224\n77760\n830700\n274264\n519216\n509184\n359496\n608800\n176640\n404984\n38064\n184704\n112320\n144000\n183072\n231840\n17648\n264580\n126000\n145944\n363400\n474760\n840024\n36360\n252288\n448224\n290446\n304128\n522348\n537384\n352512\n247248\n666400\n108480\n680400\n100150\n218592\n403200\n290304\n176640\n187200\n684864\n377520\n794536\n271040\n191556\n131200\n757120\n119592\n426912\n185760\n424588\n2976\n143664\n367840\n93744\n221000\n244800\n27784\n314760\n319536\n256608\n188224\n55080\n413696\n236292\n449856\n573056\n218880\n89856\n706560\n367200\n206080\n177120\n76160\n452496\n27696\n200880\n922366\n249984\n206782\n392160\n129200\n316800\n161568\n199056\n615600\n470592\n436032\n443492\n695296\n186880\n271728\n528000\n77616\n480832\n224640\n247690\n250800\n611496\n43680\n464436\n261396\n96320\n112320\n613312\n230040\n355300\n168240\n276480\n428400\n148680\n469920\n177888\n546144\n312672\n547668\n298616\n814192\n233496\n69164\n96000\n50400\n148960\n791430\n274680\n50176\n705024\n443532\n401856\n288864\n249600\n233280\n729880\n93418\n125088\n400512\n305544\n264384\n197712\n213888\n144064\n192000\n713856\n69512\n652248\n216456\n146304\n362544\n789412\n25344\n78400\n205272\n211904\n222528\n760320\n343552\n244736\n803910\n518400\n95040\n121232\n23968\n907470\n663876\n286416\n353380\n88560\n430560\n318240\n240000\n861036\n354048\n148824\n177552\n358596\n237440\n907956\n603720\n117960\n248064\n797040\n16776\n561120\n217992\n232848\n960540\n139008\n423168\n263040\n208656\n714792\n226240\n173440\n230560\n354816\n44352\n61600\n925848\n63072\n263848\n453888\n393240\n460080\n529920\n105440\n242400\n424800\n10176\n474838\n331200\n808560\n299988\n245952\n53136\n64512\n41472\n170880\n360360\n158400\n976192\n79840\n294880\n311686\n838704\n259840\n70992\n151506\n349920\n125048\n538272\n239040\n268800\n475200\n54432\n102404\n766296\n404352\n131040\n382200\n229248\n891696\n507744\n652236\n69804\n273970\n595128\n96596\n162000\n749088\n323484\n199296\n5264\n267896\n756010\n137640\n280800\n307584\n3640\n658560\n274018\n225120\n93744\n214560\n29640\n349920\n72432\n896176\n224640\n520992\n101376\n595296\n660540\n490032\n421848\n422040\n233280\n450048\n226800\n220176\n145656\n714112\n490480\n815616\n648000\n472848\n705408\n309968\n639576\n253386\n49140\n326592\n119664\n441084\n633420\n306360\n205344\n484344\n270720\n616320\n941640\n411840\n455170\n185472\n17208\n197280\n93720\n23648\n111552\n477180\n137880\n929976\n340560\n317520\n29376\n408384\n460200\n246606\n287496\n54192\n310662\n404992\n58080\n374088\n451584\n543744\n72992\n70560\n109200\n117504\n709920\n83832\n130416\n646736\n511680\n184320\n147136\n63240\n100716\n203240\n786240\n246240\n216320\n3258\n233088\n18000\n132448\n200808\n362592\n288144\n454960\n142560\n414016\n116496\n158392\n13824\n55440\n114688\n404352\n829480\n488232\n575280\n157360\n296928\n63360\n297792\n335104\n388752\n603680\n350784\n641232\n56448\n255744\n481640\n658464\n16128\n144704\n227680\n34824\n34948\n498960\n58752\n549256\n139104\n150144\n214176\n363640\n368820\n222048\n119568\n307680\n297792\n152960\n225432\n391680\n189522\n223424\n464\n262440\n424512\n269052\n1944', '500 số tới 10^6.']],
    sol: 'def phi(n):\n    kq = n\n    p = 2\n    while p * p <= n:\n        if n % p == 0:\n            while n % p == 0:\n                n //= p\n            kq -= kq // p\n        p += 1\n    if n > 1:\n        kq -= kq // n\n    return kq\n\nt = int(input())\nfor _ in range(t):\n    print(phi(int(input())))',
    hints: ['Tìm các ước nguyên tố p của n bằng cách chia thử p từ 2 tới căn bậc hai của n.', 'Mỗi ước nguyên tố p làm kết quả giảm đi kq // p. Phần còn lại lớn hơn 1 sau khi chia hết cũng là một ước nguyên tố.'],
  }),
  vnoi('b9-63', 'c11prime', 'Số nguyên tố', 4, 'Lũy thừa của số nguyên tố', 'Nếu n = p^q thì q không quá 60. Thử từng q, lấy căn bậc q của n rồi kiểm tra lại bằng số nguyên.', {
    format: ['Vào: một số nguyên n (n ≤ 10^18).', 'Ra: nếu n = p^q với p là số nguyên tố và q > 1 thì in p và q, ngược lại in 0.'],
    io: [
      ['8', '2 3'],
      ['12', '0'],
      ['1', '0', 'n bằng 1.'],
      ['7', '0', 'Số nguyên tố với số mũ 1 không được tính.'],
      ['999999874000003969', '999999937 2', 'Bình phương của một số nguyên tố lớn.'],
      ['576460752303423488', '2 59', 'Số mũ rất lớn.'],
      ['1000000000000000000', '0', '10 không phải số nguyên tố.'],
      ['50625\n', '0', '50625 = 15 mũ 4 nhưng 15 không phải số nguyên tố.'],
      ['4', '2 2', 'Lũy thừa nhỏ nhất: 2 mũ 2.'],
      ['2', '0', 'Số nguyên tố nhỏ nhất.'],
      ['36', '0', '36 = 6 mũ 2 nhưng 6 không phải số nguyên tố.'],
      ['999949000866995087', '999983 3', 'Lập phương của một số nguyên tố lớn.'],
    ],
    sol: 'def la_nt(x):\n    if x < 2:\n        return False\n    i = 2\n    while i * i <= x:\n        if x % i == 0:\n            return False\n        i += 1\n    return True\n\nn = int(input())\nkq = "0"\nfor q in range(60, 1, -1):\n    p = round(n ** (1 / q))\n    for c in (p - 1, p, p + 1):\n        if c >= 2 and c ** q == n and la_nt(c):\n            kq = f"{c} {q}"\n            break\n    if kq != "0":\n        break\nprint(kq)',
    hints: ['Vì 2^60 > 10^18 nên q không quá 60. Thử từng q và tính c = round(n ** (1 / q)).', 'Số thực có sai số, nên thử cả c - 1, c, c + 1 và kiểm tra c ** q == n bằng số nguyên. Cuối cùng kiểm tra c có là số nguyên tố.'],
  }),

  // Chương 11: Từ điển và tập hợp
  vnoi('b11-61', 'th_thpt_20_b', 'THPT Thanh Hóa 2020 - Điểm ảnh', 2, 'Đếm tần suất bằng từ điển', 'Từ điển đếm số lần xuất hiện của mỗi mã màu chỉ trong một lần duyệt.', {
    format: ['Vào: dòng đầu là N; dòng hai là N mã màu.', 'Ra: số điểm ảnh của màu xuất hiện nhiều nhất.'],
    io: [
      ['5\n3 1 3 2 3', '3'],
      ['4\n7 8 9 10', '1'],
      ['1\n1000000', '1', 'Chỉ có một điểm ảnh.'],
      ['6\n5 5 6 6 7 7', '2', 'Nhiều màu cùng xuất hiện nhiều nhất.'],
      ['4\n2 2 2 2', '4', 'Chỉ có một màu.'],
      ['7\n1 2 2 3 3 3 1', '3', 'Các màu có số điểm ảnh khác nhau.'],
    ],
    large: [[() => {
      const r = rng(113);
      return `100000\n${seq(100000, () => r(1000) + 1)}`;
    }, '138', '100000 điểm ảnh.']],
    sol: 'n = int(input())\ndem = {}\nfor x in input().split():\n    dem[x] = dem.get(x, 0) + 1\nprint(max(dem.values()))',
    hints: ['Dùng từ điển dem: khóa là mã màu, giá trị là số lần xuất hiện.', 'dem[x] = dem.get(x, 0) + 1 cho mỗi mã màu, cuối cùng in max(dem.values()).'],
  }),
  vnoi('b11-62', 'nd_thpt_2223_e', 'Cặp số bằng nhau', 3, 'Đếm cặp bằng từ điển', 'Một giá trị xuất hiện c lần tạo ra c * (c - 1) / 2 cặp, nên chỉ cần đếm số lần xuất hiện của mỗi giá trị.', {
    format: ['Vào: dòng đầu là N; dòng hai là N số nguyên dương.', 'Ra: số cặp (i, j) với i < j và a[i] = a[j].'],
    io: [
      ['4\n1 2 1 1', '3'],
      ['3\n1 2 3', '0'],
      ['5\n9 9 9 9 9', '10', 'Mọi số bằng nhau.'],
      ['6\n1000000000 1 1000000000 1 1 2', '4', 'Có số rất lớn.'],
      ['1\n5', '0', 'Chỉ có một số.'],
      ['2\n7 7', '1', 'Chỉ có một cặp.'],
      ['4\n1 2 1 2', '2', 'Hai giá trị, mỗi giá trị có một cặp.'],
    ],
    large: [[() => {
      const r = rng(127);
      return `100000\n${seq(100000, () => r(50000) + 1)}`;
    }, '99622', '100000 số: so sánh mọi cặp sẽ quá chậm.']],
    sol: 'from collections import Counter\n\nn = int(input())\ndem = Counter(input().split())\nprint(sum(c * (c - 1) // 2 for c in dem.values()))',
    hints: ['Đếm số lần xuất hiện của mỗi giá trị bằng từ điển hoặc Counter.', 'Giá trị xuất hiện c lần cho c * (c - 1) // 2 cặp. Cộng lại cho mọi giá trị.'],
  }),
  vnoi('b11-63', 'nd_thpt_2021_b', 'Số Đặc Biệt', 3, 'Đếm tần suất và giữ thứ tự', 'Đếm trước bằng từ điển, rồi duyệt lại dãy theo thứ tự ban đầu để in các số chỉ xuất hiện một lần.', {
    format: ['Vào: dòng đầu là N; N dòng sau, mỗi dòng một số nguyên A[i].', 'Ra: dòng đầu là số lượng số chỉ xuất hiện đúng một lần; các dòng sau là các số đó theo thứ tự trong dãy.'],
    io: [
      ['5\n4\n-2\n4\n7\n0', '3\n-2\n7\n0'],
      ['3\n1\n1\n1', '0'],
      ['1\n-1000000000', '1\n-1000000000', 'Dãy chỉ có một số.'],
      ['6\n5\n6\n5\n6\n8\n9', '2\n8\n9', 'Hai số cuối là số đặc biệt.'],
      ['4\n1\n2\n3\n4', '4\n1\n2\n3\n4', 'Mọi số chỉ xuất hiện một lần.'],
      ['4\n0\n0\n-1\n-1', '0', 'Không có số đặc biệt; có số 0 và số âm.'],
      ['2\n5\n-5', '2\n5\n-5', 'Hai số đối nhau là hai số khác nhau.'],
      ['5\n7\n7\n7\n1\n1', '0', 'Số nào cũng bị lặp lại.'],
    ],
    large: [[() => {
      const r = rng(131);
      const a = Array.from({ length: 50000 }, () => r(5000));
      for (let i = 0; i < 20; i++) a[r(50000)] = 100000 + i;
      return `50000\n${a.join('\n')}`;
    }, '22\n100016\n100000\n100011\n100008\n100019\n1024\n100015\n100013\n100005\n100001\n100003\n100007\n100014\n100010\n100018\n100017\n100009\n100004\n100002\n100006\n132\n100012', '50000 số, chỉ vài số đặc biệt.']],
    sol: 'import sys\nfrom collections import Counter\n\ndata = sys.stdin.read().split()\nn = int(data[0])\na = data[1:1 + n]\ndem = Counter(a)\ndb = [x for x in a if dem[x] == 1]\nprint(len(db))\nfor x in db:\n    print(x)',
    hints: ['Lần duyệt thứ nhất: đếm số lần xuất hiện của mỗi số bằng từ điển.', 'Lần duyệt thứ hai: theo đúng thứ tự trong dãy, giữ các số có số lần xuất hiện bằng 1.'],
  }),
  vnoi('b11-64', 'ltpmseq', 'Tìm xâu', 3, 'Đếm số lần xuất hiện của xâu', 'Từ điển đếm được cả xâu, không chỉ số. Xâu cần tìm là xâu có số lần xuất hiện lẻ.', {
    format: ['Vào: dòng đầu là n; n dòng sau, mỗi dòng một xâu.', 'Ra: xâu duy nhất xuất hiện lẻ lần, không có thì in -1.'],
    io: [
      ['5\nan\nbinh\nan\ncuong\ncuong', 'binh'],
      ['4\nx\ny\ny\nx', '-1'],
      ['1\nPyHero', 'PyHero', 'Chỉ có một xâu.'],
      ['7\nab\nAB\nab\nAB\nab\nAB\nAB', 'ab', 'Chữ hoa và chữ thường là khác nhau.'],
      ['3\na\na\na', 'a', 'Một xâu xuất hiện ba lần.'],
    ],
    large: [[() => {
      const r = rng(137);
      const words = Array.from({ length: 25000 }, () => Array.from({ length: 3 + r(5) }, () => 'abcdefghij'[r(10)]).join(''));
      const all = [...words, ...words, 'pyhero'];
      for (let i = all.length - 1; i > 0; i--) {
        const j = r(i + 1);
        [all[i], all[j]] = [all[j], all[i]];
      }
      return `${all.length}\n${all.join('\n')}`;
    }, 'pyhero', '50001 xâu.']],
    sol: 'n = int(input())\ndem = {}\nfor _ in range(n):\n    s = input().strip()\n    dem[s] = dem.get(s, 0) + 1\nkq = "-1"\nfor s, c in dem.items():\n    if c % 2 == 1:\n        kq = s\nprint(kq)',
    hints: ['Đếm số lần xuất hiện của mỗi xâu bằng từ điển.', 'Tìm xâu có số lần lẻ (c % 2 == 1). Không có xâu nào như vậy thì in -1.'],
  }),
];
