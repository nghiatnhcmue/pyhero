// Đề tự luyện số 1–3 của mục Đội tuyển. Đề, test và lời giải đều do PyHero viết.
// Mỗi bộ đề lấy một bộ đề thật làm khuôn: số bài, thời gian, các mảng kiến thức và độ khó tăng dần.
// Như phòng thi, mọi bài đọc dữ liệu từ tệp TEN.INP và ghi kết quả ra tệp TEN.OUT.
import type { CodeBossExercise } from '../../types/curriculum.ts';
import { bai, lines, rng, seq } from './originalBuild.ts';

/** Bảng ký tự ngẫu nhiên, '#' với xác suất wall/100, đặt S ở góc trên trái và T ở góc dưới phải */
function maze(seed: number, m: number, n: number, wall: number): string {
  const r = rng(seed);
  const g: string[][] = Array.from({ length: m }, () => Array.from({ length: n }, () => (r(100) < wall ? '#' : '.')));
  g[0][0] = 'S';
  g[m - 1][n - 1] = 'T';
  // Mở các ô sát S và T để đường đi không bị chặn ngay từ đầu
  g[0][1] = g[1][0] = g[m - 1][n - 2] = g[m - 2][n - 1] = '.';
  return `${m} ${n}\n${g.map((row) => row.join('')).join('\n')}`;
}

export const ORIGINAL_ITEMS: CodeBossExercise[] = [
  // ===== Đề tự luyện số 1 =====
  bai('dt-tl01-a', 'TIENLE', 'Rút tiền', 2, 'Tham lam với mệnh giá tiền',
    'Máy rút tiền có các tờ tiền mệnh giá 500, 200, 100, 50, 20 và 10 nghìn đồng, mỗi loại có rất nhiều tờ. Bạn Lan cần rút đúng N nghìn đồng.\n\nYêu cầu: Tính số tờ tiền ít nhất máy cần trả.',
    'Với bộ mệnh giá này, luôn lấy tờ lớn nhất còn lấy được là tối ưu, nên chỉ cần chia lấy phần nguyên và phần dư lần lượt từ tờ lớn tới tờ nhỏ.',
    {
      format: [
        'Dữ liệu vào (TIENLE.INP): một số nguyên N (10 ≤ N ≤ 10^12, N chia hết cho 10).',
        'Kết quả (TIENLE.OUT): số tờ tiền ít nhất.',
      ],
      io: [
        ['380', '5'],
        ['10', '1'],
        ['90', '3', 'Không phải lúc nào cũng dùng được tờ 50.'],
        ['40', '2', 'Hai tờ 20.'],
        ['1000000000000', '2000000000', 'N rất lớn: không cập nhật từng tờ một.'],
        ['987654321230', '1975308645', 'N lớn, dùng đủ các loại tờ.'],
        ['30', '2', 'Hai tờ: 20 và 10.'],
        ['80', '3', 'Ba loại tờ 50, 20, 10.'],
        ['700', '2', 'Hai tờ: 500 và 200.'],
        ['990', '6', 'Dùng đủ các loại tờ, tờ 200 và tờ 20 mỗi loại hai tờ.'],
        ['500', '1', 'Vừa đúng một tờ lớn nhất.'],
        ['60', '2', 'Hai tờ khác loại.'],
        ['490', '5', 'Số tiền sát dưới một tờ 500.'],
        ['1000000', '2000', 'N đúng bằng 10 mũ 6.'],
        ['1000010', '2001', 'N vừa vượt 10 mũ 6.'],
        ['999999999990', '2000000004', 'N sát dưới mốc lớn nhất.'],
      ],
      partial: { percent: 50, when: 'N ≤ 10^6', has: ([n]) => n <= 10 ** 6 },
      sol: `with open("TIENLE.INP") as f:
    n = int(f.read())
dem = 0
for m in (500, 200, 100, 50, 20, 10):
    dem += n // m
    n %= m
with open("TIENLE.OUT", "w") as f:
    print(dem, file=f)`,
      hints: ['Lấy càng nhiều tờ 500 càng tốt, phần còn lại lấy tờ 200, cứ thế tới tờ 10.', 'Số tờ loại m là n // m, phần còn lại là n % m. Đừng trừ từng tờ một vì N tới 10^12.'],
    }),
  bai('dt-tl01-b', 'CAPDOI', 'Cặp đôi', 3, 'Đếm cặp theo số dư',
    'Cho dãy gồm N số nguyên dương a_1, a_2, ..., a_N và số nguyên dương K.\n\nYêu cầu: Đếm số cặp chỉ số (i, j) với i < j sao cho a_i + a_j chia hết cho K.',
    'a_i + a_j chia hết cho K khi số dư của a_i và a_j cộng lại bằng 0 hoặc K. Đếm số lần gặp mỗi số dư là đủ, không cần thử từng cặp.',
    {
      format: [
        'Dữ liệu vào (CAPDOI.INP): dòng một gồm N và K; dòng hai gồm N số a_i.',
        'Kết quả (CAPDOI.OUT): số cặp thỏa mãn.',
        'Giới hạn: N ≤ 10^5; a_i, K ≤ 10^9.',
      ],
      io: [
        ['5 3\n1 2 3 4 5', '4'],
        ['4 2\n2 4 6 8', '6'],
        ['1 5\n5', '0', 'Chỉ có một số.'],
        ['3 1\n7 8 9', '3', 'K = 1: mọi cặp đều thỏa.'],
        ['3 1000000000\n999999999 1 1000000000', '1', 'K rất lớn.'],
        ['10 6\n7 16 21 10 25 29 23 8 10 9\n', '8', 'Dãy 10 số với K = 6.'],
        ['4 4\n2 2 2 2', '6', 'Số dư bằng đúng một nửa K: các số cùng số dư ghép được với nhau.'],
        ['3 5\n5 10 15', '3', 'Mọi số đều chia hết cho K.'],
        ['2 2\n1 1', '1', 'Hai số lẻ có tổng chẵn.'],
        ['3 7\n1 2 3', '0', 'Không có cặp nào thỏa mãn.'],
        ['4 3\n3 6 1 2', '2', 'Có cả số chia hết cho K và số không chia hết.'],
      ],
      large: [[() => {
        const r = rng(503);
        return `100000 1000\n${seq(100000, () => r(1000000000) + 1)}`;
      }, '4999871', 'N = 10^5: thử mọi cặp sẽ quá chậm.'], [() => `1000 100\n${seq(1000, (i) => ((i * 37) % 1000) + 1)}`, '4990', 'Dãy đủ 1000 số.'], [() => `100000 1\n${seq(100000, (i) => (i % 1000) + 1)}`, '4999950000', 'K = 1: mọi cặp đều thỏa, đáp án rất lớn.'], [() => `100000 1000000000\n${seq(100000, (i) => (i % 2 ? 400000000 : 600000000))}`, '2500000000', 'Chỉ có hai giá trị, phải ghép chéo với nhau.']],
      partial: { percent: 60, when: 'N ≤ 1000', has: ([n]) => n <= 1000 },
      sol: `with open("CAPDOI.INP") as f:
    data = list(map(int, f.read().split()))
n, k = data[0], data[1]
dem = {}
cap = 0
for x in data[2:2 + n]:
    r = x % k
    cap += dem.get((k - r) % k, 0)
    dem[r] = dem.get(r, 0) + 1
with open("CAPDOI.OUT", "w") as f:
    print(cap, file=f)`,
      hints: [
        'Chỉ số dư khi chia cho K là quan trọng: a_i + a_j chia hết cho K khi (a_i % K + a_j % K) % K == 0.',
        'Duyệt dãy, với số có dư r cộng thêm số lượng số đã gặp có dư (K - r) % K, rồi tăng đếm của r.',
      ],
    }),
  bai('dt-tl01-c', 'DAYCON', 'Đoạn dài nhất', 4, 'Hai con trỏ trên dãy số dương',
    'Cho dãy gồm N số nguyên dương a_1, a_2, ..., a_N và số nguyên S.\n\nYêu cầu: Tìm độ dài lớn nhất của một đoạn các phần tử liên tiếp có tổng không vượt quá S. Nếu không có đoạn nào thì ghi 0.',
    'Các số đều dương nên khi đầu phải của đoạn tiến lên, đầu trái tốt nhất cũng chỉ tiến lên. Hai con trỏ cùng đi một chiều, tổng cộng O(N) bước.',
    {
      format: [
        'Dữ liệu vào (DAYCON.INP): dòng một gồm N và S; dòng hai gồm N số a_i.',
        'Kết quả (DAYCON.OUT): độ dài đoạn dài nhất.',
        'Giới hạn: N ≤ 10^5; a_i ≤ 10^4; 0 ≤ S ≤ 10^9.',
      ],
      io: [
        ['6 10\n2 3 1 2 5 4', '4'],
        ['3 1\n5 6 7', '0'],
        ['4 100\n10 20 30 40', '4', 'Cả dãy.'],
        ['5 6\n6 1 1 1 6', '3', 'Đoạn ở giữa.'],
        ['1 7\n7', '1', 'Tổng đúng bằng S.'],
        ['3 0\n1 1 1', '0', 'S = 0: không đoạn nào thỏa mãn.'],
        ['5 3\n1 1 1 1 1', '3', 'Mọi số bằng nhau.'],
        ['4 5\n9 1 1 9', '2', 'Số đầu và số cuối đều lớn hơn S.'],
        ['1 5\n7', '0', 'Số duy nhất đã lớn hơn S.'],
        ['4 10\n4 3 3 9', '3', 'Tổng ba số đầu vừa bằng S.'],
        ['4 9\n4 3 3 9', '2', 'Tổng ba số đầu lớn hơn S đúng 1.'],
      ],
      large: [[() => {
        const r = rng(509);
        return `100000 2500000\n${seq(100000, () => r(10000) + 1)}`;
      }, '538', 'N = 10^5: thử mọi đoạn sẽ quá chậm.'], [() => `1000 30000\n${seq(1000, (i) => ((i * 7919) % 10000) + 1)}`, '8', 'Dãy đủ 1000 số.'], [() => `100000 1000000000\n${seq(100000, () => 10000)}`, '100000', 'Mọi số đều lớn nhất, tổng cả dãy vừa đúng bằng S.'], [() => `100000 99999\n${seq(100000, (i) => (i < 50000 ? 10000 : 1))}`, '50004', 'Nửa đầu toàn số lớn, nửa sau toàn số nhỏ.']],
      partial: { percent: 50, when: 'N ≤ 1000', has: ([n]) => n <= 1000 },
      sol: `with open("DAYCON.INP") as f:
    data = list(map(int, f.read().split()))
n, s = data[0], data[1]
a = data[2:2 + n]
trai = tong = best = 0
for phai in range(n):
    tong += a[phai]
    while tong > s:
        tong -= a[trai]
        trai += 1
    best = max(best, phai - trai + 1)
with open("DAYCON.OUT", "w") as f:
    print(best, file=f)`,
      hints: [
        'Giữ đoạn [trai, phai] và tổng của nó. Mỗi lần thêm a[phai], nếu tổng vượt S thì bỏ dần phần tử ở đầu trái.',
        'Vì các số đều dương, đầu trái không bao giờ phải lùi lại. Cập nhật độ dài lớn nhất sau mỗi bước.',
      ],
    }),
  bai('dt-tl01-d', 'MECUNG', 'Mê cung', 4, 'Tìm kiếm theo chiều rộng trên lưới',
    'Mê cung là bảng M dòng, N cột. Ô "." đi được, ô "#" là tường, ô "S" là chỗ xuất phát, ô "T" là cửa ra. Mỗi bước, bạn đi sang một ô chung cạnh không phải tường.\n\nYêu cầu: Tính số bước ít nhất để đi từ S tới T. Nếu không tới được thì ghi -1.',
    'Mọi bước có cùng độ dài nên BFS từ S lan ra theo từng lớp, ô T được thăm lần đầu đúng ở số bước ít nhất.',
    {
      format: [
        'Dữ liệu vào (MECUNG.INP): dòng một gồm M và N; M dòng sau, mỗi dòng N ký tự.',
        'Kết quả (MECUNG.OUT): số bước ít nhất, hoặc -1.',
        'Giới hạn: M, N ≤ 300. Bảng có đúng một ô S và một ô T.',
      ],
      io: [
        ['3 4\nS..#\n.#..\n...T', '5'],
        ['2 3\nS#T\n.#.', '-1'],
        ['1 2\nST', '1', 'S và T cạnh nhau.'],
        ['3 3\nS#.\n.#.\n..T', '4', 'Phải đi vòng.'],
        ['4 5\nS....\n####.\n.....\nT####', '11', 'Đường zíc zắc.'],
        ['5 4\n....\n...T\n.#.#\n.#.S\n...#\n', '4', 'Phải đi lên trên mới tới được T.'],
        ['1 3\nT.S', '2', 'Phải đi sang trái.'],
        ['3 3\nS#T\n.#.\n...', '6', 'Đi xuống rồi vòng lên.'],
        ['2 2\nS.\n.T', '2', 'Hai đường dài như nhau.'],
        ['3 3\nT..\n##.\nS..', '6', 'S ở dưới, T ở trên, phải đi vòng.'],
        ['3 1\nS\n#\nT', '-1', 'Mê cung chỉ có một cột và bị chặn.'],
        ['3 3\nS#T\n###\n...', '-1', 'S bị vây kín.'],
        ['3 3\n.S.\n..T\n...\n', '2', 'S và T ở gần nhau, xung quanh có nhiều ô trống.'],
      ],
      large: [
        [() => maze(521, 300, 300, 30), '598', 'Bảng 300 x 300 có nhiều tường.'],
        [() => maze(523, 300, 300, 0), '598', 'Không có tường.'],
        [() => {
          // Hàng lẻ là tường, chừa một lỗ lần lượt ở mép phải rồi mép trái: đường đi uốn khúc rất dài
          const g = Array.from({ length: 299 }, (_, i) =>
            i % 2 === 0 ? '.'.repeat(300) : (i % 4 === 1 ? '#'.repeat(299) + '.' : '.' + '#'.repeat(299)));
          g[0] = 'S' + g[0].slice(1);
          g[298] = g[298].slice(0, 299) + 'T';
          return `299 300\n${g.join('\n')}`;
        }, '44849', 'Đường uốn khúc dài.'],
      ],
      sol: `from collections import deque

with open("MECUNG.INP") as f:
    m, n = map(int, f.readline().split())
    g = [f.readline().rstrip("\\n") for _ in range(m)]
for i in range(m):
    for j in range(n):
        if g[i][j] == "S":
            si, sj = i, j
        elif g[i][j] == "T":
            ti, tj = i, j
dist = [[-1] * n for _ in range(m)]
dist[si][sj] = 0
q = deque([(si, sj)])
while q:
    i, j = q.popleft()
    for a, b in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
        if 0 <= a < m and 0 <= b < n and g[a][b] != "#" and dist[a][b] == -1:
            dist[a][b] = dist[i][j] + 1
            q.append((a, b))
with open("MECUNG.OUT", "w") as f:
    print(dist[ti][tj], file=f)`,
      hints: [
        'Dùng hàng đợi (collections.deque): bắt đầu từ S, mỗi lần lấy một ô ra và thêm các ô kề chưa thăm, không phải tường.',
        'Lưu dist[i][j] là số bước tới ô (i, j); ô chưa tới giữ -1. Đáp án là dist tại ô T.',
      ],
    }),

  // ===== Đề tự luyện số 2 =====
  bai('dt-tl02-a', 'NHANSO', 'Nhân chữ số', 2, 'Vòng lặp while với số lớn',
    'Với một số tự nhiên N, thao tác "nhân" là thay N bằng tích các chữ số của nó. Ví dụ 39 → 27 → 14 → 4.\n\nYêu cầu: Đếm số thao tác "nhân" cần làm cho tới khi N chỉ còn một chữ số.',
    'Lặp while trong khi số còn từ hai chữ số. Python tính đúng tích của số rất dài, nên không lo tràn số.',
    {
      format: [
        'Dữ liệu vào (NHANSO.INP): số tự nhiên N có không quá 100 chữ số.',
        'Kết quả (NHANSO.OUT): số thao tác.',
      ],
      io: [
        ['39', '3'],
        ['7', '0'],
        ['999', '4', 'Ba chữ số 9.'],
        ['10', '1', 'Có chữ số 0.'],
        ['277777788888899', '11', 'Cần nhiều thao tác.'],
        ['9'.repeat(100), '2', 'N có 100 chữ số.'],
        ['0', '0', 'N = 0 chỉ có một chữ số.'],
        ['25', '2', 'Tích 2 x 5 = 10 rồi về 0.'],
        ['99', '2', 'Tích các chữ số lại là số có hai chữ số.'],
        ['505', '1', 'Có chữ số 0.'],
        ['111', '1', 'Mọi chữ số đều là 1.'],
        ['9\n', '0', 'Số có một chữ số, cuối tệp có dấu xuống dòng.'],
      ],
      sol: `with open("NHANSO.INP") as f:
    s = f.read().strip()
dem = 0
while len(s) > 1:
    tich = 1
    for c in s:
        tich *= int(c)
    s = str(tich)
    dem += 1
with open("NHANSO.OUT", "w") as f:
    print(dem, file=f)`,
      hints: ['Giữ N dạng xâu để dễ lấy từng chữ số.', 'Lặp while len(s) > 1: nhân các chữ số lại, đổi tích về xâu, tăng biến đếm.'],
    }),
  bai('dt-tl02-b', 'HAIMAU', 'Dải hai màu', 3, 'Cửa sổ trượt với từ điển đếm',
    'Một dải ruy băng gồm N ô, mỗi ô tô một màu được ghi bằng một chữ cái thường. Bạn Minh muốn cắt ra một đoạn liên tiếp dài nhất mà trong đoạn đó có không quá hai màu khác nhau.\n\nYêu cầu: Tính độ dài đoạn dài nhất cắt được.',
    'Giữ một cửa sổ [trái, phải] và từ điển đếm màu trong cửa sổ. Khi có hơn hai màu thì thu đầu trái lại; mỗi đầu chỉ đi tới, tổng cộng O(N).',
    {
      format: [
        'Dữ liệu vào (HAIMAU.INP): một xâu gồm N chữ cái thường (N ≤ 10^5).',
        'Kết quả (HAIMAU.OUT): độ dài đoạn dài nhất.',
      ],
      io: [
        ['abaccc', '4'],
        ['aaaa', '4'],
        ['abc', '2', 'Ba màu khác nhau.'],
        ['z', '1', 'Một ô.'],
        ['abababcbcbcbcbc', '10', 'Hai đoạn hai màu nối nhau.'],
        ['ab', '2', 'Đúng hai màu.'],
        ['abcabcabc', '2', 'Ba màu xen kẽ: đoạn dài nhất chỉ gồm hai ô.'],
        ['aabbaabbcc', '8', 'Đoạn dài nhất ở đầu dải.'],
        ['abbbac', '5', 'Đoạn dài nhất nằm ở đầu.'],
        ['cabbba', '5', 'Đoạn dài nhất nằm ở cuối.'],
        ['aabbcc', '4', 'Mỗi màu có hai ô liền nhau.'],
        ['a\n', '1', 'Dải chỉ có một ô, cuối tệp có dấu xuống dòng.'],
      ],
      large: [[() => {
        const r = rng(541);
        let s = '';
        while (s.length < 100000) s += 'abcd'[r(4)].repeat(1 + r(30));
        return s.slice(0, 100000);
      }, '255', 'Xâu dài 10^5.'], [() => 'aabab'.repeat(100) + 'c' + 'bbcbc'.repeat(99) + 'abca', '500', 'Xâu dài đúng 1000 ký tự.'], [() => 'a'.repeat(100000), '100000', 'Cả dải chỉ có một màu.'], [() => 'ab'.repeat(30000) + 'c'.repeat(40000), '60000', 'Màu thứ ba xuất hiện ở giữa dải.']],
      partial: { percent: 50, when: 'N ≤ 1000', has: (_, s) => s.length <= 1000 },
      sol: `with open("HAIMAU.INP") as f:
    s = f.read().strip()
dem = {}
trai = best = 0
for phai, c in enumerate(s):
    dem[c] = dem.get(c, 0) + 1
    while len(dem) > 2:
        d = s[trai]
        dem[d] -= 1
        if dem[d] == 0:
            del dem[d]
        trai += 1
    best = max(best, phai - trai + 1)
with open("HAIMAU.OUT", "w") as f:
    print(best, file=f)`,
      hints: [
        'Dùng hai con trỏ trái, phải và một từ điển đếm số ô của mỗi màu trong đoạn.',
        'Thêm s[phai]; khi từ điển có hơn hai khóa thì bớt s[trai] và tiến trai, xóa khóa có số đếm bằng 0.',
      ],
    }),
  bai('dt-tl02-c', 'LICHHOP', 'Lịch họp', 4, 'Tham lam theo thời điểm kết thúc',
    'Phòng họp của trường nhận N đăng kí, cuộc họp thứ i bắt đầu lúc s_i và kết thúc lúc e_i. Hai cuộc họp không được diễn ra cùng lúc, nhưng một cuộc có thể bắt đầu đúng lúc cuộc trước kết thúc.\n\nYêu cầu: Tính số cuộc họp nhiều nhất có thể xếp vào phòng.',
    'Luôn chọn cuộc họp kết thúc sớm nhất trong số còn xếp được: nó để lại nhiều thời gian nhất cho các cuộc sau.',
    {
      format: [
        'Dữ liệu vào (LICHHOP.INP): dòng một là N; N dòng sau, mỗi dòng s_i và e_i (0 ≤ s_i < e_i ≤ 10^9).',
        'Kết quả (LICHHOP.OUT): số cuộc họp nhiều nhất.',
        'Giới hạn: N ≤ 10^5.',
      ],
      io: [
        ['4\n1 3\n2 5\n3 6\n6 8', '3'],
        ['3\n1 10\n2 3\n4 5', '2'],
        ['1\n0 1000000000', '1', 'Một cuộc họp.'],
        ['3\n5 6\n5 6\n5 6', '1', 'Các cuộc trùng giờ.'],
        ['5\n1 2\n2 3\n3 4\n1 4\n4 5', '4', 'Nối tiếp đúng thời điểm.'],
        ['2\n1 5\n5 10', '2', 'Cuộc sau bắt đầu đúng lúc cuộc trước kết thúc.'],
        ['3\n1 100\n2 3\n3 4', '2', 'Cuộc họp dài lại bắt đầu sớm nhất.'],
        ['2\n3 5\n1 3', '2', 'Danh sách chưa sắp xếp, hai cuộc chạm nhau.'],
        ['3\n1 5\n4 6\n5 9', '2', 'Cuộc họp ở giữa chồng lên hai cuộc kia.'],
        ['3\n9 10\n10 11\n100 101', '3', 'Phải so theo giá trị số.'],
        ['15\n0 1000000000\n0 4\n3 5\n4 7\n6 9\n7 8\n8 12\n9 10\n10 14\n13 15\n14 15\n15 20\n18 21\n20 25\n999999999 1000000000', '9', 'Có 15 cuộc họp, giờ ở hai đầu giới hạn.'],
      ],
      large: [[() => {
        const r = rng(547);
        return `100000\n${lines(100000, () => {
          const s = r(1000000000);
          return `${s} ${Math.min(1000000000, s + 1 + r(20000))}`;
        })}`;
      }, '53416', 'N = 10^5.'], [() => `100000\n${lines(100000, (i) => `${i} ${i + 1}`)}`, '100000', 'Cuộc nào cũng bắt đầu đúng lúc cuộc trước kết thúc.'], [() => `100000\n${lines(100000, (i) => `${i} ${1000000000 - i}`)}`, '1', 'Các cuộc họp lồng vào nhau.']],
      partial: { percent: 40, when: 'N ≤ 15', has: ([n]) => n <= 15 },
      sol: `with open("LICHHOP.INP") as f:
    data = list(map(int, f.read().split()))
n = data[0]
hop = sorted((data[2 + 2 * i], data[1 + 2 * i]) for i in range(n))
dem, het = 0, -1
for e, s in hop:
    if s >= het:
        dem += 1
        het = e
with open("LICHHOP.OUT", "w") as f:
    print(dem, file=f)`,
      hints: [
        'Sắp xếp các cuộc họp theo thời điểm kết thúc tăng dần.',
        'Duyệt lần lượt, nhận cuộc họp nếu nó bắt đầu không sớm hơn lúc cuộc vừa nhận kết thúc.',
      ],
    }),
  bai('dt-tl02-d', 'DAO', 'Quần đảo', 4, 'Đếm thành phần liên thông trên lưới',
    'Bản đồ một vùng biển là bảng M dòng, N cột, mỗi ô ghi một chữ số: 0 là biển, từ 1 tới 9 là đất. Các ô đất chung cạnh thuộc cùng một đảo.\n\nYêu cầu: Cho biết có bao nhiêu đảo và đảo lớn nhất gồm bao nhiêu ô.',
    'Mỗi lần gặp ô đất chưa thăm là gặp một đảo mới; loang (BFS hoặc DFS) từ ô đó để đánh dấu và đếm cả đảo.',
    {
      format: [
        'Dữ liệu vào (DAO.INP): dòng một gồm M và N; M dòng sau, mỗi dòng N chữ số viết liền.',
        'Kết quả (DAO.OUT): hai số là số đảo và số ô của đảo lớn nhất (bằng 0 nếu không có đảo).',
        'Giới hạn: M, N ≤ 300.',
      ],
      io: [
        ['3 4\n1100\n0101\n0011', '2 3'],
        ['2 2\n00\n00', '0 0'],
        ['1 1\n9', '1 1', 'Một ô đất.'],
        ['3 3\n101\n010\n101', '5 1', 'Chéo nhau không tính là chung đảo.'],
        ['4 5\n11111\n00001\n11101\n10111', '1 14', 'Đảo hình xoắn.'],
        ['1 5\n10101', '3 1', 'Bản đồ một dòng.'],
        ['5 1\n1\n1\n0\n1\n1', '2 2', 'Bản đồ một cột.'],
        ['2 2\n99\n99', '1 4', 'Toàn đất.'],
        ['3 3\n101\n101\n111', '1 7', 'Đảo hình chữ U: phải loang cả lên trên.'],
        ['2 2\n01\n11', '1 3', 'Phải loang sang trái.'],
        ['1 1\n0', '0 0', 'Chỉ có một ô biển.'],
        ['3 3\n123\n406\n789', '1 8', 'Đảo vòng quanh một ô biển.'],
        ['2 3\n102\n030', '3 1', 'Các ô chỉ chạm góc là các đảo khác nhau.'],
        ['2 4\n1102\n1102', '2 4', 'Hai đảo to nhỏ khác nhau.'],
        ['1 9\n123456789', '1 9', 'Đất ghi đủ các chữ số từ 1 tới 9 vẫn là một đảo.'],
      ],
      large: [[() => {
        const r = rng(557);
        return `300 300\n${lines(300, () => Array.from({ length: 300 }, () => (r(100) < 45 ? '0' : String(1 + r(9)))).join(''))}`;
      }, '4187 797', 'Bảng 300 x 300.']],
      sol: `from collections import deque

with open("DAO.INP") as f:
    m, n = map(int, f.readline().split())
    g = [f.readline().strip() for _ in range(m)]
tham = [[False] * n for _ in range(m)]
so_dao = lon_nhat = 0
for i in range(m):
    for j in range(n):
        if g[i][j] != "0" and not tham[i][j]:
            so_dao += 1
            tham[i][j] = True
            q = deque([(i, j)])
            dien_tich = 0
            while q:
                x, y = q.popleft()
                dien_tich += 1
                for a, b in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if 0 <= a < m and 0 <= b < n and g[a][b] != "0" and not tham[a][b]:
                        tham[a][b] = True
                        q.append((a, b))
            lon_nhat = max(lon_nhat, dien_tich)
with open("DAO.OUT", "w") as f:
    print(so_dao, lon_nhat, file=f)`,
      hints: [
        'Duyệt mọi ô. Gặp ô đất chưa thăm thì tăng số đảo và loang từ ô đó.',
        'Loang bằng hàng đợi (BFS) thay vì đệ quy, vì đảo có thể tới 90000 ô và đệ quy sâu sẽ lỗi.',
      ],
    }),

  // ===== Đề tự luyện số 3 =====
  bai('dt-tl03-a', 'CHUSO', 'Chữ số thứ K', 3, 'Đếm theo nhóm số cùng số chữ số',
    'Viết liên tiếp các số nguyên dương 1, 2, 3, ... thành một dãy chữ số: 123456789101112131415...\n\nYêu cầu: Cho biết chữ số thứ K của dãy (đánh số từ 1).',
    'Có 9 số 1 chữ số, 90 số 2 chữ số, 900 số 3 chữ số... Trừ dần từng nhóm để biết chữ số thứ K nằm trong số nào, không cần viết dãy ra.',
    {
      format: [
        'Dữ liệu vào (CHUSO.INP): số nguyên K (1 ≤ K ≤ 10^15).',
        'Kết quả (CHUSO.OUT): chữ số thứ K.',
      ],
      io: [
        ['5', '5'],
        ['11', '0'],
        ['10', '1', 'Chữ số đầu của số 10.'],
        ['190', '1', 'Chữ số đầu của số 100.'],
        ['1000000000000000', '2', 'K rất lớn: không viết được cả dãy.'],
        ['123456789012345', '3', 'K lớn.'],
        ['9', '9', 'Chữ số cuối cùng của nhóm số có một chữ số.'],
        ['1', '1', 'K = 1.'],
        ['189', '9', 'Chữ số cuối của số 99.'],
        ['2890', '1', 'Chữ số đầu tiên của số 1000.'],
        ['2889', '9', 'Chữ số cuối cùng của các số có ba chữ số.'],
        ['192', '0', 'Chữ số thứ ba của số 100.'],
        ['38889', '9', 'Chữ số cuối cùng của các số có bốn chữ số.'],
        ['100000', '2', 'K đúng bằng 10 mũ 5.'],
        ['100001', '2', 'K vừa vượt 10 mũ 5.'],
        ['999999999999999', '2', 'K sát dưới mốc lớn nhất.'],
      ],
      partial: { percent: 40, when: 'K ≤ 10^5', has: ([k]) => k <= 10 ** 5 },
      sol: `with open("CHUSO.INP") as f:
    k = int(f.read())
so_chu_so, dem, bat_dau = 1, 9, 1
while k > so_chu_so * dem:
    k -= so_chu_so * dem
    so_chu_so += 1
    dem *= 10
    bat_dau *= 10
so = bat_dau + (k - 1) // so_chu_so
with open("CHUSO.OUT", "w") as f:
    print(str(so)[(k - 1) % so_chu_so], file=f)`,
      hints: [
        'Nhóm số có d chữ số gồm 9 x 10^(d - 1) số, chiếm d x 9 x 10^(d - 1) chữ số. Trừ dần các nhóm khỏi K.',
        'Khi K nằm trong nhóm d chữ số: số chứa nó là 10^(d - 1) + (K - 1) // d, vị trí trong số là (K - 1) % d.',
      ],
    }),
  bai('dt-tl03-b', 'TONGCHAN', 'Tổng chẵn', 3, 'Tổng cộng dồn và tính chẵn lẻ',
    'Cho dãy gồm N số nguyên a_1, a_2, ..., a_N.\n\nYêu cầu: Đếm số đoạn con (gồm các phần tử liên tiếp, có ít nhất một phần tử) có tổng là số chẵn.',
    'Đoạn (i, j] có tổng chẵn khi hai tổng cộng dồn P[i] và P[j] cùng tính chẵn lẻ. Đếm số tổng cộng dồn chẵn và lẻ là đủ.',
    {
      format: [
        'Dữ liệu vào (TONGCHAN.INP): dòng một là N; dòng hai gồm N số nguyên (|a_i| ≤ 10^9).',
        'Kết quả (TONGCHAN.OUT): số đoạn con có tổng chẵn.',
        'Giới hạn: N ≤ 10^5.',
      ],
      io: [
        ['3\n1 2 3', '2'],
        ['4\n2 4 6 8', '10'],
        ['1\n7', '0', 'Một số lẻ.'],
        ['5\n-1 -1 -1 -1 -1', '6', 'Số âm.'],
        ['2\n1 1', '1', 'Hai số lẻ.'],
        ['3\n0 0 0', '6', 'Toàn số 0.'],
        ['1\n4', '1', 'Chỉ có một số và là số chẵn.'],
        ['1\n-2', '1', 'Chỉ có một số chẵn âm.'],
        ['4\n1 2 2 1', '4', 'Hai số lẻ ở hai đầu.'],
      ],
      large: [[() => {
        const r = rng(563);
        return `100000\n${seq(100000, () => r(2000000001) - 1000000000)}`;
      }, '2500001980', 'N = 10^5.'], [() => `1000\n${seq(1000, (i) => ((i * 7919) % 2001) - 1000)}`, '250002', 'Dãy đủ 1000 số, có cả số âm.'], [() => `100000\n${seq(100000, () => 999999999)}`, '2500000000', 'Mọi số đều lẻ.'], [() => `100000\n${seq(100000, () => -1000000000)}`, '5000050000', 'Mọi số đều chẵn, đáp án rất lớn.']],
      partial: { percent: 50, when: 'N ≤ 1000', has: ([n]) => n <= 1000 },
      sol: `with open("TONGCHAN.INP") as f:
    data = list(map(int, f.read().split()))
n = data[0]
dem = [1, 0]  # số tổng cộng dồn chẵn, lẻ (P[0] = 0 là chẵn)
p = kq = 0
for x in data[1:1 + n]:
    p = (p + x) % 2
    kq += dem[p]
    dem[p] += 1
with open("TONGCHAN.OUT", "w") as f:
    print(kq, file=f)`,
      hints: [
        'Gọi P[i] là tổng cộng dồn tới i, P[0] = 0. Tổng đoạn (i, j] là P[j] - P[i].',
        'Hiệu chẵn khi P[i] và P[j] cùng chẵn hoặc cùng lẻ. Duyệt j, cộng số P[i] trước đó cùng tính chẵn lẻ với P[j].',
      ],
    }),
  bai('dt-tl03-c', 'CAUTHANG', 'Cầu thang', 4, 'Quy hoạch động đếm cách với tổng trượt',
    'Cầu thang có N bậc, đánh số 1 tới N; bạn đang đứng ở mặt đất (bậc 0). Mỗi bước bạn leo lên từ 1 tới K bậc. Có M bậc bị hỏng, không được đặt chân lên. Bậc N không hỏng.\n\nYêu cầu: Đếm số cách leo từ bậc 0 lên đúng bậc N, chia lấy dư cho 1 000 000 007.',
    'Số cách tới bậc i bằng tổng số cách tới K bậc ngay dưới nó (nếu bậc i không hỏng). Giữ tổng của K giá trị gần nhất để mỗi bậc chỉ mất O(1).',
    {
      format: [
        'Dữ liệu vào (CAUTHANG.INP): dòng một gồm N, K, M; dòng hai gồm M số là các bậc hỏng (dòng này trống nếu M = 0).',
        'Kết quả (CAUTHANG.OUT): số cách chia dư cho 10^9 + 7.',
        'Giới hạn: N ≤ 10^5; K ≤ 100.',
      ],
      io: [
        ['4 2 0\n', '5'],
        ['5 3 1\n2', '5'],
        ['1 1 0\n', '1', 'Một bậc.'],
        ['6 2 2\n2 3', '0', 'Hai bậc hỏng liền nhau, mỗi bước chỉ tới 2 bậc.'],
        ['10 10 0\n', '512', 'Bước dài bằng cả cầu thang.'],
        ['1 4 0\n\n', '1', 'N = 1, K lớn hơn N.'],
        ['3 1 1\n2', '0', 'Mỗi bước chỉ một bậc mà bậc 2 hỏng.'],
        ['5 2 1\n1', '3', 'Bậc 1 hỏng.'],
        ['5 2 1\n4', '3', 'Bậc sát đỉnh bị hỏng.'],
        ['7 3 2\n1 6', '9', 'Bậc đầu tiên và bậc sát đỉnh bị hỏng.'],
        ['2 5 0\n', '2', 'K lớn hơn N và không có bậc hỏng.'],
        ['50 2 0\n', '365010934', 'Số cách rất lớn, phải lấy dư.'],
        ['6 2 3\n2 4 5\n', '0', 'Ba bậc hỏng, hai bậc liền nhau ở gần đỉnh.'],
      ],
      large: [[() => {
        const r = rng(569);
        const bad = new Set<number>();
        while (bad.size < 2000) bad.add(1 + r(99999));
        return `100000 100 2000\n${[...bad].join(' ')}`;
      }, '546689436', 'N = 10^5, K = 100: cộng lại K giá trị cho mỗi bậc sẽ chậm.'], [() => `1000 10 50\n${seq(50, (i) => i * 19 + 5)}`, '415943805', 'N = 1000, K = 10 và 50 bậc hỏng.'], [() => `100000 100 100\n${seq(100, (i) => 5000 + i)}`, '0', 'Có 100 bậc hỏng liền nhau, bước dài nhất cũng không qua được.'], ['1000 100 0\n', '442838655', 'N nhỏ nhưng K lớn nhất, không có bậc hỏng.']],
      partial: { percent: 50, when: 'N ≤ 1000 và K ≤ 10', has: ([n, k]) => n <= 1000 && k <= 10 },
      sol: `MOD = 10 ** 9 + 7
with open("CAUTHANG.INP") as f:
    data = list(map(int, f.read().split()))
n, k, m = data[0], data[1], data[2]
hong = set(data[3:3 + m])
f = [0] * (n + 1)
f[0] = 1
cua_so = 1  # tổng f[i - k .. i - 1]
for i in range(1, n + 1):
    f[i] = 0 if i in hong else cua_so
    cua_so = (cua_so + f[i]) % MOD
    if i - k >= 0:
        cua_so = (cua_so - f[i - k]) % MOD
with open("CAUTHANG.OUT", "w") as f_out:
    print(f[n] % MOD, file=f_out)`,
      hints: [
        'f[i] là số cách tới bậc i: f[0] = 1; f[i] = 0 nếu bậc i hỏng, ngược lại f[i] = f[i - 1] + ... + f[i - K].',
        'Giữ tổng của K giá trị f gần nhất: thêm f[i] vào, bớt f[i - K] ra, mỗi bậc chỉ tốn O(1). Nhớ chia dư sau mỗi phép tính.',
      ],
    }),
  bai('dt-tl03-d', 'MANGLUOI', 'Mạng lưới', 5, 'Cây khung nhỏ nhất (Kruskal)',
    'Trường có N phòng máy, đánh số 1 tới N, và M phương án kéo cáp; phương án thứ i nối hai phòng u_i, v_i với chi phí c_i. Cần chọn một số phương án để mọi phòng máy liên lạc được với nhau (trực tiếp hoặc qua phòng khác).\n\nYêu cầu: Tính tổng chi phí nhỏ nhất. Nếu không thể nối mọi phòng thì ghi -1.',
    'Thuật toán Kruskal: xét cáp theo chi phí tăng dần, nhận cáp nếu nó nối hai nhóm phòng chưa liên lạc; dùng DSU để biết hai phòng đã chung nhóm chưa.',
    {
      format: [
        'Dữ liệu vào (MANGLUOI.INP): dòng một gồm N và M; M dòng sau, mỗi dòng u_i, v_i, c_i.',
        'Kết quả (MANGLUOI.OUT): tổng chi phí nhỏ nhất, hoặc -1.',
        'Giới hạn: N ≤ 10^4; M ≤ 10^5; c_i ≤ 10^6.',
      ],
      io: [
        ['4 5\n1 2 3\n2 3 1\n3 4 4\n1 4 2\n1 3 5', '6'],
        ['3 1\n1 2 5', '-1'],
        ['1 0\n', '0', 'Một phòng máy.'],
        ['3 3\n1 2 7\n1 2 1\n2 3 2', '3', 'Hai cáp nối cùng hai phòng.'],
        ['5 6\n1 2 4\n2 3 4\n3 1 4\n4 5 1\n3 4 9\n2 5 8', '17'],
        ['2 0\n', '-1', 'Hai phòng, không có phương án nào.'],
        ['4 2\n1 2 1\n3 4 1', '-1', 'Hai nhóm phòng tách rời.'],
        ['2 1\n2 1 1000000', '1000000', 'Chỉ có một phương án.'],
        ['4 3\n1 2 5\n1 3 5\n1 4 5', '15', 'Mọi phòng nối vào một phòng.'],
        ['4 4\n1 2 1\n2 3 1\n1 3 1\n3 4 9', '11', 'Ba phương án rẻ tạo thành vòng.'],
        ['3 3\n1 2 10\n2 3 9\n1 3 100', '19', 'Phải so theo giá trị số.'],
      ],
      large: [[() => {
        const r = rng(571);
        const n = 10000;
        const e = Array.from({ length: n - 1 }, (_, i) => `${i + 2} ${1 + r(i + 1)} ${1 + r(1000000)}`);
        for (let i = 0; i < 40000; i++) e.push(`${1 + r(n)} ${1 + r(n)} ${1 + r(1000000)}`);
        return `${n} ${e.length}\n${e.join('\n')}`;
      }, '1185546617', '10000 phòng, gần 50000 phương án.'], [() => `10000 100000\n${lines(100000, (i) => `${(i % 10000) + 1} ${(((i % 10000) + 1 + (i % 9999)) % 10000) + 1} ${1000000 - ((i * 7919) % 1000000)}`)}`, '537483819', 'Đủ 10000 phòng và 100000 phương án.']],
      sol: `with open("MANGLUOI.INP") as f:
    data = list(map(int, f.read().split()))
n, m = data[0], data[1]
canh = sorted((data[4 + 3 * i], data[2 + 3 * i], data[3 + 3 * i]) for i in range(m))
cha = list(range(n + 1))


def goc(x):
    while cha[x] != x:
        cha[x] = cha[cha[x]]
        x = cha[x]
    return x


tong = noi = 0
for c, u, v in canh:
    ru, rv = goc(u), goc(v)
    if ru != rv:
        cha[ru] = rv
        tong += c
        noi += 1
with open("MANGLUOI.OUT", "w") as f:
    print(tong if noi == n - 1 else -1, file=f)`,
      hints: [
        'Sắp xếp các phương án theo chi phí tăng dần.',
        'Dùng DSU: nhận cáp (u, v) nếu u và v đang ở hai nhóm khác nhau rồi gộp hai nhóm. Đủ N - 1 cáp thì mọi phòng đã nối.',
      ],
    }),
];
