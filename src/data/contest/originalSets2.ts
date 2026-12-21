// Đề tự luyện số 4–7 của mục Đội tuyển. Đề, test và lời giải đều do PyHero viết.
// Như phòng thi, mọi bài đọc dữ liệu từ tệp TEN.INP và ghi kết quả ra tệp TEN.OUT.
import type { CodeBossExercise } from '../../types/curriculum.ts';
import { bai, lines, rng, seq } from './originalBuild.ts';

export const ORIGINAL_ITEMS_2: CodeBossExercise[] = [
  // ===== Đề tự luyện số 4 =====
  bai('dt-tl04-a', 'BOICHUNG', 'Chia hết', 3, 'Bao hàm loại trừ với bội chung nhỏ nhất',
    'Cho bốn số nguyên dương A, B, X, Y.\n\nYêu cầu: Đếm các số nguyên trong đoạn [A, B] chia hết cho X hoặc chia hết cho Y.',
    'Số bội của X không vượt quá n là n // X. Cộng số bội của X và của Y rồi trừ phần đếm hai lần, tức các bội của BCNN(X, Y).',
    {
      format: [
        'Dữ liệu vào (BOICHUNG.INP): một dòng gồm A, B, X, Y (1 ≤ A ≤ B ≤ 10^18; 1 ≤ X, Y ≤ 10^9).',
        'Kết quả (BOICHUNG.OUT): số lượng số thỏa mãn.',
        'Chấm điểm: 50% số test có B ≤ 10^6.',
      ],
      io: [
        ['1 10 2 3', '7'],
        ['6 7 4 5', '0'],
        ['1 100 7 7', '14', 'X bằng Y.'],
        ['15 15 3 5', '1', 'Một số chia hết cho cả hai.'],
        ['123456789012 987654321098 6 4', '288065844029', 'Bội chung nhỏ nhất của 6 và 4 là 12, không phải 24.'],
        ['1 1000000000000000000 1000000000 999999999', '2000000000', 'B rất lớn: không duyệt từng số.'],
        ['1 1 1 1', '1', 'Nhỏ nhất: A = B = X = Y = 1.'],
        ['1 1000000000000000000 1 1', '1000000000000000000', 'X = 1: mọi số đều thỏa.'],
        ['999999999999999999 1000000000000000000 1000000000 1000000000', '1', 'Chỉ có 10^18 chia hết.'],
      ],
      sol: `from math import gcd

with open("BOICHUNG.INP") as f:
    a, b, x, y = map(int, f.read().split())
bcnn = x // gcd(x, y) * y


def dem(n):
    return n // x + n // y - n // bcnn


with open("BOICHUNG.OUT", "w") as f:
    print(dem(b) - dem(a - 1), file=f)`,
      hints: [
        'Đếm các số từ 1 tới n chia hết cho X hoặc Y: n // X + n // Y - n // BCNN(X, Y).',
        'Đáp án là dem(B) - dem(A - 1). BCNN(X, Y) = X // gcd(X, Y) * Y.',
      ],
    }),
  bai('dt-tl04-b', 'NENXAU', 'Nén xâu', 2, 'Duyệt xâu theo từng nhóm ký tự giống nhau',
    'Để nén một xâu, ta thay mỗi nhóm gồm k ≥ 2 ký tự giống nhau đứng liền nhau bằng ký tự đó viết liền với số k; nhóm chỉ có một ký tự thì giữ nguyên. Ví dụ "aaabccdddd" nén thành "a3bc2d4".\n\nYêu cầu: Cho một xâu, in ra xâu sau khi nén.',
    'Đi qua xâu, mỗi lần gặp đầu một nhóm thì chạy tiếp tới hết nhóm để biết độ dài của nó.',
    {
      format: [
        'Dữ liệu vào (NENXAU.INP): một xâu gồm N chữ cái thường (1 ≤ N ≤ 10^5).',
        'Kết quả (NENXAU.OUT): xâu sau khi nén.',
      ],
      io: [
        ['aaabccdddd', 'a3bc2d4'],
        ['abc', 'abc'],
        ['z', 'z', 'Một ký tự.'],
        ['aaaaaaaaaaaab', 'a12b', 'Số đếm có hai chữ số.'],
        ['abba', 'ab2a', 'Hai nhóm chữ a tách rời.'],
        ['aaaaaaaaaa', 'a10', 'Cả xâu là một nhóm dài 10.'],
      ],
      large: [[(() => {
        const r = rng(601);
        let s = '';
        let last = '';
        while (s.length < 100000) {
          let c = 'abcdefghij'[r(10)];
          if (c === last) c = c === 'a' ? 'b' : 'a';
          s += c.repeat(50 + r(500));
          last = c;
        }
        return s.slice(0, 100000);
      })(), 'b247j242e275i422f419a65e157i160h338b385g103a213b159e125a225j99c121h439i522f523a439h78a285b413d467h290f193g549d244j395c233a362h376j321g372f394b182f214b288d407h181b499h238a242b461j512g227a217d69f197e463i213b315i382b302h524a356c417d170a376g244f508i229f54c113b267c492h124c182a441e402c430d177a524e239j94g431f341i214h543a334h473d256e387a266c179a454h252a509b281c398j331i98f245d174a374b184a121h399e431i444b405a486b256g521d414a500g248h413c191b241f261d312a209b86a353e441a457c144h258a304c201h420b183d228i246e212a255e350j368a118b373d500e470a76f226g277a346f549h144g472b141j494i345a291b322a222b413a528f280j532f148i122c146i287j369f138j106a391j385b338e324g325i457f226g170h285a245g323f104b142i142e65d412j284h197j241b198a165b510h442i287a62d221g152a322h397f268d198h499d433f536h78f78a280g460j90h310a376d116f330b440f434h198b439c264i320c157e242h237i184b87i302j121g94c397i369c206g475b346c535g339j349i201e477c451j505e231h269i447e389c146h163i490f148e282a195g214j335e382a269h322a513d418j214c188f327h96a372e428a535d88h336c459d337a469d73j64b399g101j344e387a418f523b412f406c349a371j507d524e278d384f307d463f414e177j240d306a170f127g188a177h487j392e414c480d69a55b61a401h494g76j307c173i456d303c536a542b309i125a84j423e116c411f513g540i232e300b255a449e538a141b386e167h310e527b128e356d434g421c413j181a163g146a454i518h139d63i169', 'Xâu dài 10^5 với các nhóm dài.']],
      sol: `with open("NENXAU.INP") as f:
    s = f.read().strip()
kq = []
i = 0
while i < len(s):
    j = i
    while j < len(s) and s[j] == s[i]:
        j += 1
    kq.append(s[i] + (str(j - i) if j - i > 1 else ""))
    i = j
with open("NENXAU.OUT", "w") as f:
    print("".join(kq), file=f)`,
      hints: [
        'Dùng hai chỉ số: i ở đầu nhóm, j chạy tới ký tự đầu tiên khác s[i]. Nhóm dài j - i.',
        'Ghép s[i] với độ dài nếu độ dài lớn hơn 1, rồi gán i = j để sang nhóm sau.',
      ],
    }),
  bai('dt-tl04-c', 'KHUVUON', 'Khu vườn', 4, 'Tổng cộng dồn trên bảng hai chiều',
    'Khu vườn hình chữ nhật chia thành M x N ô; ô ở dòng i, cột j có sản lượng a_ij (có thể âm ở chỗ đất xấu). Bác Tư muốn rào một mảnh hình vuông K x K gồm các ô nguyên vẹn.\n\nYêu cầu: Tính tổng sản lượng lớn nhất của một mảnh K x K.',
    'Bảng tổng cộng dồn hai chiều P cho tổng mọi hình chữ nhật trong O(1): P[i][j] - P[i-K][j] - P[i][j-K] + P[i-K][j-K].',
    {
      format: [
        'Dữ liệu vào (KHUVUON.INP): dòng một gồm M, N, K (1 ≤ K ≤ min(M, N)); M dòng sau, mỗi dòng N số a_ij.',
        'Kết quả (KHUVUON.OUT): tổng lớn nhất.',
        'Giới hạn: M, N ≤ 300; |a_ij| ≤ 10^4. Chấm điểm: 40% số test có M, N ≤ 30.',
      ],
      io: [
        ['3 3 2\n1 2 3\n4 5 6\n7 8 9', '28'],
        ['2 3 1\n-1 -2 -3\n-4 -5 -6', '-1'],
        ['2 2 2\n1 1\n1 1', '4', 'K bằng cả khu vườn.'],
        ['3 4 2\n0 0 0 0\n0 -1 5 -1\n0 5 -1 0', '8', 'Có ô âm trong mảnh tốt nhất.'],
        ['1 1 1\n-5', '-5', 'Khu vườn một ô có sản lượng âm.'],
        ['1 5 1\n3 -1 4 -1 5', '5', 'Khu vườn một dòng.'],
      ],
      large: [
        [(() => {
          const r = rng(607);
          return `300 300 37\n${lines(300, () => seq(300, () => r(20001) - 10000))}`;
        })(), '747860', 'Bảng 300 x 300.'],
        [(() => {
          const r = rng(613);
          return `300 300 150\n${lines(300, () => seq(300, () => -1 - r(10000)))}`;
        })(), '-111357773', 'Mọi ô đều âm.'],
      ],
      sol: `with open("KHUVUON.INP") as f:
    data = list(map(int, f.read().split()))
m, n, k = data[0], data[1], data[2]
p = [[0] * (n + 1) for _ in range(m + 1)]
for i in range(m):
    hang = data[3 + i * n: 3 + (i + 1) * n]
    tren, duoi = p[i], p[i + 1]
    s = 0
    for j in range(n):
        s += hang[j]
        duoi[j + 1] = tren[j + 1] + s
best = None
for i in range(k, m + 1):
    for j in range(k, n + 1):
        v = p[i][j] - p[i - k][j] - p[i][j - k] + p[i - k][j - k]
        if best is None or v > best:
            best = v
with open("KHUVUON.OUT", "w") as f:
    print(best, file=f)`,
      hints: [
        'Lập P[i][j] là tổng các ô từ ô (1, 1) tới ô (i, j): P[i][j] = P[i-1][j] + P[i][j-1] - P[i-1][j-1] + a[i][j].',
        'Tổng mảnh K x K có góc dưới phải (i, j) là P[i][j] - P[i-K][j] - P[i][j-K] + P[i-K][j-K]. Đáp án có thể âm, nên đừng khởi tạo kết quả bằng 0.',
      ],
    }),
  bai('dt-tl04-d', 'LEONUI', 'Leo núi', 5, 'Dãy con tăng dài nhất với tìm kiếm nhị phân',
    'Trên đường mòn có N trạm, trạm thứ i ở độ cao h_i. Bạn Hùng đi từ trạm 1 tới trạm N và chọn một số trạm để dừng chụp ảnh, sao cho mỗi trạm dừng sau cao hơn hẳn trạm dừng trước.\n\nYêu cầu: Tính số trạm dừng nhiều nhất.',
    'Đây là dãy con tăng dài nhất. Giữ d[k] là độ cao cuối nhỏ nhất của một dãy tăng dài k + 1; mỗi số mới chỉ cần tìm nhị phân trên d, tổng cộng O(N log N).',
    {
      format: [
        'Dữ liệu vào (LEONUI.INP): dòng một là N; dòng hai gồm N số h_i.',
        'Kết quả (LEONUI.OUT): số trạm dừng nhiều nhất.',
        'Giới hạn: N ≤ 10^5; h_i ≤ 10^9. Chấm điểm: 50% số test có N ≤ 3000.',
      ],
      io: [
        ['6\n3 1 4 1 5 9', '4'],
        ['4\n5 5 5 5', '1'],
        ['5\n5 4 3 2 1', '1', 'Đường đi xuống dốc.'],
        ['1\n7', '1', 'Một trạm.'],
        ['8\n2 9 3 8 4 7 5 6', '5', 'Dãy xen kẽ.'],
        ['6\n1 2 3 1 2 3', '3', 'Hai đoạn tăng giống nhau.'],
        ['7\n10 9 2 5 3 7 101', '4', 'Dãy tăng không liền nhau.'],
      ],
      large: [
        [(() => {
          const r = rng(617);
          return `100000\n${seq(100000, () => r(1000000000) + 1)}`;
        })(), '619', 'N = 10^5: cách O(N^2) quá chậm.'],
        [(() => {
          const r = rng(619);
          return `100000\n${seq(100000, (i) => i * 10 + r(25))}`;
        })(), '80820', 'Dãy gần như tăng dần.'],
      ],
      sol: `from bisect import bisect_left

with open("LEONUI.INP") as f:
    data = list(map(int, f.read().split()))
n = data[0]
d = []
for x in data[1:1 + n]:
    i = bisect_left(d, x)
    if i == len(d):
        d.append(x)
    else:
        d[i] = x
with open("LEONUI.OUT", "w") as f:
    print(len(d), file=f)`,
      hints: [
        'Cách O(N^2): f[i] là số trạm dừng nhiều nhất kết thúc ở i, f[i] = 1 + max f[j] với j < i và h[j] < h[i]. Đủ cho một nửa số test.',
        'Cách nhanh: giữ dãy d tăng dần; với mỗi h, tìm vị trí bisect_left(d, h): thay d tại đó bằng h, hoặc thêm vào cuối nếu vị trí bằng len(d). Đáp án là len(d).',
      ],
    }),
  bai('dt-tl04-e', 'XEBUYT', 'Xe buýt', 5, 'Đường đi ngắn nhất (Dijkstra với heapq)',
    'Thành phố có N bến xe buýt đánh số 1 tới N và M tuyến đường hai chiều; tuyến thứ i nối bến u_i với bến v_i, đi hết w_i phút.\n\nYêu cầu: Tính số phút ít nhất để đi từ bến 1 tới bến N. Nếu không đi được thì ghi -1.',
    'Thời gian đi các tuyến khác nhau nên BFS không còn đúng. Dijkstra luôn lấy ra bến gần nhất chưa chốt bằng hàng đợi ưu tiên heapq.',
    {
      format: [
        'Dữ liệu vào (XEBUYT.INP): dòng một gồm N và M; M dòng sau, mỗi dòng u_i, v_i, w_i.',
        'Kết quả (XEBUYT.OUT): số phút ít nhất, hoặc -1.',
        'Giới hạn: N ≤ 10^4; M ≤ 5 x 10^4; w_i ≤ 10^6.',
      ],
      io: [
        ['4 4\n1 2 1\n2 4 5\n1 3 2\n3 4 2', '4'],
        ['3 1\n1 2 3', '-1'],
        ['1 0\n', '0', 'Bến đầu cũng là bến cuối.'],
        ['3 3\n1 2 1\n2 3 1\n1 3 5', '2', 'Đi vòng nhanh hơn đi thẳng.'],
        ['2 2\n1 2 7\n1 2 3', '3', 'Hai tuyến cùng nối hai bến.'],
        ['6 8\n1 2 7\n1 3 9\n1 6 14\n2 3 10\n2 4 15\n3 4 11\n3 6 2\n4 5 6', '11', 'Đồ thị nhỏ nhiều nhánh.'],
        ['2 0\n', '-1', 'Không có tuyến nào.'],
        ['4 3\n1 2 1\n2 3 1\n3 1 1', '-1', 'Bến N không nối với bến nào.'],
      ],
      large: [[(() => {
        const r = rng(631);
        const n = 10000;
        const e = Array.from({ length: n - 1 }, (_, i) => `${i + 1} ${i + 2} ${500000 + r(500000)}`);
        for (let i = 0; i < 40000; i++) e.push(`${1 + r(n)} ${1 + r(n)} ${1 + r(1000000)}`);
        return `${n} ${e.length}\n${e.join('\n')}`;
      })(), '1163785', '10^4 bến, gần 5 x 10^4 tuyến.']],
      sol: `import heapq

with open("XEBUYT.INP") as f:
    data = list(map(int, f.read().split()))
n, m = data[0], data[1]
ke = [[] for _ in range(n + 1)]
for i in range(m):
    u, v, w = data[2 + 3 * i], data[3 + 3 * i], data[4 + 3 * i]
    ke[u].append((v, w))
    ke[v].append((u, w))
INF = float("inf")
dist = [INF] * (n + 1)
dist[1] = 0
hang_doi = [(0, 1)]
while hang_doi:
    d, u = heapq.heappop(hang_doi)
    if d > dist[u]:
        continue
    for v, w in ke[u]:
        if d + w < dist[v]:
            dist[v] = d + w
            heapq.heappush(hang_doi, (d + w, v))
with open("XEBUYT.OUT", "w") as f:
    print(dist[n] if dist[n] < INF else -1, file=f)`,
      hints: [
        'Lưu đồ thị bằng danh sách kề: ke[u] gồm các cặp (v, w), nhớ thêm cả hai chiều.',
        'Dijkstra: heapq chứa (khoảng cách, bến). Lấy ra bến có khoảng cách nhỏ nhất, bỏ qua nếu đã có khoảng cách tốt hơn, rồi nới các bến kề.',
      ],
    }),

  // ===== Đề tự luyện số 5 =====
  bai('dt-tl05-a', 'NGAYMAI', 'Ngày hôm sau', 2, 'Rẽ nhánh với năm nhuận',
    'Cho T ngày hợp lệ, mỗi ngày gồm ngày d, tháng m, năm y theo dương lịch. Năm nhuận là năm chia hết cho 400, hoặc chia hết cho 4 nhưng không chia hết cho 100; tháng 2 của năm nhuận có 29 ngày.\n\nYêu cầu: Với mỗi ngày đã cho, in ra ngày hôm sau.',
    'Biết số ngày của tháng m là đủ: nếu d chưa phải ngày cuối tháng thì tăng d, ngược lại sang ngày 1 của tháng sau, có thể sang cả năm sau.',
    {
      format: [
        'Dữ liệu vào (NGAYMAI.INP): dòng một là T (1 ≤ T ≤ 1000); T dòng sau, mỗi dòng gồm d, m, y (1 ≤ y ≤ 9999; không có ngày 31/12/9999).',
        'Kết quả (NGAYMAI.OUT): T dòng, mỗi dòng ba số là ngày, tháng, năm của hôm sau.',
      ],
      io: [
        ['2\n28 2 2023\n31 12 1999', '1 3 2023\n1 1 2000'],
        ['1\n15 7 2024', '16 7 2024'],
        ['3\n28 2 1900\n28 2 2100\n29 2 2400', '1 3 1900\n1 3 2100\n1 3 2400', 'Năm chia hết cho 100 chỉ nhuận khi chia hết cho 400.'],
        ['3\n28 2 2000\n28 2 2024\n29 2 2024', '29 2 2000\n29 2 2024\n1 3 2024', 'Năm nhuận: tháng 2 có 29 ngày.'],
        ['12\n31 1 2023\n28 2 2023\n31 3 2023\n30 4 2023\n31 5 2023\n30 6 2023\n31 7 2023\n31 8 2023\n30 9 2023\n31 10 2023\n30 11 2023\n31 12 2023', '1 2 2023\n1 3 2023\n1 4 2023\n1 5 2023\n1 6 2023\n1 7 2023\n1 8 2023\n1 9 2023\n1 10 2023\n1 11 2023\n1 12 2023\n1 1 2024', 'Ngày cuối của mọi tháng: kiểm tra số ngày từng tháng.'],
        ['12\n30 1 2023\n27 2 2023\n30 3 2023\n29 4 2023\n30 5 2023\n29 6 2023\n30 7 2023\n30 8 2023\n29 9 2023\n30 10 2023\n29 11 2023\n30 12 2023', '31 1 2023\n28 2 2023\n31 3 2023\n30 4 2023\n31 5 2023\n30 6 2023\n31 7 2023\n31 8 2023\n30 9 2023\n31 10 2023\n30 11 2023\n31 12 2023', 'Ngày áp cuối của mọi tháng: chưa được sang tháng mới.'],
        ['3\n1 1 1\n31 12 9998\n9 9 9999', '2 1 1\n1 1 9999\n10 9 9999', 'Năm nhỏ nhất và lớn nhất.'],
      ],
      large: [[(() => {
        const r = rng(701);
        const len = (m: number, y: number) =>
          m === 2 ? (y % 400 === 0 || (y % 4 === 0 && y % 100 !== 0) ? 29 : 28) : [4, 6, 9, 11].includes(m) ? 30 : 31;
        return `600\n${lines(600, () => {
          const y = 1 + r(9998);
          const m = 1 + r(12);
          const d = r(3) === 0 ? len(m, y) : 1 + r(len(m, y));
          return `${d} ${m} ${y}`;
        })}`;
      })(), '28 2 4740\n4 8 5738\n1 10 7024\n1 5 1472\n17 6 6844\n17 5 9571\n16 1 331\n7 6 9150\n1 4 6260\n17 2 751\n6 7 6061\n12 8 4604\n1 11 1007\n9 4 68\n19 1 3480\n24 8 6612\n28 8 7265\n27 3 7938\n5 3 217\n4 4 1412\n3 2 2089\n1 4 6005\n1 10 6285\n25 7 2976\n1 11 4012\n12 9 2381\n12 11 8994\n21 2 7500\n7 6 6016\n15 11 8482\n14 8 5362\n10 8 1683\n1 10 5076\n1 4 5340\n10 2 8094\n19 5 1411\n21 6 5694\n7 1 9725\n1 5 6586\n1 4 794\n3 12 6911\n9 5 7740\n14 4 9840\n1 6 6394\n18 9 6933\n26 3 3999\n13 2 656\n1 5 4195\n15 11 4095\n9 12 3831\n22 2 9732\n1 5 368\n26 7 5854\n1 4 1998\n4 11 237\n1 12 185\n27 12 3103\n2 3 481\n1 7 5539\n1 7 9463\n11 5 8046\n21 1 7213\n1 1 8008\n24 9 6949\n24 4 2116\n13 7 2771\n19 2 4397\n1 1 1601\n1 9 6856\n12 4 1438\n19 2 3738\n5 9 237\n1 2 3447\n30 8 7558\n4 5 5512\n21 9 3113\n1 9 3771\n17 1 1572\n4 4 516\n7 5 4229\n2 7 3545\n13 12 7979\n8 7 2245\n1 8 2185\n23 12 1681\n27 4 1678\n1 3 4861\n1 3 1741\n10 9 8189\n25 12 3939\n6 8 2966\n3 2 153\n10 1 4176\n1 7 4712\n1 2 895\n1 11 3277\n1 1 8813\n2 9 9006\n25 8 1242\n1 6 5318\n19 5 6415\n1 10 1227\n1 5 7344\n17 3 7932\n1 6 6631\n25 12 2077\n1 9 8794\n5 7 3141\n1 10 1255\n31 8 3900\n1 3 7321\n26 6 6669\n10 9 8054\n18 11 495\n25 2 295\n10 9 4158\n10 8 60\n1 12 5469\n1 11 844\n26 11 3215\n14 7 9267\n30 12 9734\n1 12 8027\n15 9 2204\n1 8 6626\n1 9 7865\n7 9 7386\n6 11 97\n1 8 1346\n1 9 8857\n1 1 4119\n1 10 5642\n1 3 9787\n29 9 2523\n18 5 3878\n27 1 803\n3 3 4491\n2 10 8609\n17 12 3480\n1 1 157\n1 4 547\n1 6 9642\n6 6 3298\n6 4 8105\n7 4 4561\n24 8 2860\n21 9 8528\n26 2 7503\n1 5 8807\n30 6 9775\n1 6 2953\n14 6 6583\n1 10 8821\n16 1 6018\n27 7 195\n1 11 308\n18 11 7181\n31 10 8207\n28 11 5529\n2 10 5391\n19 1 6206\n1 12 8786\n19 7 2798\n16 7 6875\n12 6 8251\n2 11 2013\n11 3 408\n1 12 6319\n1 12 3443\n9 10 110\n1 6 8174\n14 11 8752\n4 4 3092\n30 8 8932\n11 11 4592\n6 6 2767\n1 12 515\n26 12 376\n12 9 4769\n1 9 8971\n21 6 3667\n28 11 930\n10 11 8045\n7 3 9369\n2 2 9004\n20 7 1117\n1 5 3420\n17 4 3154\n3 3 7972\n1 9 371\n8 11 9704\n22 4 7668\n3 6 7441\n1 12 6755\n6 10 7134\n1 3 4008\n1 9 5238\n23 4 3707\n1 6 3481\n1 6 5186\n7 4 7858\n6 4 5877\n17 5 7479\n24 12 6459\n3 4 7913\n13 2 1380\n18 4 7441\n25 1 2512\n20 3 8257\n5 5 2904\n11 8 4236\n1 5 6132\n1 1 1658\n9 4 7593\n24 3 1232\n9 4 811\n11 8 9193\n26 9 1286\n18 6 6004\n1 4 6527\n13 10 253\n24 2 1946\n20 6 9378\n17 12 5767\n30 10 6045\n2 1 9173\n1 10 9251\n16 4 3846\n6 4 8121\n8 10 6688\n16 8 5636\n1 11 7566\n1 6 5646\n1 12 7881\n11 3 7626\n1 7 8177\n1 4 2730\n14 7 3636\n15 4 7542\n1 6 8419\n10 5 2880\n30 6 6306\n15 4 340\n29 12 185\n1 6 1761\n5 7 1424\n1 6 6371\n7 10 2043\n1 4 9323\n1 8 7185\n23 7 8364\n31 7 8539\n1 3 5145\n1 2 7747\n1 11 9442\n16 3 993\n21 8 2720\n6 8 5267\n11 5 9422\n12 6 7345\n1 6 1759\n1 4 8075\n1 10 6298\n22 7 7590\n17 9 6976\n27 5 9514\n28 7 7507\n1 9 3277\n25 6 4877\n4 1 8884\n24 11 3422\n18 11 8472\n1 1 5998\n1 3 7823\n1 12 6336\n8 10 7882\n18 2 6861\n26 4 5162\n28 2 9989\n27 8 6116\n10 8 7968\n7 2 8664\n28 11 6799\n30 11 6370\n1 10 8430\n1 5 3513\n1 4 398\n20 3 4016\n1 4 7581\n29 3 5706\n1 8 9427\n31 5 7097\n1 11 1823\n1 10 46\n22 9 7166\n19 1 4942\n8 11 3588\n19 8 9015\n25 8 5143\n22 2 7120\n1 7 5825\n19 8 4653\n8 12 695\n22 1 7731\n25 12 1817\n25 12 3057\n14 12 5219\n22 9 5701\n1 3 5040\n17 6 1908\n1 11 6864\n2 2 1410\n22 7 6804\n4 5 3977\n1 10 6245\n7 7 6575\n21 4 5815\n29 5 3798\n5 3 8692\n24 8 85\n6 11 8398\n31 7 6489\n9 4 522\n1 2 9833\n11 5 6522\n1 3 9631\n9 12 2695\n1 12 3050\n26 2 3676\n1 2 2169\n1 5 6056\n1 2 9368\n18 2 7071\n1 8 8708\n5 11 8832\n1 12 2636\n4 7 6030\n24 4 3011\n23 3 6806\n30 3 827\n1 5 2409\n16 9 81\n1 3 403\n24 3 1432\n8 1 525\n11 4 7299\n21 5 1603\n4 5 683\n5 4 4017\n1 11 6565\n9 8 4454\n17 5 7681\n13 5 3338\n1 8 2852\n29 9 9914\n12 12 148\n9 4 2252\n7 10 5446\n1 3 8756\n29 5 2898\n1 9 9241\n1 7 4502\n14 7 6307\n4 11 834\n1 2 6346\n5 7 7194\n1 10 4276\n1 6 9345\n6 4 9842\n26 6 7720\n1 2 7462\n17 1 7213\n1 9 103\n1 2 8896\n1 9 1245\n20 7 7013\n1 1 7739\n1 9 4104\n5 2 835\n1 6 3777\n1 4 352\n1 8 5725\n19 9 6078\n15 9 5342\n11 4 6458\n24 3 6087\n20 9 4801\n1 7 9423\n4 1 8536\n30 4 5009\n8 12 1233\n1 6 3769\n20 5 8905\n3 2 5677\n4 9 6199\n7 5 787\n1 3 849\n1 2 4010\n1 3 296\n2 1 9167\n1 5 8573\n1 8 318\n6 8 8911\n13 5 1489\n9 1 4102\n13 7 6583\n4 8 75\n1 3 5091\n13 6 1796\n1 8 5894\n1 8 2864\n1 9 4038\n9 2 5574\n13 12 3474\n7 2 3878\n1 4 8795\n9 9 2520\n3 5 870\n1 2 9644\n15 9 9125\n22 10 6022\n11 8 3182\n1 4 7478\n15 7 8312\n1 11 5652\n24 7 8609\n1 4 6084\n29 1 6927\n1 9 3994\n29 12 3076\n30 7 1262\n3 12 1563\n22 6 3616\n2 8 9457\n29 3 8662\n1 8 4598\n1 3 7942\n30 11 3315\n1 7 2203\n11 1 3141\n1 1 5247\n25 9 4444\n13 12 6311\n1 7 1470\n1 11 5037\n1 5 9252\n12 6 1496\n1 8 6161\n13 9 1375\n22 4 8042\n1 12 9594\n19 5 7944\n24 6 7888\n10 6 3923\n16 12 5146\n26 12 8402\n1 1 5010\n1 4 1821\n19 8 393\n1 4 3282\n2 12 1744\n9 2 1305\n31 5 571\n23 8 9967\n7 6 3442\n10 10 1434\n1 8 5351\n1 2 3040\n22 3 9336\n27 12 8387\n9 7 9335\n26 12 8258\n28 11 6275\n16 10 8840\n1 1 3883\n1 5 597\n21 12 2925\n26 3 2037\n29 1 1774\n16 4 952\n18 7 8096\n31 5 4463\n1 4 2685\n23 11 4302\n3 11 1561\n24 1 1250\n4 1 3652\n1 8 3746\n26 8 4827\n16 3 5108\n17 8 4625\n1 12 9355\n28 3 9879\n27 7 2925\n1 5 885\n20 4 5631\n5 1 5255\n1 2 5268\n1 2 2256\n29 10 5937\n7 12 1394\n21 5 5136\n28 3 1504\n12 9 6824\n1 1 7539\n1 9 9384\n1 4 2759\n1 8 9433\n1 6 3254\n20 3 9851\n27 1 1242\n7 5 9379\n1 9 4180\n1 10 5149\n1 2 587\n1 10 4333\n2 6 6651\n1 7 6514\n15 12 5990\n1 5 4934\n1 10 2305\n8 2 9366\n19 8 7706\n5 6 4856\n4 12 1588\n1 4 2115\n16 5 5438\n15 7 4767\n1 6 343\n23 5 8819\n12 11 740\n12 4 6871\n1 2 4557\n1 10 5236\n14 9 2292\n1 5 5511\n31 3 7077\n1 7 1139\n23 11 5815\n1 5 5951\n2 6 6310\n6 8 2317\n3 12 5913\n1 11 7735\n23 1 321\n26 12 8655\n27 6 5081\n27 9 7651\n1 3 9926\n29 5 9930\n1 11 1898\n4 4 5663\n30 1 3090\n1 12 6221\n3 11 9155\n28 3 4842\n1 7 2455\n1 2 1843\n1 10 1975\n23 1 702\n8 2 7740\n11 4 2893\n1 2 7730\n1 7 317\n11 6 2951\n19 2 9344\n27 11 9902\n1 12 117\n1 4 6748\n1 1 4312\n1 1 4134\n27 12 8812\n25 7 613\n1 6 9005\n20 8 4993\n1 2 7178\n27 10 6365\n30 5 4705\n22 2 4641\n5 12 133\n16 6 4400\n17 1 3861\n28 6 8819\n10 2 9573\n25 4 2013\n1 8 5793\n16 9 5910\n1 5 6953\n1 3 4247\n1 5 2883\n1 1 946\n1 2 9141\n1 4 2830\n25 10 2991\n1 2 7216\n26 9 5788\n7 11 1721\n1 10 1557\n18 12 433\n9 10 9870', '600 ngày ngẫu nhiên, một phần ba là ngày cuối tháng.']],
      sol: `with open("NGAYMAI.INP") as f:
    t = int(f.readline())
    ngay = [tuple(map(int, f.readline().split())) for _ in range(t)]
kq = []
for d, m, y in ngay:
    nhuan = y % 400 == 0 or (y % 4 == 0 and y % 100 != 0)
    so_ngay = [31, 29 if nhuan else 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]
    d += 1
    if d > so_ngay:
        d, m = 1, m + 1
        if m > 12:
            m, y = 1, y + 1
    kq.append(f"{d} {m} {y}")
with open("NGAYMAI.OUT", "w") as f:
    print("\\n".join(kq), file=f)`,
      hints: [
        'Lập danh sách số ngày của 12 tháng; tháng 2 có 29 ngày nếu là năm nhuận.',
        'Với mỗi ngày: tăng d; nếu d vượt số ngày của tháng thì d = 1 và tăng m; nếu m vượt 12 thì m = 1 và tăng y.',
      ],
    }),
  bai('dt-tl05-b', 'PHANTICH', 'Phân tích thừa số', 3, 'Phân tích ra thừa số nguyên tố bằng chia thử',
    'Cho số nguyên N ≥ 2.\n\nYêu cầu: Phân tích N ra thừa số nguyên tố. In các thừa số nguyên tố theo thứ tự tăng dần, nối với nhau bằng " * "; thừa số p xuất hiện k ≥ 2 lần thì viết p^k. Ví dụ 360 = 2^3 * 3^2 * 5.',
    'Chỉ cần thử chia tới căn bậc hai của N: chia hết thì chia mãi tới khi hết. Phần còn lại lớn hơn 1 sau cùng chắc chắn là số nguyên tố.',
    {
      format: [
        'Dữ liệu vào (PHANTICH.INP): một số nguyên N (2 ≤ N ≤ 10^12).',
        'Kết quả (PHANTICH.OUT): dạng phân tích của N.',
        'Chấm điểm: 50% số test có N ≤ 10^6.',
      ],
      io: [
        ['360', '2^3 * 3^2 * 5'],
        ['13', '13'],
        ['2', '2', 'Số nguyên tố nhỏ nhất.'],
        ['1024', '2^10', 'Lũy thừa của 2.'],
        ['600851475143', '71 * 839 * 1471 * 6857', 'Có thừa số lớn.'],
        ['999966000289', '999983^2', 'Bình phương của một số nguyên tố.'],
        ['999999999989', '999999999989', 'N là số nguyên tố lớn: chỉ chia thử tới căn bậc hai.'],
        ['1000000000000', '2^12 * 5^12', 'N = 10^12.'],
        ['4', '2^2', 'Bình phương nhỏ nhất.'],
        ['6', '2 * 3', 'Hai thừa số nguyên tố khác nhau.'],
        ['999999000001', '999999000001', 'N có thừa số lớn.'],
        ['999999999999', '3^3 * 7 * 11 * 13 * 37 * 101 * 9901', 'N = 10^12 - 1.'],
      ],
      sol: `with open("PHANTICH.INP") as f:
    n = int(f.read())
phan = []
p = 2
while p * p <= n:
    if n % p == 0:
        k = 0
        while n % p == 0:
            n //= p
            k += 1
        phan.append(f"{p}^{k}" if k > 1 else str(p))
    p += 1 if p == 2 else 2
if n > 1:
    phan.append(str(n))
with open("PHANTICH.OUT", "w") as f:
    print(" * ".join(phan), file=f)`,
      hints: [
        'Thử p = 2, 3, 4, ... trong khi p * p <= N. Nếu N chia hết cho p thì đếm số lần chia được và chia N cho p tới khi hết.',
        'Sau vòng lặp, nếu N còn lớn hơn 1 thì đó là thừa số nguyên tố cuối cùng. Thử p tới 10^6 là đủ nhanh với N ≤ 10^12.',
      ],
    }),
  bai('dt-tl05-c', 'XEPHANG', 'Bảng xếp hạng', 4, 'Sắp xếp theo nhiều khóa và xếp hạng đồng hạng',
    'Một kỳ thi có N thí sinh; mỗi thí sinh có tên, điểm và thời gian làm bài (phút). Thí sinh điểm cao hơn xếp trên; cùng điểm thì ai làm nhanh hơn xếp trên. Hai thí sinh cùng điểm và cùng thời gian thì đồng hạng và được liệt kê theo thứ tự từ điển của tên. Hạng của một thí sinh bằng 1 cộng số thí sinh xếp trên hẳn mình (ví dụ 1, 2, 2, 4).\n\nYêu cầu: In ra K thí sinh đứng đầu danh sách.',
    'Sắp xếp theo bộ khóa (-điểm, thời gian, tên) là có ngay thứ tự cần in. Hạng chỉ đổi khi cặp (điểm, thời gian) khác người liền trước.',
    {
      format: [
        'Dữ liệu vào (XEPHANG.INP): dòng một gồm N và K (1 ≤ K ≤ min(N, 50)); N dòng sau, mỗi dòng gồm tên, điểm, thời gian.',
        'Tên gồm từ 1 tới 20 chữ cái thường, không trùng nhau; 0 ≤ điểm ≤ 10^4; 0 ≤ thời gian ≤ 300; N ≤ 10^5.',
        'Kết quả (XEPHANG.OUT): K dòng, mỗi dòng gồm hạng, tên, điểm.',
      ],
      io: [
        ['5 5\nan 300 120\nbinh 400 150\ncuong 300 100\ndung 300 120\nem 100 10', '1 binh 400\n2 cuong 300\n3 an 300\n3 dung 300\n5 em 100'],
        ['3 2\nx 10 5\ny 10 5\nz 10 5', '1 x 10\n1 y 10'],
        ['1 1\nmot 0 0', '1 mot 0', 'Một thí sinh.'],
        ['4 4\nd 5 1\nc 5 2\nb 5 3\na 5 4', '1 d 5\n2 c 5\n3 b 5\n4 a 5', 'Cùng điểm thì xét thời gian, chưa xét tên.'],
        ['4 3\nbb 7 9\nab 7 9\nb 7 9\nba 8 100', '1 ba 8\n2 ab 7\n2 b 7', 'Đồng hạng, tên xếp theo từ điển.'],
        ['2 1\nab 10 5\naa 10 5', '1 aa 10', 'Đồng hạng: chỉ in người có tên đứng trước theo từ điển.'],
        ['4 4\na 1 9\nb 2 9\nc 3 9\nd 0 0', '1 c 3\n2 b 2\n3 a 1\n4 d 0', 'Điểm cao hơn xếp trên dù làm chậm hơn.'],
      ],
      large: [[(() => {
        const r = rng(641);
        const name = (i: number) => [...i.toString(26)].map((c) => 'abcdefghijklmnopqrstuvwxyz'[parseInt(c, 26)]).join('') + 'z';
        return `100000 50\n${lines(100000, (i) => `${name(i * 7919 % 100000)} ${r(10001)} ${r(3)}`)}`;
      })(), '1 bnbrz 10000\n1 bttqz 10000\n1 cctbz 10000\n1 dnmsz 10000\n1 ehotz 10000\n6 bdzyz 10000\n6 btvtz 10000\n6 dasrz 10000\n6 fdanz 10000\n6 quqz 10000\n11 bautz 10000\n11 dhasz 10000\n11 ercpz 10000\n14 jywz 9999\n15 ccotz 9999\n15 exxrz 9999\n17 dexkz 9999\n18 egohz 9998\n19 dgbsz 9998\n19 eranz 9998\n21 bkztz 9998\n21 btntz 9998\n21 cwnzz 9998\n21 femiz 9998\n21 xpxz 9998\n26 dsgcz 9997\n26 fbrhz 9997\n26 jjkz 9997\n29 esyrz 9997\n29 xahz 9997\n31 ckwmz 9997\n31 crcwz 9997\n31 dcmbz 9997\n34 fsdz 9996\n34 hklz 9996\n34 svz 9996\n37 csvaz 9996\n37 czrmz 9996\n37 dzwrz 9996\n40 bdqvz 9996\n40 eylrz 9996\n42 damjz 9995\n42 fnxz 9995\n42 gwqz 9995\n45 bqztz 9995\n45 buaoz 9995\n45 cbviz 9995\n45 ccukz 9995\n45 devqz 9995\n45 epynz 9995', 'N = 10^5, nhiều thí sinh đồng hạng.']],
      sol: `with open("XEPHANG.INP") as f:
    n, k = map(int, f.readline().split())
    ds = []
    for _ in range(n):
        ten, diem, tg = f.readline().split()
        ds.append((-int(diem), int(tg), ten))
ds.sort()
dong = []
hang = 0
for i in range(k):
    if i == 0 or ds[i][:2] != ds[i - 1][:2]:
        hang = i + 1
    dong.append(f"{hang} {ds[i][2]} {-ds[i][0]}")
with open("XEPHANG.OUT", "w") as f:
    print("\\n".join(dong), file=f)`,
      hints: [
        'Lưu mỗi thí sinh thành bộ (-điểm, thời gian, tên) rồi sắp xếp tăng dần: điểm cao lên trước, rồi thời gian ít, rồi tên.',
        'Duyệt K người đầu: nếu cặp (điểm, thời gian) khác người liền trước thì hạng = vị trí hiện tại + 1, ngược lại giữ hạng cũ.',
      ],
    }),
  bai('dt-tl05-d', 'BALO', 'Ba lô', 5, 'Quy hoạch động cái túi 0/1',
    'Bạn Nam chuẩn bị đi dã ngoại với một ba lô chịu được tổng khối lượng W. Có N món đồ; món thứ i nặng w_i và có giá trị v_i. Mỗi món mang tối đa một cái.\n\nYêu cầu: Tính tổng giá trị lớn nhất của các món mang theo.',
    'Chọn theo giá trị hay theo tỉ lệ giá trị trên khối lượng đều có thể sai. f[c] là giá trị lớn nhất với sức chứa c; xét từng món và cập nhật f từ sức chứa lớn xuống nhỏ để mỗi món chỉ dùng một lần.',
    {
      format: [
        'Dữ liệu vào (BALO.INP): dòng một gồm N và W; N dòng sau, mỗi dòng w_i và v_i.',
        'Kết quả (BALO.OUT): tổng giá trị lớn nhất.',
        'Giới hạn: N ≤ 100; W ≤ 10^4; 1 ≤ w_i ≤ 10^4; v_i ≤ 10^6. Chấm điểm: 30% số test có N ≤ 15.',
      ],
      io: [
        ['3 5\n2 3\n3 4\n4 5', '7'],
        ['2 1\n2 10\n3 20', '0'],
        ['1 10\n10 100', '100', 'Vừa khít sức chứa.'],
        ['3 50\n10 60\n20 100\n30 120', '220', 'Chọn theo tỉ lệ giá trị trên khối lượng không đúng.'],
        ['4 7\n3 10\n3 10\n4 13\n7 22', '23', 'Hai món nhỏ tốt hơn một món lớn.'],
        ['1 5\n6 100', '0', 'Món duy nhất quá nặng.'],
        ['3 4\n2 3\n2 3\n2 3', '6', 'Ba món giống nhau, chỉ mang được hai.'],
      ],
      large: [[(() => {
        const r = rng(643);
        return `100 10000\n${lines(100, () => `${1 + r(1000)} ${1 + r(1000000)}`)}`;
      })(), '23733303', 'N = 100, W = 10^4: thử mọi cách chọn là không thể.']],
      sol: `with open("BALO.INP") as f:
    data = list(map(int, f.read().split()))
n, cap = data[0], data[1]
f = [0] * (cap + 1)
for i in range(n):
    w, v = data[2 + 2 * i], data[3 + 2 * i]
    if w <= cap:
        f = f[:w] + [max(f[c], f[c - w] + v) for c in range(w, cap + 1)]
with open("BALO.OUT", "w") as out:
    print(f[cap], file=out)`,
      hints: [
        'f[c] là giá trị lớn nhất mang được với sức chứa c, ban đầu bằng 0. Với mỗi món (w, v): f[c] = max(f[c], f[c - w] + v) với c ≥ w.',
        'Phải dùng f của lần trước món này: duyệt c từ W giảm về w, hoặc tạo danh sách f mới từ f cũ.',
      ],
    }),

  // ===== Đề tự luyện số 6 =====
  bai('dt-tl06-a', 'GHEPSO', 'Ghép số', 4, 'Sắp xếp với hàm so sánh tự viết',
    'Cho N số tự nhiên. Ghép tất cả các số liền nhau theo một thứ tự nào đó để được một số mới.\n\nYêu cầu: Tìm số lớn nhất có thể ghép được.',
    'Số x đứng trước số y khi xâu x + y lớn hơn xâu y + x. Sắp xếp theo phép so sánh này bằng functools.cmp_to_key.',
    {
      format: [
        'Dữ liệu vào (GHEPSO.INP): dòng một là N (1 ≤ N ≤ 1000); dòng hai gồm N số tự nhiên, mỗi số không quá 10^9, viết không có chữ số 0 ở đầu.',
        'Kết quả (GHEPSO.OUT): số lớn nhất, không có chữ số 0 thừa ở đầu.',
      ],
      io: [
        ['3\n3 30 34', '34330'],
        ['4\n9 90 5 50', '990550'],
        ['3\n0 0 0', '0', 'Toàn số 0: kết quả là 0, không phải 000.'],
        ['2\n12 121', '12121', 'So sánh theo thứ tự từ điển thông thường là sai.'],
        ['5\n1 10 100 1000 0', '11010010000', 'Nhiều số có cùng chữ số đầu.'],
        ['2\n0 1', '10', 'Có số 0.'],
        ['2\n1000000000 1', '11000000000', 'Số lớn nhất theo đề.'],
        ['3\n8 89 898', '898988', 'Các số có cùng chữ số đầu.'],
      ],
      large: [[(() => {
        const r = rng(647);
        return `600\n${seq(600, () => (r(3) === 0 ? 9 * 10 ** r(6) + r(9) : r(1000000)))}`;
      })(), '999939499822699526099445299373699348998989898956998905398729698636985083980321979797765097125896969696968820967739662699658596579196553996460096314896207796062195989595959585559562949506949495719494949494949494804694679394516593939393939393928493699093589893440093349493239992929250969220019191919191821691815191516691509914611912721911446909787909090890890890890890790790790769990690690690690690661906218906078905905905905905904989904904904904904903903903903903903902902902358901901901901901901900900900900900900900900890089008900890089008900790079007900790069006900690059005900590059004900490039003900290029001900190019001900090009000890008900089000790007900079000790007900079000690006900059000590004900039000390002900029000190001900019000190001900019000090000900009000090000890000790000690000690000690000690000690000690000590000590000490000490000490000490000390000390000390000390000390000390000290000290000290000290000190000190000190000190000190000190000089474489465289305089288289227289067888843988747988412588227588183587923487678887660787523874363868796868425868271867788677778658288657928645758594858542568514385141484578381498311278239282308881954581724581362812653809243808353804365802387801829798553796461796374794487793413789162787210786180780273778914777339774682771710770824769461766432764653757375528675469774972674373374239173809734178731255730430729926728467727714726314724107723744718194714498713675709512708066706133706097060227040497009536998976991816984826981526976166923596905316878306854296850156823176714676711026662406610936607786600716594226585116584216583106571726568636559956530346494576490486487086478106476164695264540864493864427064408364258564076063406633701633631632276322176267516237206232696230366223086204586183946179516151286111356102076084326063506045146044556041836021996014355982825977635973885957505908325893385873585816125764195737975703435698595667285651145623555605525600815594905555055208755017654639454501354092454029753837553243853191252930952675252573152151845551299150992750910450829150453050366950312750249502058501702501022498354943994929414929284918444830664814084790394782394755954695754656844647484626544620474590594586584581924562104523434480884461438215437312435661434367433315430665430444430312426125424755422974219944181204147474113924084284074174071134050844016624016139601039009838887138217537760237534137450936965436908736762536531836497136227236178435845735840235508435384434813334503634401334212233650733274333174332889632836326624324167322458317083314341312696311329307376304774304162303518301463006552976972890142887042855182834902834152827492804792794212791712789522775222683762681452656722647192621142578692575792565402548202505152503902479442477032426902424012372872328672314522258742251032184352150282145632143062138262137712120792104620942420694204152023632016319792193479190962188199185326182871181973179335177643176695171963171717171099161616161575121551611518651515151493321436901430951430411414141414141414136801344413273013131313131256612481512443612412112121205331111111081161050721019910101010100219', 'N = 600.']],
      sol: `from functools import cmp_to_key

with open("GHEPSO.INP") as f:
    data = f.read().split()
n = int(data[0])
a = data[1:1 + n]
a.sort(key=cmp_to_key(lambda x, y: (x + y < y + x) - (x + y > y + x)))
kq = "".join(a).lstrip("0") or "0"
with open("GHEPSO.OUT", "w") as f:
    print(kq, file=f)`,
      hints: [
        'Giữ các số dạng xâu. x nên đứng trước y khi x + y > y + x.',
        'Dùng a.sort(key=cmp_to_key(ham)), với ham(x, y) trả về -1 khi x phải đứng trước. Nhớ trường hợp mọi số đều là 0.',
      ],
    }),
  bai('dt-tl06-b', 'CHENHLECH', 'Cặp chênh lệch', 3, 'Đếm bằng từ điển',
    'Cho dãy gồm N số nguyên a_1, a_2, ..., a_N và số nguyên K ≥ 0.\n\nYêu cầu: Đếm số cặp chỉ số (i, j) với i < j sao cho |a_i - a_j| = K.',
    'Đếm số lần xuất hiện của mỗi giá trị. Với K > 0, mỗi giá trị x ghép được với mọi số x + K; với K = 0, các số bằng nhau ghép với nhau.',
    {
      format: [
        'Dữ liệu vào (CHENHLECH.INP): dòng một gồm N và K; dòng hai gồm N số a_i.',
        'Kết quả (CHENHLECH.OUT): số cặp thỏa mãn.',
        'Giới hạn: N ≤ 10^5; 0 ≤ a_i, K ≤ 10^9. Chấm điểm: 50% số test có N ≤ 2000.',
      ],
      io: [
        ['5 2\n1 3 5 3 7', '5'],
        ['4 0\n2 2 2 3', '3'],
        ['1 5\n10', '0', 'Một số.'],
        ['3 1000000000\n0 1000000000 1000000000', '2', 'K lớn.'],
        ['6 1\n4 3 2 1 2 3', '8', 'Có số lặp lại.'],
        ['2 0\n5 5', '1', 'K = 0 và hai số bằng nhau.'],
        ['3 3\n0 3 6', '2', 'Các số cách đều.'],
      ],
      large: [
        [(() => {
          const r = rng(653);
          return `100000 7\n${seq(100000, () => r(5000))}`;
        })(), '1994737', 'N = 10^5.'],
        [(() => `100000 0\n${seq(100000, (i) => i % 3)}`)(), '1666616667', 'K = 0 với nhiều số bằng nhau: đáp án vượt 10^9.'],
      ],
      sol: `from collections import Counter

with open("CHENHLECH.INP") as f:
    data = list(map(int, f.read().split()))
n, k = data[0], data[1]
dem = Counter(data[2:2 + n])
if k == 0:
    kq = sum(c * (c - 1) // 2 for c in dem.values())
else:
    kq = sum(c * dem.get(x + k, 0) for x, c in dem.items())
with open("CHENHLECH.OUT", "w") as f:
    print(kq, file=f)`,
      hints: [
        'Dùng Counter để đếm mỗi giá trị xuất hiện bao nhiêu lần.',
        'K > 0: cộng dem[x] * dem[x + K] với mọi x. K = 0: mỗi giá trị xuất hiện c lần cho c * (c - 1) / 2 cặp.',
      ],
    }),
  bai('dt-tl06-c', 'NGOAC', 'Dấu ngoặc', 3, 'Ngăn xếp kiểm tra dãy ngoặc',
    'Một dãy ngoặc gồm các ký tự ( ) [ ] { } được gọi là đúng nếu mỗi ngoặc mở có một ngoặc đóng cùng loại đi sau nó, và các cặp ngoặc lồng nhau chứ không cắt nhau. Ví dụ "([]{})" đúng, còn "([)]" và "((" sai.\n\nYêu cầu: Với mỗi dãy ngoặc đã cho, cho biết nó đúng hay sai.',
    'Ngăn xếp giữ các ngoặc mở chưa được đóng. Ngoặc đóng phải khớp với ngoặc mở trên cùng; hết dãy thì ngăn xếp phải rỗng.',
    {
      format: [
        'Dữ liệu vào (NGOAC.INP): dòng một là T (T ≤ 10); T dòng sau, mỗi dòng một dãy ngoặc khác rỗng.',
        'Tổng độ dài các dãy không quá 2 x 10^5.',
        'Kết quả (NGOAC.OUT): T dòng, mỗi dòng YES nếu dãy tương ứng đúng, NO nếu sai.',
      ],
      io: [
        ['3\n([]{})\n([)]\n((', 'YES\nNO\nNO'],
        ['1\n{[()()]}', 'YES'],
        ['1\n)(', 'NO', 'Đóng trước khi mở.'],
        ['2\n]\n[', 'NO\nNO', 'Chỉ có một ngoặc.'],
        ['3\n()[]{}\n(]\n{{}}}', 'YES\nNO\nNO', 'Thừa ngoặc đóng ở cuối.'],
        ['1\n()', 'YES', 'Dãy ngắn nhất.'],
        ['2\n{}\n}{', 'YES\nNO', 'Cùng hai ngoặc nhưng đảo thứ tự.'],
      ],
      large: [[(() => {
        const r = rng(659);
        const ok = (len: number) => {
          // Sinh dãy đúng bằng ngăn xếp: mở ngẫu nhiên, đóng khi cần
          const st: string[] = [];
          let s = '';
          while (s.length + st.length < len) {
            if (st.length && r(2)) s += { '(': ')', '[': ']', '{': '}' }[st.pop()!]!;
            else {
              const c = '([{'[r(3)];
              st.push(c);
              s += c;
            }
          }
          while (st.length) s += { '(': ')', '[': ']', '{': '}' }[st.pop()!]!;
          return s;
        };
        const a = ok(49000);
        const b = ok(49000);
        const deep = '('.repeat(24000) + ')'.repeat(24000);
        const bad = b.slice(0, 30000) + (b[30000] === ')' ? ']' : ')') + b.slice(30001);
        return `4\n${a}\n${bad}\n${deep}\n${deep}(`;
      })(), 'YES\nNO\nYES\nNO', 'Dãy dài, lồng rất sâu.']],
      sol: `with open("NGOAC.INP") as f:
    t = int(f.readline())
    ds = [f.readline().strip() for _ in range(t)]
mo = {")": "(", "]": "[", "}": "{"}
kq = []
for s in ds:
    st = []
    dung = True
    for c in s:
        if c in "([{":
            st.append(c)
        elif not st or st.pop() != mo[c]:
            dung = False
            break
    kq.append("YES" if dung and not st else "NO")
with open("NGOAC.OUT", "w") as f:
    print("\\n".join(kq), file=f)`,
      hints: [
        'Gặp ngoặc mở thì đẩy vào ngăn xếp (list.append). Gặp ngoặc đóng thì ngăn xếp phải khác rỗng và phần tử lấy ra phải cùng loại.',
        'Hết dãy mà ngăn xếp còn ngoặc mở thì dãy sai. Dùng vòng lặp với ngăn xếp, đừng đệ quy, vì ngoặc có thể lồng sâu tới hàng chục nghìn tầng.',
      ],
    }),
  bai('dt-tl06-d', 'DUONGDI', 'Đường đi của robot', 4, 'Quy hoạch động đếm đường đi trên lưới',
    'Robot đứng ở ô trên cùng bên trái của bảng M x N và cần tới ô dưới cùng bên phải. Mỗi bước robot sang phải một ô hoặc xuống dưới một ô, không được vào ô có chướng ngại.\n\nYêu cầu: Đếm số đường đi khác nhau, chia lấy dư cho 1 000 000 007.',
    'Số đường tới một ô bằng số đường tới ô bên trái cộng số đường tới ô bên trên. Tính lần lượt từng dòng là xong trong O(M x N).',
    {
      format: [
        'Dữ liệu vào (DUONGDI.INP): dòng một gồm M và N; M dòng sau, mỗi dòng N ký tự, "." là ô trống, "#" là chướng ngại.',
        'Kết quả (DUONGDI.OUT): số đường đi chia dư cho 10^9 + 7.',
        'Giới hạn: M, N ≤ 500.',
      ],
      io: [
        ['3 3\n...\n.#.\n...', '2'],
        ['2 2\n.#\n#.', '0'],
        ['1 1\n.', '1', 'Một ô.'],
        ['1 1\n#', '0', 'Ô xuất phát có chướng ngại.'],
        ['3 4\n....\n....\n....', '10', 'Không có chướng ngại.'],
        ['4 5\n.....\n.#...\n...#.\n#....', '6', 'Vài chướng ngại.'],
        ['1 5\n.....', '1', 'Bảng một dòng.'],
        ['1 5\n..#..', '0', 'Chướng ngại chặn dòng duy nhất.'],
        ['2 2\n..\n.#', '0', 'Ô đích có chướng ngại.'],
      ],
      large: [
        [(() => {
          const r = rng(661);
          const g = Array.from({ length: 500 }, () => Array.from({ length: 500 }, () => (r(100) < 8 ? '#' : '.')));
          g[0][0] = g[499][499] = '.';
          return `500 500\n${g.map((row) => row.join('')).join('\n')}`;
        })(), '470318247', 'Bảng 500 x 500.'],
        [`500 500\n${lines(500, () => '.'.repeat(500))}`, '264223182', 'Không chướng ngại: số đường rất lớn, nhớ chia dư.'],
      ],
      sol: `MOD = 10 ** 9 + 7
with open("DUONGDI.INP") as f:
    m, n = map(int, f.readline().split())
    g = [f.readline().strip() for _ in range(m)]
f_dong = [0] * n
for i in range(m):
    hang = g[i]
    trai = 0
    for j in range(n):
        if hang[j] == "#":
            f_dong[j] = 0
        elif i == 0 and j == 0:
            f_dong[j] = 1
        else:
            f_dong[j] = (f_dong[j] + trai) % MOD
        trai = f_dong[j]
with open("DUONGDI.OUT", "w") as f:
    print(f_dong[n - 1], file=f)`,
      hints: [
        'f[i][j] = 0 nếu ô (i, j) có chướng ngại, ngược lại f[i][j] = f[i-1][j] + f[i][j-1]; f ở ô xuất phát bằng 1 nếu ô đó trống.',
        'Chỉ cần giữ một dòng: trước khi cập nhật, f[j] đang là giá trị của ô bên trên. Nhớ chia dư sau mỗi phép cộng.',
      ],
    }),

  // ===== Đề tự luyện số 7 =====
  bai('dt-tl07-a', 'CPHUONG', 'Số chính phương', 2, 'Căn bậc hai nguyên với math.isqrt',
    'Số chính phương là bình phương của một số nguyên, ví dụ 1, 4, 9, 16.\n\nYêu cầu: Đếm các số chính phương trong đoạn [A, B].',
    'Số chính phương k^2 ≤ n khi k ≤ isqrt(n). Đáp án là isqrt(B) - isqrt(A - 1). Căn bậc hai tính bằng số thực có thể lệch một đơn vị khi số lớn.',
    {
      format: [
        'Dữ liệu vào (CPHUONG.INP): một dòng gồm A và B (1 ≤ A ≤ B ≤ 10^18).',
        'Kết quả (CPHUONG.OUT): số các số chính phương trong đoạn.',
        'Chấm điểm: 50% số test có B ≤ 10^6.',
      ],
      io: [
        ['1 10', '3'],
        ['10 15', '0'],
        ['16 16', '1', 'A = B là số chính phương.'],
        ['2 3', '0', 'Đoạn ngắn.'],
        ['1 1000000000000000000', '1000000000', 'B = 10^18.'],
        ['1 999999999999999999', '999999999', 'Căn bậc hai tính bằng số thực bị làm tròn lên ở số này.'],
        ['999999999999999999 1000000000000000000', '1', 'Chỉ có 10^18.'],
        ['1 1', '1', 'A = B = 1.'],
        ['24 25', '1', 'B là số chính phương.'],
        ['25 26', '1', 'A là số chính phương.'],
      ],
      sol: `from math import isqrt

with open("CPHUONG.INP") as f:
    a, b = map(int, f.read().split())
with open("CPHUONG.OUT", "w") as f:
    print(isqrt(b) - isqrt(a - 1), file=f)`,
      hints: [
        'Số các số chính phương từ 1 tới n là phần nguyên căn bậc hai của n.',
        'Dùng math.isqrt thay cho n ** 0.5: số thực chỉ giữ khoảng 16 chữ số nên sai khi n gần 10^18.',
      ],
    }),
  bai('dt-tl07-b', 'MATTHU', 'Mật thư', 2, 'Xử lý ký tự với ord và chr',
    'Để mã hóa mật thư, mỗi chữ cái tiếng Anh được thay bằng chữ cái đứng sau nó K vị trí trong bảng chữ cái, quay vòng về đầu bảng khi qua chữ z (với K = 3: a thành d, x thành a). Chữ hoa vẫn là chữ hoa, chữ thường vẫn là chữ thường; các ký tự khác giữ nguyên.\n\nYêu cầu: Cho K và mật thư đã mã hóa, in ra nội dung ban đầu.',
    'Giải mã là dịch lùi K vị trí: chữ thường c thành chr((ord(c) - 97 - K) % 26 + 97). Lấy K % 26 trước vì dịch 26 vị trí là quay về chữ cũ.',
    {
      format: [
        'Dữ liệu vào (MATTHU.INP): dòng một là K (0 ≤ K ≤ 10^9); dòng hai là mật thư, dài không quá 1000 ký tự.',
        'Kết quả (MATTHU.OUT): nội dung ban đầu.',
      ],
      io: [
        ['3\nKhoor, Zruog!', 'Hello, World!'],
        ['1\nbcd', 'abc'],
        ['0\nKhong doi', 'Khong doi', 'K = 0.'],
        ['1\nAaZz', 'ZzYy', 'Chữ a lùi một vị trí thành chữ z.'],
        ['26\nPyHero 2026', 'PyHero 2026', 'Dịch 26 vị trí là quay về chữ cũ.'],
        ['1000000000\nJuz otma omo nmz, tqz smb xmu xgo 7t30!', 'Xin chao cac ban, hen gap lai luc 7h30!', 'K rất lớn: lấy K % 26.'],
        ['25\nabc', 'bcd', 'K = 25.'],
        ['27\nHello', 'Gdkkn', 'K lớn hơn 26.'],
      ],
      sol: `with open("MATTHU.INP") as f:
    k = int(f.readline()) % 26
    s = f.readline().rstrip("\\n")
kq = []
for c in s:
    if "a" <= c <= "z":
        kq.append(chr((ord(c) - 97 - k) % 26 + 97))
    elif "A" <= c <= "Z":
        kq.append(chr((ord(c) - 65 - k) % 26 + 65))
    else:
        kq.append(c)
with open("MATTHU.OUT", "w") as f:
    print("".join(kq), file=f)`,
      hints: [
        'ord("a") = 97, ord("A") = 65. Đổi chữ cái về số thứ tự 0..25, trừ K, lấy dư cho 26 rồi đổi lại bằng chr.',
        'Xử lý riêng chữ thường và chữ hoa; ký tự khác (dấu cách, chữ số, dấu câu) giữ nguyên.',
      ],
    }),
  bai('dt-tl07-c', 'LAILON', 'Lãi lớn nhất', 3, 'Đoạn con có tổng lớn nhất (Kadane)',
    'Cửa hàng ghi lại tiền lãi của N ngày liên tiếp; có ngày lãi âm (lỗ). Chủ cửa hàng muốn chọn một số ngày liên tiếp (ít nhất một ngày) có tổng lãi lớn nhất để làm báo cáo.\n\nYêu cầu: Tính tổng lãi lớn nhất đó.',
    'Đoạn tốt nhất kết thúc ở ngày i hoặc chỉ gồm ngày i, hoặc nối dài đoạn tốt nhất kết thúc ở ngày i - 1. Một lượt duyệt O(N) là đủ.',
    {
      format: [
        'Dữ liệu vào (LAILON.INP): dòng một là N; dòng hai gồm N số nguyên a_i (|a_i| ≤ 10^9).',
        'Kết quả (LAILON.OUT): tổng lãi lớn nhất.',
        'Giới hạn: N ≤ 10^5. Chấm điểm: 50% số test có N ≤ 2000.',
      ],
      io: [
        ['6\n-2 3 -1 4 -6 2', '6'],
        ['3\n-5 -2 -7', '-2'],
        ['1\n0', '0', 'Một ngày.'],
        ['5\n1 2 3 4 5', '15', 'Toàn ngày có lãi.'],
        ['4\n5 -10 4 3', '7', 'Bỏ ngày đầu.'],
        ['3\n3 -1 3', '5', 'Đoạn tốt nhất đi qua một ngày lỗ.'],
        ['3\n0 0 0', '0', 'Toàn số 0.'],
      ],
      large: [
        [(() => {
          const r = rng(673);
          return `100000\n${seq(100000, () => r(2000000001) - 1000000000)}`;
        })(), '22964992801', 'N = 10^5.'],
        [(() => {
          const r = rng(677);
          return `100000\n${seq(100000, () => -1 - r(1000000000))}`;
        })(), '-1694', 'Ngày nào cũng lỗ.'],
      ],
      sol: `with open("LAILON.INP") as f:
    data = list(map(int, f.read().split()))
n = data[0]
best = cur = data[1]
for x in data[2:1 + n]:
    cur = max(x, cur + x)
    best = max(best, cur)
with open("LAILON.OUT", "w") as f:
    print(best, file=f)`,
      hints: [
        'cur là tổng lớn nhất của đoạn kết thúc ở ngày đang xét: cur = max(a_i, cur + a_i).',
        'best là giá trị cur lớn nhất từng gặp. Khởi tạo bằng a_1, không phải 0, vì có thể ngày nào cũng lỗ.',
      ],
    }),
  bai('dt-tl07-d', 'PHUSONG', 'Phủ sóng', 4, 'Sắp xếp và gộp đoạn',
    'Dọc một quốc lộ có N trạm phát sóng; trạm thứ i phủ sóng đoạn đường từ cột cây số l_i tới cột cây số r_i. Các đoạn có thể chồng lên nhau.\n\nYêu cầu: Tính tổng độ dài phần quốc lộ có sóng.',
    'Sắp xếp các đoạn theo đầu trái rồi gộp: đoạn mới bắt đầu sau điểm cuối hiện tại thì mở vùng mới, ngược lại kéo dài điểm cuối.',
    {
      format: [
        'Dữ liệu vào (PHUSONG.INP): dòng một là N; N dòng sau, mỗi dòng l_i và r_i (0 ≤ l_i < r_i ≤ 10^9).',
        'Kết quả (PHUSONG.OUT): tổng độ dài có sóng.',
        'Giới hạn: N ≤ 10^5. Chấm điểm: 40% số test có r_i ≤ 10^4.',
      ],
      io: [
        ['3\n1 5\n3 8\n10 12', '9'],
        ['2\n0 10\n2 3', '10'],
        ['2\n1 3\n3 5', '4', 'Hai đoạn chạm nhau.'],
        ['1\n0 1000000000', '1000000000', 'Một đoạn rất dài: không đánh dấu từng cây số.'],
        ['3\n5 6\n1 2\n3 4', '3', 'Dữ liệu chưa được sắp xếp.'],
        ['3\n1 10\n2 3\n4 5', '9', 'Đoạn lớn chứa các đoạn nhỏ.'],
        ['2\n1 5\n1 5', '4', 'Hai đoạn trùng nhau.'],
      ],
      large: [[(() => {
        const r = rng(683);
        return `100000\n${lines(100000, () => {
          const l = r(1000000000);
          return `${l} ${Math.min(1000000000, l + 1 + r(8000))}`;
        })}`;
      })(), '328117262', 'N = 10^5.']],
      sol: `with open("PHUSONG.INP") as f:
    data = list(map(int, f.read().split()))
n = data[0]
doan = sorted((data[1 + 2 * i], data[2 + 2 * i]) for i in range(n))
tong = 0
dau, cuoi = doan[0]
for l, r in doan[1:]:
    if l > cuoi:
        tong += cuoi - dau
        dau, cuoi = l, r
    else:
        cuoi = max(cuoi, r)
tong += cuoi - dau
with open("PHUSONG.OUT", "w") as f:
    print(tong, file=f)`,
      hints: [
        'Sắp xếp các đoạn theo l tăng dần và giữ vùng đang gộp [dau, cuoi].',
        'Đoạn (l, r) có l > cuoi thì cộng cuoi - dau vào kết quả và mở vùng mới; ngược lại cuoi = max(cuoi, r). Đừng quên vùng cuối cùng.',
      ],
    }),
  bai('dt-tl07-e', 'DOITIEN', 'Đổi tiền', 5, 'Quy hoạch động đổi tiền ít tờ nhất',
    'Một quốc gia dùng N loại tiền với mệnh giá c_1, c_2, ..., c_N; mỗi loại có rất nhiều tờ.\n\nYêu cầu: Tính số tờ ít nhất để trả đúng S đồng. Nếu không trả đúng được thì ghi -1.',
    'Với mệnh giá tùy ý, lấy tờ lớn nhất trước có thể sai (S = 30 với tờ 1, 10, 25). f[s] = 1 + min f[s - c] trên mọi mệnh giá c ≤ s.',
    {
      format: [
        'Dữ liệu vào (DOITIEN.INP): dòng một gồm N và S; dòng hai gồm N mệnh giá c_i.',
        'Kết quả (DOITIEN.OUT): số tờ ít nhất, hoặc -1.',
        'Giới hạn: N ≤ 20; 0 ≤ S ≤ 10^4; 1 ≤ c_i ≤ 10^4.',
      ],
      io: [
        ['3 6\n1 3 4', '2'],
        ['2 7\n2 4', '-1'],
        ['1 0\n5', '0', 'S = 0 không cần tờ nào.'],
        ['3 30\n1 10 25', '3', 'Lấy tờ lớn nhất trước sẽ ra 6 tờ.'],
        ['2 9\n2 5', '3', 'Phải dùng tờ 2 nhiều lần.'],
        ['3 2\n7 5 1\n', '2', 'Có mệnh giá lớn hơn S.'],
        ['3 12\n6 3 12\n', '1', 'Một tờ đúng bằng S.'],
        ['1 1\n2', '-1', 'Không trả được.'],
      ],
      large: [
        [(() => {
          const r = rng(691);
          return `20 10000\n${seq(20, () => 100 + r(9900))}`;
        })(), '9', 'S = 10^4, mệnh giá lớn.'],
        ['20 9999\n' + seq(20, (i) => 2 * (i + 1) * 37), '-1', 'Mọi mệnh giá đều chẵn, S lẻ.'],
      ],
      sol: `with open("DOITIEN.INP") as f:
    data = list(map(int, f.read().split()))
n, s = data[0], data[1]
INF = 10 ** 9
f_ = [0] + [INF] * s
for c in data[2:2 + n]:
    for v in range(c, s + 1):
        if f_[v - c] + 1 < f_[v]:
            f_[v] = f_[v - c] + 1
with open("DOITIEN.OUT", "w") as f:
    print(f_[s] if f_[s] < INF else -1, file=f)`,
      hints: [
        'f[s] là số tờ ít nhất để trả s đồng, f[0] = 0, các giá trị khác ban đầu là vô cùng.',
        'Với mỗi mệnh giá c, duyệt v từ c tới S tăng dần: f[v] = min(f[v], f[v - c] + 1). Duyệt tăng dần cho phép dùng một loại nhiều lần.',
      ],
    }),
];
