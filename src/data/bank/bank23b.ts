import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, prog, quiz } from '../curriculum/build.ts';
import { lines, seq } from '../curriculum/bigData.ts';

// Dữ liệu lớn cho các bài đọc tệp và thuật toán tổng hợp
const bigInvoices = () => lines(20000, (i) => `SP${String(i).padStart(5, '0')},${(i % 5) + 1},${((i % 7) + 1) * 100}`);

const bigScores = () => seq(50000, (i) => (i * 13) % 101);

const bigPrimeQueries = () => lines(20000, (i) => `${(i % 200) + 1} ${100000 - (i % 10000)}`);
const bigPrimeExpected = () => {
  const max = 100000;
  const isPrime = new Uint8Array(max + 1).fill(1);
  isPrime[0] = isPrime[1] = 0;
  for (let i = 2; i * i <= max; i++) {
    if (isPrime[i]) for (let j = i * i; j <= max; j += i) isPrime[j] = 0;
  }
  const pref = new Int32Array(max + 1);
  for (let i = 1; i <= max; i++) pref[i] = pref[i - 1] + isPrime[i];
  return lines(20000, (i) => pref[100000 - (i % 10000)] - pref[i % 200]);
};

const bigSegments = () => lines(50000, (i) => `${i * 2} ${i * 2 + 5}`);

const bigDiffUpdates = () => lines(50000, (i) => `${(i % 50) + 1} ${50000 - (i % 50)} ${(i % 3) + 1}`);

const bigShopPriceVals = () => Array.from({ length: 50000 }, (_, i) => ((i * 37) % 1000) + 1);
const bigShopPrices = () => bigShopPriceVals().join(' ');
const bigShopBudgets = () => lines(50000, (i) => (i + 1) * 200);
const bigShopExpected = () => {
  const sorted = [...bigShopPriceVals()].sort((a, b) => a - b);
  const pref = new Float64Array(sorted.length + 1);
  for (let i = 0; i < sorted.length; i++) pref[i + 1] = pref[i] + sorted[i];
  return lines(50000, (i) => {
    const b = (i + 1) * 200;
    let lo = 0;
    let hi = sorted.length;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (pref[mid] <= b) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  });
};

const bigPosArr = () => seq(50000, (i) => (i % 10) + 1);

const bigMaze = () => [
  '200 200',
  ...Array.from({ length: 200 }, (_, i) => {
    if (i === 0) return 'S' + '.'.repeat(199);
    if (i === 199) return '.'.repeat(199) + 'E';
    if (i % 2 === 1) return i % 4 === 1 ? '#'.repeat(199) + '.' : '.' + '#'.repeat(199);
    return '.'.repeat(200);
  }),
].join('\n');

const bigPairArr = () => seq(50000, (i) => i % 100);

const bigPrinters = () => seq(50000, (i) => (i % 10) + 1);

const bigGifts = () => seq(50000, (i) => i % 80);

const bigEvents = () => lines(50000, (i) => `${i} ${i + 2} ${(i % 5) + 1}`);

const bigHospitalGrid = () => [
  '250 250',
  ...Array.from({ length: 250 }, (_, i) =>
    Array.from({ length: 250 }, (_, j) => {
      if (i === 0 && j === 0) return 'H';
      if (i === 249 && j === 249) return 'H';
      if (i === 125 && j < 249) return '#';
      return '.';
    }).join(''),
  ),
].join('\n');

const bigHullPoints = () => `[${Array.from({ length: 2000 }, (_, i) => `(${(i * 17) % 1000}, ${(i * 31) % 1000})`).join(', ')}]`;

const bigSubarrayLR = () => seq(50000, (i) => (i % 21) - 10);

const bigRangeVals = () => Array.from({ length: 30000 }, (_, i) => (i * 7) % 500);
const bigRangeArr = () => bigRangeVals().join(' ');
const bigRangeQueries = () => lines(30000, (i) => `${(i % 100) + 1} ${30000 - (i % 100)} ${i % 500}`);
const bigRangeExpected = () => {
  const n = bigRangeVals().length;
  const items = bigRangeVals().map((v, i) => [v, i + 1] as const).sort((a, b) => a[0] - b[0]);
  const queries = Array.from({ length: 30000 }, (_, qi) => [qi % 500, (qi % 100) + 1, 30000 - (qi % 100), qi] as const).sort(
    (a, b) => a[0] - b[0],
  );
  const bit = new Int32Array(n + 1);
  const add = (i: number) => {
    for (; i <= n; i += i & -i) bit[i]++;
  };
  const sum = (i: number) => {
    let s = 0;
    for (; i > 0; i -= i & -i) s += bit[i];
    return s;
  };
  const outArr = new Array<string>(30000);
  let p = 0;
  for (const [k, l, r, qi] of queries) {
    while (p < n && items[p][0] <= k) add(items[p++][1]);
    outArr[qi] = String(sum(r) - sum(l - 1));
  }
  return outArr.join('\n');
};

const bigDagTimes = () => seq(30000, () => 1000000000);
const bigDagEdges = () => [
  lines(29999, (i) => `${i + 1} ${i + 2}`),
  lines(29998, (i) => `${i + 1} ${i + 3}`),
  lines(3, (i) => `${i + 1} ${i + 4}`),
].join('\n');

const bigMatrix = () => lines(120, (i) => seq(120, (j) => ((i * 7 + j * 11) % 21) - 10));

const bigMitmArr = () => seq(30, (i) => (i % 7) - 3);

export const bank23b: Exercise[] = [
  ...level<Exercise>(1, [
    out(
      'b23-31',
      'Đọc dòng CSV từ tệp',
      'Ghi hai dòng phân tách bởi dấu phẩy vào tệp diem.csv rồi đọc dòng thứ hai. Kết quả là gì?',
      'with open("diem.csv", "w") as f:\n    f.write("An,8.5\\nBinh,9.0\\n")\nwith open("diem.csv") as f:\n    dong = f.readlines()[1].strip()\nten, diem = dong.split(",")\nprint(ten, float(diem))',
      ['Binh 9.0', 'An 8.5', 'Binh,9.0', 'Lỗi ValueError'],
      'readlines()[1] lấy dòng thứ hai "Binh,9.0\\n". strip() bỏ ký tự xuống dòng, split(",") tách thành "Binh" và "9.0", float("9.0") thành 9.0.',
    ),
    prog(
      'b23-32',
      'Thống kê cực trị từ tệp',
      'NHIETDO: Nhiệt độ cao nhất và thấp nhất',
      'Tệp NHIETDO.INP gồm dòng đầu là số nguyên n (1 <= n <= 10000). Các dòng tiếp theo chứa n số nguyên là nhiệt độ đo được (có thể âm và xuống dòng bất kì đâu). Ghi ra tệp NHIETDO.OUT hai số nguyên trên một dòng: nhiệt độ cao nhất và nhiệt độ thấp nhất, cách nhau một dấu cách.',
      'Đọc toàn bộ các số bằng f.read().split(), ép kiểu sang int rồi lấy max(a) và min(a).',
      {
        file: 'NHIETDO',
        io: [
          ['5\n28 31 24 29 26', '31 24'],
          ['4\n-10 -3 -7 -15', '-3 -15'],
          ['1\n0', '0 0', 'Chỉ có một giá trị nhiệt độ bằng 0.'],
          ['6\n5  12\n\n-4   8\n3 -1', '12 -4', 'Dữ liệu trải trên nhiều dòng, có dòng trống và nhiều dấu cách thừa.'],
          ['1\n-5', '-5 -5', 'Chỉ có một nhiệt độ và là số âm.'],
          ['3\n5 5 5', '5 5', 'Mọi nhiệt độ bằng nhau.'],
          ['4\n1\n2\n3\n4', '4 1', 'Mỗi dòng một số, nhiệt độ tăng dần.'],
          ['3\n9 10 100', '100 9', 'Phải so theo giá trị số.'],
          ['3\n0 -1 -2', '0 -2', 'Nhiệt độ giảm dần.'],
        ],
      large: [[() => `10000\n${seq(10000, (i) => ((i * 7919) % 20011) - 10005)}`, '9996 -10005', 'Đủ 10000 số đo.']],
        start: 'with open("NHIETDO.INP") as f:\n    d = list(map(int, f.read().split()))\n\n# Tìm nhiệt độ cao nhất và thấp nhất rồi ghi vào NHIETDO.OUT\n',
        sol: 'with open("NHIETDO.INP") as f:\n    d = list(map(int, f.read().split()))\nn = d[0]\na = d[1:1 + n]\nwith open("NHIETDO.OUT", "w") as f:\n    print(max(a), min(a), file=f)',
        hints: [
          'Lấy n = d[0] và danh sách nhiệt độ a = d[1:1 + n].',
          'Mở NHIETDO.OUT ở chế độ "w" rồi dùng print(max(a), min(a), file=f).',
        ],
      },
    ),
  ]),
  ...level<Exercise>(2, [
    out(
      'b23-33',
      'Đưa con trỏ đọc về đầu tệp',
      'Đọc 2 ký tự từ tệp, gọi seek(0) rồi đọc cả dòng đầu. Kết quả in ra là gì?',
      'with open("chu.txt", "w") as f:\n    f.write("AB\\nCD")\nwith open("chu.txt") as f:\n    dau = f.read(2)\n    f.seek(0)\n    dong = f.readline().strip()\nprint(dau, dong)',
      ['AB AB', 'AB CD', 'CD AB', 'AB\\n AB'],
      'f.read(2) đọc "AB" và đẩy con trỏ tới ký tự xuống dòng. Lệnh f.seek(0) đưa con trỏ về lại đầu tệp nên f.readline() đọc lại được "AB\\n".',
    ),
    fill(
      'b23-34',
      'Bỏ qua dòng tiêu đề CSV',
      'Điền hai chỗ trống để bỏ qua dòng tiêu đề "ten,diem" rồi tách dấu phẩy cộng tổng điểm (in ra 17):',
      'with open("hs.csv") as f:\n    f.{{0}}()\n    tong = 0\n    for dong in f:\n        tong += int(dong.strip().split({{1}})[1])\nprint(tong)',
      ['readline', '","', 'readlines', '" "'],
      'f.readline() đọc và bỏ đúng dòng tiêu đề đầu tiên; các dòng dữ liệu còn lại được tách bằng "," để lấy cột điểm.',
      { before: 'with open("hs.csv", "w") as f:\n    f.write("ten,diem\\nLan,9\\nMinh,8\\n")' },
    ),
    prog(
      'b23-35',
      'Xử lí tệp CSV',
      'HOADON: Tổng tiền hóa đơn',
      'Tệp HOADON.INP: dòng đầu là số nguyên n (1 <= n <= 20000). n dòng tiếp theo, mỗi dòng có định dạng ten,so_luong,don_gia (các tên mặt hàng đôi một khác nhau, không chứa dấu phẩy hay dấu cách; so_luong >= 1; don_gia >= 0). Ghi ra tệp HOADON.OUT hai dòng: dòng đầu là tổng tiền toàn bộ hóa đơn, dòng hai là tên mặt hàng có thành tiền (so_luong * don_gia) lớn nhất (nếu bằng nhau chọn tên nhỏ hơn theo thứ tự từ điển).',
      'Đọc từng dòng, bỏ dòng trống, tách bằng split(",") để lấy tên, số lượng và đơn giá, đồng thời cập nhật tổng tiền và mặt hàng có thành tiền lớn nhất.',
      {
        file: 'HOADON',
        io: [
          ['3\nBut,5,4000\nVo,3,10000\nThuoc,2,7000', '64000\nVo'],
          ['2\nBanh,2,5000\nKeo,5,2000', '20000\nBanh', 'Thành tiền bằng nhau thì chọn tên nhỏ hơn theo thứ tự từ điển.'],
          ['1\nSach,1,0', '0\nSach', 'Chỉ có một mặt hàng có đơn giá bằng 0.'],
          ['3\nA,10,1\n\nB,1,15\nC,2,7', '39\nB', 'Có thể xuất hiện dòng trống ở giữa tệp.'],
          ['1\nBut,2,5', '10\nBut', 'Chỉ có một mặt hàng.'],
          ['2\nVo,1,6\nBut,2,3', '12\nBut', 'Hai mặt hàng có thành tiền bằng nhau.'],
          ['3\nA,2,9\nB,1,10\nC,1,100', '128\nC', 'Phải so theo giá trị số.'],
          ['2\nB,3,0\nA,2,0', '0\nA', 'Mọi mặt hàng đều miễn phí.'],
          ['3\nMay,2,60\nBut,1,100\nVo,100,1', '320\nMay', 'Đơn giá cao nhất không phải là thành tiền lớn nhất.'],
        ],
        large: [[() => `20000\n${bigInvoices()}`, '23998600\nSP00034', '20000 dòng CSV: duyệt một lượt khi đọc tệp.']],
        sol: 'with open("HOADON.INP") as f:\n    dong_ds = [d.strip() for d in f if d.strip()]\nn = int(dong_ds[0])\ntong = 0\nmax_tien = -1\nmax_ten = ""\nfor dong in dong_ds[1:1 + n]:\n    ten, sl, gia = dong.split(",")\n    tien = int(sl) * int(gia)\n    tong += tien\n    if tien > max_tien or (tien == max_tien and ten < max_ten):\n        max_tien = tien\n        max_ten = ten\nwith open("HOADON.OUT", "w") as f:\n    print(tong, file=f)\n    print(max_ten, file=f)',
        hints: [
          'Dùng if d.strip() để lọc bỏ dòng trống trước khi tách dữ liệu.',
          'Khởi tạo max_tien = -1 để xử lí đúng trường hợp tất cả đơn giá đều bằng 0.',
        ],
        mustUse: ['for', 'if'],
      },
    ),
    prog(
      'b23-36',
      'Thống kê dữ liệu từ tệp',
      'THONGKE: Báo cáo điểm thi',
      'Tệp THONGKE.INP: dòng đầu gồm hai số nguyên n và nguong (1 <= n <= 50000, 0 <= nguong <= 100). Các dòng sau chứa n số nguyên là điểm thi (0 <= diem <= 100, có thể xuống dòng bất kì). Ghi ra tệp THONGKE.OUT ba dòng: dòng một là số lượng điểm >= nguong, dòng hai là điểm trung bình làm tròn đúng 2 chữ số thập phân (dạng .2f), dòng ba là số mức điểm khác nhau.',
      'Đọc toàn bộ token bằng f.read().split(), ép kiểu sang int rồi tính đồng thời số lượng đạt ngưỡng, tổng điểm và tập hợp set() các mức điểm.',
      {
        file: 'THONGKE',
        io: [
          ['5 50\n40 50 80 50 90', '4\n62.00\n4'],
          ['3 90\n10 20 30', '0\n20.00\n3', 'Không có điểm nào đạt ngưỡng.'],
          ['4 0\n7 7 7\n7', '4\n7.00\n1', 'Tất cả điểm giống nhau và nằm trên nhiều dòng.'],
          ['3 1\n0 1 1', '2\n0.67\n2', 'Kiểm tra làm tròn hai chữ số thập phân.'],
          ['1 100\n100', '1\n100.00\n1', 'Chỉ có một điểm và đúng bằng ngưỡng.'],
          ['3 50\n50 49 51', '2\n50.00\n3', 'Có điểm bằng ngưỡng, kém 1 và hơn 1.'],
          ['3 0\n0 0 1', '3\n0.33\n2', 'Trung bình là số lẻ phải làm tròn.'],
          ['3 5\n1 2\n2', '0\n1.67\n2', 'Không có điểm nào đạt ngưỡng.'],
          ['3 9\n9 10 100', '3\n39.67\n3', 'Phải so theo giá trị số.'],
        ],
        large: [[() => `50000 60\n${bigScores()}`, '20295\n50.00\n101', '50000 điểm thi: đọc một lần và duyệt một vòng lặp.']],
        sol: 'with open("THONGKE.INP") as f:\n    d = list(map(int, f.read().split()))\nn, nguong = d[0], d[1]\na = d[2:2 + n]\ndat = 0\nfor x in a:\n    if x >= nguong:\n        dat += 1\ntb = sum(a) / n\nwith open("THONGKE.OUT", "w") as f:\n    print(dat, file=f)\n    print(f"{tb:.2f}", file=f)\n    print(len(set(a)), file=f)',
        hints: [
          'Dùng định dạng f"{tb:.2f}" để in đúng 2 chữ số sau dấu chấm.',
          'len(set(a)) cho biết số mức điểm khác nhau.',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b23-37',
      'Cập nhật bản ghi mới nhất bằng từ điển',
      'Lưu trạng thái mới nhất theo mã',
      'Dòng đầu chứa số nguyên n (1 <= n <= 50000). n dòng tiếp theo, mỗi dòng gồm mã thiết bị (xâu không khoảng trắng) và một số nguyên là trạng thái đo được. Nếu cùng mã xuất hiện nhiều lần thì chỉ giữ lại trạng thái CUỐI CÙNG. In ra dòng đầu là số mã khác nhau, các dòng sau in từng cặp mã và trạng thái cuối cùng cách nhau một dấu cách, theo thứ tự mã tăng dần từ điển.',
      'Dùng từ điển trang_thai[ma] = gia_tri để tự động ghi đè bằng lần xuất hiện mới nhất, sau đó duyệt sorted(trang_thai).',
      {
        io: [
          ['4\nTB2 10\nTB1 5\nTB2 20\nTB3 -3', '3\nTB1 5\nTB2 20\nTB3 -3'],
          ['1\nA 42', '1\nA 42'],
          ['3\nX 1\nX 2\nX 3', '1\nX 3', 'Cùng một mã được cập nhật nhiều lần.'],
          ['3\nC -1\nB 0\nA -9', '3\nA -9\nB 0\nC -1', 'Có giá trị âm và số 0, sắp xếp theo thứ tự mã.'],
          ['2\nA 1\nA 1', '1\nA 1', 'Trạng thái ghi lại giống hệt.'],
          ['3\nB 1\nA 2\nB 0', '2\nA 2\nB 0', 'Trạng thái cuối cùng bằng 0.'],
          ['3\nTB9 2\nTB10 1\nTB1 3', '3\nTB1 3\nTB10 1\nTB9 2', 'Mã xếp theo từ điển chứ không theo số.'],
          ['2\na 1\nB 2', '2\nB 2\na 1', 'Có mã viết thường và mã viết hoa.'],
          ['4\nA 9\nB 1\nA 3\nB 2', '2\nA 3\nB 2', 'Trạng thái cuối cùng của hai mã đều đã đổi.'],
        ],
      large: [[() => `50000\n${lines(50000, (i) => `TB${i % 3} ${(i * 7) % 101 - 50}`)}`, '3\nTB0 -29\nTB1 -22\nTB2 -36', 'Có 50000 dòng: tra lại từ đầu cho từng mã sẽ quá chậm.']],
        sol: 'import sys\n\nd = sys.stdin.read().split()\nn = int(d[0])\ntrang_thai = {}\nfor i in range(n):\n    ma = d[1 + 2 * i]\n    val = int(d[2 + 2 * i])\n    trang_thai[ma] = val\nkq = [str(len(trang_thai))]\nfor ma in sorted(trang_thai):\n    kq.append(f"{ma} {trang_thai[ma]}")\nprint("\\n".join(kq))',
        hints: [
          'Gán trang_thai[ma] = val luôn giữ giá trị của lần cập nhật sau cùng.',
          'Gom các dòng kết quả vào danh sách rồi in một lần bằng "\\n".join(kq).',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b23-38',
      'Làm sạch và đếm tần suất văn bản',
      'Phân tích tần suất từ trong danh sách dòng',
      'Viết hàm phan_tich_van_ban(dong_list) nhận danh sách các xâu. Xem các dấu câu ".", ",", "!", "?", ";", ":" như khoảng trắng, không phân biệt hoa thường. Trả về bộ (so_tu, tu_nhieu_nhat), trong đó so_tu là tổng số từ và tu_nhieu_nhat là từ xuất hiện nhiều nhất (bằng nhau thì chọn từ nhỏ hơn theo thứ tự từ điển; nếu không có từ nào thì trả về (0, "")).',
      'Thay các dấu câu bằng dấu cách, hạ chữ thường rồi tách từ bằng split(). Dùng từ điển đếm số lần xuất hiện của từng từ.',
      {
        fn: [
          ['phan_tich_van_ban(["Xin chao, xin!", "Chao cac ban."])', "(6, 'chao')"],
          ['phan_tich_van_ban(["   ", ".,!?"])', "(0, '')"],
          ['phan_tich_van_ban(["b a! c? a, b."])', "(5, 'a')", 'Hòa số lần xuất hiện thì chọn từ đứng trước theo thứ tự từ điển.'],
          ['phan_tich_van_ban(["Python;python:PYTHON"])', "(3, 'python')", 'Không phân biệt chữ hoa và chữ thường.'],
          ['phan_tich_van_ban([])', "(0, '')", 'Không có dòng nào.'],
          ["phan_tich_van_ban(['a'])", "(1, 'a')", 'Chỉ có một từ.'],
          ["phan_tich_van_ban(['A a, a.'])", "(3, 'a')", 'Một từ viết hoa và viết thường.'],
          ["phan_tich_van_ban(['b a'])", "(2, 'a')", 'Hai từ xuất hiện bằng nhau.'],
          ["phan_tich_van_ban(['a,b'])", "(2, 'a')", 'Dấu phẩy nằm sát hai từ.'],
          ["phan_tich_van_ban(['xin chao', 'xin'])", "(3, 'xin')", 'Cộng dồn qua các dòng.'],
          ["phan_tich_van_ban(['...', 'a'])", "(1, 'a')", 'Có dòng chỉ gồm dấu câu.'],
          ["phan_tich_van_ban(['a:b;c?d!b'])", "(5, 'b')", 'Có đủ các loại dấu câu khác nhau.'],
        ],
        sol: 'def phan_tich_van_ban(dong_list):\n    dem = {}\n    tong = 0\n    dau_cau = ".,!?;:"\n    for dong in dong_list:\n        s = dong.lower()\n        for ch in dau_cau:\n            s = s.replace(ch, " ")\n        for tu in s.split():\n            dem[tu] = dem.get(tu, 0) + 1\n            tong += 1\n    if tong == 0:\n        return (0, "")\n    tot = min(dem, key=lambda t: (-dem[t], t))\n    return (tong, tot)',
        hints: [
          'Dùng replace(ch, " ") cho từng dấu câu rồi mới split() để tránh dính hai từ.',
          'Khóa (-dem[t], t) giúp min() chọn từ có tần suất cao nhất và nhỏ nhất về từ điển khi hòa.',
        ],
        mustUse: ['for', 'return'],
      },
    ),
    prog(
      'b23-39',
      'Sàng nguyên tố kết hợp cộng dồn',
      'NGUYENTO: Đếm số nguyên tố trong đoạn',
      'Tệp NGUYENTO.INP: dòng đầu là số truy vấn q (1 <= q <= 20000). q dòng tiếp theo, mỗi dòng chứa hai số nguyên l và r (1 <= l <= r <= 100000). Ghi ra tệp NGUYENTO.OUT q dòng, mỗi dòng là số lượng số nguyên tố thuộc đoạn [l, r].',
      'Dùng sàng Eratosthenes đánh dấu số nguyên tố đến max(r), lập mảng cộng dồn p để trả lời mỗi truy vấn trong một phép trừ.',
      {
        file: 'NGUYENTO',
        io: [
          ['3\n1 10\n10 20\n2 2', '4\n4\n1'],
          ['2\n1 1\n24 28', '0\n0'],
          ['2\n1 100\n90 100', '25\n1', 'Kiểm tra các mốc biên đến 100.'],
          ['1\n1 1', '0', 'Số 1 không phải là số nguyên tố.'],
          ['1\n2 3', '2', 'Hai đầu đoạn đều là số nguyên tố.'],
          ['1\n4 4', '0', 'Đoạn chỉ có một hợp số.'],
          ['1\n9 25', '5', 'Hai đầu đoạn là bình phương của số nguyên tố.'],
          ['2\n99991 100000\n99992 100000', '1\n0', 'Đoạn sát giới hạn lớn nhất.'],
          ['1\n1 100000', '9592', 'Đoạn dài nhất.'],
        ],
        large: [[() => `20000\n${bigPrimeQueries()}`, bigPrimeExpected, '20000 truy vấn tới 100000: phải dùng sàng nguyên tố và mảng cộng dồn.']],
        sol: 'with open("NGUYENTO.INP") as f:\n    d = list(map(int, f.read().split()))\nq = d[0]\ntv = [(d[1 + 2 * i], d[2 + 2 * i]) for i in range(q)]\nmx = max(r for _, r in tv)\nsang = [1] * (mx + 1)\nsang[0] = 0\nif mx >= 1:\n    sang[1] = 0\nfor i in range(2, int(mx ** 0.5) + 1):\n    if sang[i]:\n        sang[i * i:mx + 1:i] = [0] * ((mx - i * i) // i + 1)\np = [0] * (mx + 1)\nfor i in range(1, mx + 1):\n    p[i] = p[i - 1] + sang[i]\nwith open("NGUYENTO.OUT", "w") as f:\n    f.write("\\n".join(str(p[r] - p[l - 1]) for l, r in tv))',
        hints: [
          'Chỉ cần sàng đến mx = max(r) của các truy vấn.',
          'Ghi toàn bộ kết quả bằng "\\n".join(...) để ghi tệp nhanh hơn gọi print nhiều lần.',
        ],
        mustUse: ['for'],
      },
    ),
  ]),
  ...level<Exercise>(3, [
    bug(
      'b23-40',
      'Nhiều số trên cùng một dòng tệp',
      'Tệp ds.txt có dòng "10 20" và dòng "30". Cần cộng tổng là 60 nhưng chương trình bị lỗi. Sửa dòng 6:',
      'with open("ds.txt", "w") as f:\n    f.write("10 20\\n30\\n")\ntong = 0\nwith open("ds.txt") as f:\n    for dong in f:\n        tong += int(dong.strip())\nprint(tong)',
      6,
      ["ValueError: invalid literal for int() with base 10: '10 20'", 'Một dòng có nhiều số cách nhau bởi dấu cách nên không thể truyền cả dòng vào int().'],
      [
        '        tong += sum(int(x) for x in dong.split())',
        '        tong += int(dong.split())',
        '        tong += len(dong.split())',
        '        tong += int(dong.strip().split()[0])',
      ],
      '60',
      'Tách từng dòng thành danh sách các xâu số bằng dong.split(), đổi từng xâu sang int rồi mới tính tổng.',
    ),
    order(
      'b23-41',
      'Ghi tệp rồi đọc lại nội dung',
      'Sắp xếp và thụt lề để ghi các số 2, 5, 8 cách nhau dấu cách vào kq.txt rồi mở lại in nội dung đã bỏ khoảng trắng thừa:',
      'with open("kq.txt", "w") as f:\n    for x in [2, 5, 8]:\n        f.write(str(x) + " ")\nwith open("kq.txt") as f:\n    print(f.read().strip())',
      '2 5 8',
      'Khối ghi tệp phải kết thúc trước khi mở lại kq.txt ở chế độ đọc để nội dung đã được ghi xuống đầy đủ.',
    ),
    prog(
      'b23-42',
      'Sắp xếp đoạn tính độ dài hợp',
      'DOANGIAY: Tổng độ dài đoạn được sơn',
      'Tệp DOANGIAY.INP: dòng đầu là số nguyên n (1 <= n <= 50000). n dòng tiếp theo, mỗi dòng chứa hai số nguyên l và r (-10 ** 9 <= l < r <= 10 ** 9) mô tả một đoạn [l, r] được sơn trên trục số. Ghi ra tệp DOANGIAY.OUT tổng độ dài phần trục số được sơn ít nhất một lần.',
      'Sắp xếp các đoạn theo đầu trái l tăng dần. Duy trì đầu phải lớn nhất đã phủ cur_r; mỗi đoạn mới chỉ cộng thêm phần chưa bị phủ.',
      {
        file: 'DOANGIAY',
        io: [
          ['3\n1 5\n3 8\n10 12', '9'],
          ['2\n1 10\n2 4', '9', 'Một đoạn nằm gọn trong đoạn trước.'],
          ['3\n-5 -2\n-2 3\n4 7', '11', 'Có tọa độ âm và các đoạn nối tiếp nhau.'],
          ['1\n0 1000000000', '1000000000', 'Một đoạn duy nhất có độ dài rất lớn.'],
          ['1\n3 7', '4', 'Chỉ có một đoạn.'],
          ['2\n1 3\n5 6', '3', 'Hai đoạn rời nhau.'],
          ['3\n1 10\n2 3\n4 5', '9', 'Đoạn dài chứa các đoạn ngắn.'],
          ['2\n1 5\n1 5', '4', 'Hai đoạn trùng khít.'],
          ['1\n-1000000000 1000000000', '2000000000', 'Đoạn dài nhất có thể.'],
          ['3\n5 9\n1 3\n2 6', '8', 'Các đoạn chưa sắp xếp.'],
          ['3\n100 200\n9 12\n10 11', '103', 'Phải sắp xếp theo giá trị số.'],
        ],
        large: [[() => `50000\n${bigSegments()}`, '100003', '50000 đoạn chồng nhau: sắp xếp một lần rồi quét tuyến tính.']],
        sol: 'with open("DOANGIAY.INP") as f:\n    d = list(map(int, f.read().split()))\nn = d[0]\ndoans = sorted((d[1 + 2 * i], d[2 + 2 * i]) for i in range(n))\ncur_l, cur_r = doans[0]\ntong = 0\nfor l, r in doans[1:]:\n    if l > cur_r:\n        tong += cur_r - cur_l\n        cur_l, cur_r = l, r\n    elif r > cur_r:\n        cur_r = r\ntong += cur_r - cur_l\nwith open("DOANGIAY.OUT", "w") as f:\n    print(tong, file=f)',
        hints: [
          'Nhớ cộng thêm đoạn cuối cùng (cur_r - cur_l) sau khi kết thúc vòng lặp.',
          'Nếu đoạn mới có r <= cur_r thì nó nằm gọn trong đoạn hiện tại nên không đổi cur_r.',
        ],
        mustUse: ['for', 'if'],
      },
    ),
    prog(
      'b23-43',
      'Mảng hiệu cho cập nhật đoạn',
      'TANGCHU: Giá trị lớn nhất sau cập nhật đoạn',
      'Tệp TANGCHU.INP: dòng đầu gồm n và q (1 <= n, q <= 50000). Dòng hai chứa n số nguyên ban đầu của dãy. q dòng tiếp theo, mỗi dòng gồm l, r, v (1 <= l <= r <= n): cộng thêm v (có thể âm) vào mọi phần tử từ vị trí l đến r. Ghi ra tệp TANGCHU.OUT hai số: giá trị lớn nhất của dãy sau q phép cộng và vị trí đầu tiên (đánh số từ 1) đạt giá trị đó.',
      'Dùng mảng hiệu diff để thực hiện mỗi phép cộng đoạn trong 2 thao tác: diff[l] += v và diff[r + 1] -= v, sau đó cộng dồn lại để khôi phục dãy.',
      {
        file: 'TANGCHU',
        io: [
          ['5 2\n1 2 3 4 5\n1 3 4\n2 4 -2', '5 1'],
          ['3 2\n-5 -5 -5\n2 2 1\n3 3 1', '-4 2', 'Bằng nhau thì lấy vị trí đầu tiên đạt giá trị lớn nhất.'],
          ['1 3\n10\n1 1 -4\n1 1 2\n1 1 -1', '7 1', 'Dãy chỉ có một phần tử.'],
          ['1 1\n5\n1 1 3', '8 1', 'Dãy chỉ có một số.'],
          ['3 1\n5 1 1\n1 1 -10', '1 2', 'Số lớn nhất ban đầu bị trừ đi.'],
          ['3 2\n1 2 3\n1 2 5\n3 3 -1', '7 2', 'Có cả cộng và trừ.'],
          ['4 1\n-5 -6 -7 -8\n4 4 1', '-5 1', 'Mọi số đều âm.'],
          ['3 1\n7 3 7\n2 2 4', '7 1', 'Cả ba số bằng nhau thì lấy vị trí đầu tiên.'],
          ['3 1\n9 100 10\n3 3 1', '100 2', 'Phải so theo giá trị số.'],
          ['2 1\n6 5\n2 2 7', '12 2', 'Chỉ có hai số, số sau vượt lên.'],
        ],
        large: [[() => `50000 50000\n${'0 '.repeat(49999)}0\n${bigDiffUpdates()}`, '99999 50', '50000 phần tử và 50000 cập nhật đoạn: cần mảng hiệu.']],
        sol: 'with open("TANGCHU.INP") as f:\n    d = list(map(int, f.read().split()))\nn, q = d[0], d[1]\na = d[2:2 + n]\ndiff = [0] * (n + 2)\nvt = 2 + n\nfor _ in range(q):\n    l, r, v = d[vt], d[vt + 1], d[vt + 2]\n    vt += 3\n    diff[l] += v\n    diff[r + 1] -= v\nthem = 0\nbest_val = a[0] + diff[1]\nbest_pos = 1\nfor i in range(1, n + 1):\n    them += diff[i]\n    val = a[i - 1] + them\n    if val > best_val:\n        best_val = val\n        best_pos = i\nwith open("TANGCHU.OUT", "w") as f:\n    print(best_val, best_pos, file=f)',
        hints: [
          'Cấp phát diff có độ dài n + 2 để tránh tràn chỉ số khi r == n.',
          'Chỉ cập nhật best_val khi val > best_val (lớn hơn hẳn) để giữ lại vị trí đầu tiên.',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b23-44',
      'Sắp xếp, cộng dồn và tìm kiếm nhị phân',
      'Mua nhiều món nhất theo ngân sách',
      'Dòng đầu chứa n và q (1 <= n, q <= 50000). Dòng hai chứa n số nguyên dương là giá của n món đồ (chưa sắp xếp). q dòng tiếp theo, mỗi dòng chứa một ngân sách b (0 <= b <= 10 ** 12). Với mỗi truy vấn, in ra số lượng món đồ tối đa mua được nếu tổng giá không vượt quá b.',
      'Tham lam luôn mua từ món rẻ nhất trước. Sắp xếp dãy giá, lập mảng cộng dồn p rồi dùng bisect_right(p, b) - 1 cho mỗi truy vấn.',
      {
        io: [
          ['4 3\n10 3 7 2\n5\n12\n1', '2\n3\n0'],
          ['3 2\n5 5 5\n15\n100', '3\n3', 'Đủ tiền mua hết tất cả các món.'],
          ['2 2\n100 200\n0\n100', '0\n1', 'Ngân sách bằng 0 hoặc đúng bằng giá món rẻ nhất.'],
          ['1 2\n5\n5\n4', '1\n0', 'Ngân sách vừa đủ và thiếu 1.'],
          ['3 2\n1 2 3\n6\n0', '3\n0', 'Mua hết và không mua được món nào.'],
          ['3 2\n10 9 1\n10\n19', '2\n2', 'Phải sắp xếp giá theo giá trị số.'],
          ['4 2\n2 2 2 2\n5\n1000000000000', '2\n4', 'Các món cùng giá và ngân sách rất lớn.'],
          ['2 1\n3 4\n7', '2', 'Chỉ có một truy vấn, vừa đủ tiền mua hết.'],
        ],
        large: [[() => `50000 50000\n${bigShopPrices()}\n${bigShopBudgets()}`, bigShopExpected, '50000 truy vấn trên 50000 món đồ: cần cộng dồn và bisect_right.']],
        sol: 'from bisect import bisect_right\nimport sys\n\nd = list(map(int, sys.stdin.read().split()))\nn, q = d[0], d[1]\ngia = sorted(d[2:2 + n])\np = [0] * (n + 1)\nfor i in range(n):\n    p[i + 1] = p[i] + gia[i]\nvt = 2 + n\nkq = []\nfor _ in range(q):\n    b = d[vt]\n    vt += 1\n    kq.append(str(bisect_right(p, b) - 1))\nprint("\\n".join(kq))',
        hints: [
          'Mảng cộng dồn p bắt đầu từ p[0] = 0 và có n + 1 phần tử.',
          'bisect_right(p, b) - 1 trả về chỉ số lớn nhất k sao cho p[k] <= b.',
        ],
        mustUse: ['for', 'import'],
      },
    ),
    prog(
      'b23-45',
      'Cửa sổ trượt độ dài tối thiểu',
      'CONGDIEM: Đoạn con ngắn nhất đạt tổng',
      'Tệp CONGDIEM.INP: dòng đầu gồm n và s (1 <= n <= 50000, 1 <= s <= 10 ** 12). Dòng sau gồm n số nguyên dương a[i]. Ghi ra tệp CONGDIEM.OUT độ dài nhỏ nhất của đoạn con liên tiếp có tổng >= s, hoặc ghi 0 nếu không tồn tại đoạn nào thỏa mãn.',
      'Vì mọi số đều dương nên khi mở rộng đầu phải r thì tổng tăng, khi thu hẹp đầu trái l thì tổng giảm. Dùng hai con trỏ l, r để giải trong thời gian tuyến tính.',
      {
        file: 'CONGDIEM',
        io: [
          ['6 7\n2 3 1 2 4 3', '2'],
          ['3 100\n10 20 30', '0'],
          ['4 5\n1 5 2 3', '1', 'Một phần tử đơn lẻ đã đủ tổng.'],
          ['5 15\n1 2 3 4 5', '5', 'Phải lấy cả dãy mới đủ tổng.'],
          ['1 5\n5', '1', 'Số duy nhất bằng đúng s.'],
          ['1 6\n5', '0', 'Tổng thiếu 1 so với s.'],
          ['4 7\n1 1 1 7', '1', 'Số cuối cùng là đủ.'],
          ['4 7\n7 1 1 1', '1', 'Số đầu tiên là đủ.'],
          ['5 10\n1 9 2 8 3', '2', 'Có nhiều đoạn ngắn nhất.'],
          ['4 100\n9 10 80 20', '2', 'Phải so theo giá trị số.'],
          ['3 1\n5 2 4', '1', 's nhỏ nhất: một số là đủ.'],
          ['3 1000000000000\n1000000000 1000000000 1000000000', '0', 's lớn nhất, cả dãy cộng lại vẫn chưa đủ.'],
        ],
        large: [[() => `50000 500\n${bigPosArr()}`, '91', '50000 số dương: phải dùng cửa sổ trượt hai con trỏ.']],
        sol: 'with open("CONGDIEM.INP") as f:\n    d = list(map(int, f.read().split()))\nn, s = d[0], d[1]\na = d[2:2 + n]\nl = 0\ntong = 0\nbest = n + 1\nfor r in range(n):\n    tong += a[r]\n    while tong >= s:\n        if r - l + 1 < best:\n            best = r - l + 1\n        tong -= a[l]\n        l += 1\nwith open("CONGDIEM.OUT", "w") as f:\n    print(best if best <= n else 0, file=f)',
        hints: [
          'Dùng vòng lặp while tong >= s: cập nhật best rồi trừ a[l] và tăng l.',
          'Nếu best vẫn bằng n + 1 thì không tồn tại đoạn nào đạt yêu cầu.',
        ],
        mustUse: ['for', 'while'],
      },
    ),
    prog(
      'b23-46',
      'BFS tìm đường ngắn nhất trên lưới',
      'THOAT: Số bước ít nhất thoát mê cung',
      'Tệp THOAT.INP: dòng đầu gồm n và m (1 <= n, m <= 200). n dòng sau mô tả mê cung gồm "." (đi được), "#" (tường), "S" (vị trí xuất phát) và "E" (cửa thoát). Mỗi bước đi sang 4 ô kề cạnh. Ghi ra tệp THOAT.OUT số bước ít nhất từ S đến E, hoặc -1 nếu không thể thoát.',
      'Dùng tìm kiếm theo chiều rộng (BFS) với collections.deque xuất phát từ ô S. Ô nào chạm tới đầu tiên có khoảng cách ngắn nhất.',
      {
        file: 'THOAT',
        io: [
          ['3 4\nS..#\n.##.\n...E', '5'],
          ['2 2\nS#\n#E', '-1'],
          ['1 3\nS.E', '2', 'Mê cung chỉ có một hàng.'],
          ['3 3\nS..\n...\n..E', '4', 'Không có tường cản.'],
          ['1 2\nSE', '1', 'Cửa thoát ở ngay bên cạnh.'],
          ['3 1\nE\n.\nS', '2', 'Cửa thoát ở phía trên.'],
          ['1 3\nS#E', '-1', 'Tường chặn lối đi duy nhất.'],
          ['3 3\nS#E\n.#.\n...', '6', 'Phải đi vòng xuống dưới rồi lên trên.'],
          ['3 5\n...#E\n.#.#.\nS#...', '10', 'Phải đi ngược lên rồi vòng lại.'],
          ['2 2\nE.\n.S', '2', 'Cửa thoát ở góc trên bên trái.'],
          ['2 3\n##S\nE#.', '-1', 'Đi được một bước rồi gặp ngõ cụt.'],
          ['3 4\n.E..\n....\n#.S.', '3', 'Cửa thoát ở phía trên bên trái, có nhiều cách đi.'],
        ],
        large: [[bigMaze, '19900', 'Mê cung 200 x 200 dạng dích dắc: dùng BFS với deque.']],
        sol: 'from collections import deque\n\nwith open("THOAT.INP") as f:\n    d = f.read().split()\nn, m = int(d[0]), int(d[1])\nluoi = d[2:2 + n]\nsx = sy = ex = ey = 0\nfor i in range(n):\n    for j in range(m):\n        if luoi[i][j] == "S":\n            sx, sy = i, j\n        elif luoi[i][j] == "E":\n            ex, ey = i, j\nkc = [[-1] * m for _ in range(n)]\nkc[sx][sy] = 0\nq = deque([(sx, sy)])\nwhile q:\n    x, y = q.popleft()\n    if (x, y) == (ex, ey):\n        break\n    for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):\n        if 0 <= nx < n and 0 <= ny < m and luoi[nx][ny] != "#" and kc[nx][ny] == -1:\n            kc[nx][ny] = kc[x][y] + 1\n            q.append((nx, ny))\nwith open("THOAT.OUT", "w") as f:\n    print(kc[ex][ey], file=f)',
        hints: [
          'Đánh dấu kc[nx][ny] ngay khi đưa ô vào hàng đợi q để tránh lặp lại.',
          'Dùng deque.popleft() thay cho list.pop(0) để chạy nhanh trên lưới lớn.',
        ],
        mustUse: ['while', 'for'],
      },
    ),
    prog(
      'b23-47',
      'Gom nhóm theo khóa chuẩn hóa',
      'Gom các xâu đảo chữ cái',
      'Viết hàm phan_nhom_anagram(ds) nhận danh sách các xâu chữ thường tiếng Anh ds. Hai xâu thuộc cùng nhóm nếu chúng là đảo chữ cái của nhau (cùng tập ký tự và số lượng mỗi ký tự). Trả về danh sách các nhóm: mỗi nhóm sắp xếp tăng dần theo thứ tự từ điển, và các nhóm sắp xếp tăng dần theo phần tử đầu tiên của nhóm.',
      'Hai xâu là đảo chữ cái của nhau khi và chỉ khi xâu sau khi sắp xếp ký tự "".join(sorted(s)) giống hệt nhau. Dùng từ điển để gom nhóm.',
      {
        fn: [
          ['phan_nhom_anagram(["eat", "tea", "tan", "ate", "nat", "bat"])', "[['ate', 'eat', 'tea'], ['bat'], ['nat', 'tan']]"],
          ['phan_nhom_anagram([])', '[]'],
          ['phan_nhom_anagram(["aa", "aa", "b"])', "[['aa', 'aa'], ['b']]", 'Giữ nguyên cả các xâu trùng nhau trong cùng nhóm.'],
          ['phan_nhom_anagram(["", "a", ""])', "[['', ''], ['a']]", 'Xử lí cả xâu rỗng.'],
          ["phan_nhom_anagram(['a'])", "[['a']]", 'Chỉ có một xâu.'],
          ["phan_nhom_anagram(['ab', 'ba', 'ab'])", "[['ab', 'ab', 'ba']]", 'Có xâu lặp lại trong một nhóm.'],
          ["phan_nhom_anagram(['abc', 'ab'])", "[['ab'], ['abc']]", 'Có xâu ngắn hơn xâu kia.'],
          ["phan_nhom_anagram(['aab', 'abb'])", "[['aab'], ['abb']]", 'Cùng loại chữ nhưng khác số lượng.'],
          ["phan_nhom_anagram(['c', 'b', 'a'])", "[['a'], ['b'], ['c']]", 'Mỗi nhóm chỉ có một xâu.'],
          ["phan_nhom_anagram(['tan', 'ant', 'nat', 'tann'])", "[['ant', 'nat', 'tan'], ['tann']]", 'Xâu dài hơn không cùng nhóm.'],
        ],
        sol: 'def phan_nhom_anagram(ds):\n    nhom = {}\n    for s in ds:\n        khoa = "".join(sorted(s))\n        nhom.setdefault(khoa, []).append(s)\n    return sorted(sorted(v) for v in nhom.values())',
        hints: [
          'Dùng "".join(sorted(s)) làm khóa cho từ điển nhom.',
          'Sắp xếp từng nhóm bằng sorted(v), rồi sắp xếp các nhóm bên ngoài bằng sorted(...).',
        ],
        mustUse: ['for', 'return'],
      },
    ),
    prog(
      'b23-48',
      'Đếm cặp bằng bảng băm',
      'CAPSO: Đếm cặp có hiệu đúng bằng K',
      'Tệp CAPSO.INP: dòng đầu gồm n và k (1 <= n <= 50000, 0 <= k <= 10 ** 9). Dòng sau gồm n số nguyên. Đếm số cặp chỉ số i < j sao cho |a[i] - a[j]| == k và ghi kết quả vào tệp CAPSO.OUT.',
      'Dùng từ điển dem lưu tần suất từng giá trị. Nếu k == 0 thì mỗi giá trị có c lần tạo ra c * (c - 1) // 2 cặp. Nếu k > 0 thì mỗi giá trị x ghép với x + k tạo ra dem[x] * dem[x + k] cặp.',
      {
        file: 'CAPSO',
        io: [
          ['5 2\n1 5 3 4 2', '3'],
          ['4 0\n2 2 3 2', '3', 'Khi k = 0 phải đếm số cặp cùng giá trị mà không tự ghép chính nó.'],
          ['4 3\n-2 1 4 -5', '3', 'Dãy chứa số âm.'],
          ['3 10\n1 2 3', '0'],
          ['1 0\n5', '0', 'Chỉ có một số.'],
          ['3 0\n5 5 5', '3', 'k bằng 0 và mọi số bằng nhau.'],
          ['2 3\n4 1', '1', 'Số lớn đứng trước số nhỏ.'],
          ['4 1\n1 1 2 2', '4', 'Mỗi số xuất hiện hai lần.'],
          ['3 5\n-5 0 5', '2', 'Có số âm.'],
          ['3 1\n10 9 100', '1', 'Phải so theo giá trị số.'],
          ['3 8\n-4 -4 4', '2', 'Hai số âm bằng nhau cùng ghép với một số.'],
          ['4 1000000000\n-500000000 500000000 0 500000000', '2', 'k lớn nhất, có số trùng nhau.'],
        ],
        large: [[() => `50000 5\n${bigPairArr()}`, '23750000', '50000 phần tử: dùng bảng đếm tần suất thay cho hai vòng lặp.']],
        sol: 'with open("CAPSO.INP") as f:\n    d = list(map(int, f.read().split()))\nn, k = d[0], d[1]\ndem = {}\nfor x in d[2:2 + n]:\n    dem[x] = dem.get(x, 0) + 1\nkq = 0\nif k == 0:\n    for c in dem.values():\n        kq += c * (c - 1) // 2\nelse:\n    for x, c in dem.items():\n        if x + k in dem:\n            kq += c * dem[x + k]\nwith open("CAPSO.OUT", "w") as f:\n    print(kq, file=f)',
        hints: [
          'Tách riêng trường hợp k == 0 để tránh nhân đôi hoặc tự ghép một phần tử với chính nó.',
          'Với k > 0, chỉ ghép x với x + k (không cộng thêm x - k) để mỗi cặp chỉ tính một lần.',
        ],
        mustUse: ['for', 'if'],
      },
    ),
  ]),
  ...level<Exercise>(4, [
    bug(
      'b23-49',
      'Vòng lặp vô hạn khi tìm kiếm nhị phân',
      'Chương trình cần tìm số lớn nhất <= 8 trong dãy (là 7) nhưng bị lặp vô hạn. Sửa dòng 4:',
      'a = [1, 3, 5, 7, 9]\nlo, hi = 0, len(a) - 1\nwhile lo < hi:\n    mid = (lo + hi) // 2\n    if a[mid] <= 8:\n        lo = mid\n    else:\n        hi = mid - 1\nprint(a[lo])',
      4,
      ['TimeoutError', 'Khi lo = 3, hi = 4 và a[mid] <= 8, mid vẫn bằng lo nên khoảng [lo, hi] không thu hẹp lại.'],
      [
        '    mid = (lo + hi + 1) // 2',
        '    mid = (lo + hi - 1) // 2',
        '    mid = lo + (hi - lo) // 2',
        '    mid = (hi - lo) // 2',
      ],
      '7',
      'Khi nhánh thỏa mãn gán lo = mid, phải làm tròn mid lên bằng (lo + hi + 1) // 2 để vòng lặp luôn thu hẹp khoảng.',
    ),
    prog(
      'b23-50',
      'Tìm kiếm nhị phân trên thời gian',
      'MAYIN: Thời gian tối thiểu in đủ tài liệu',
      'Có m máy in chạy song song (1 <= m <= 50000). Máy thứ i mất t[i] giây (1 <= t[i] <= 10 ** 9) để in xong một bản tài liệu. Cần in ít nhất n bản (1 <= n <= 10 ** 9). Tệp MAYIN.INP: dòng đầu gồm m và n, dòng sau gồm m số t[i]. Ghi ra tệp MAYIN.OUT thời gian nguyên nhỏ nhất để in được ít nhất n bản.',
      'Trong thời gian T giây, máy thứ i in được T // t[i] bản. Tổng số bản tăng đơn điệu theo T nên dùng tìm kiếm nhị phân trên [1, min(t) * n].',
      {
        file: 'MAYIN',
        io: [
          ['3 7\n3 2 5', '8'],
          ['1 5\n4', '20'],
          ['2 1\n10 3', '3', 'Chỉ cần in đúng 1 bản thì dùng máy nhanh nhất.'],
          ['4 10\n2 2 2 2', '6', 'Các máy có tốc độ giống nhau.'],
          ['1 1\n1', '1', 'Một máy in một bản trong một giây.'],
          ['2 3\n2 3', '4', 'Có lúc không máy nào in xong thêm.'],
          ['1 1000000000\n1000000000', '1000000000000000000', 'Kết quả lên tới 10 ** 18.'],
          ['3 1\n9 10 8', '8', 'Chỉ cần một bản thì dùng máy nhanh nhất.'],
          ['2 5\n1 100', '5', 'Máy chậm không kịp in bản nào.'],
          ['3 3\n5 5 5', '5', 'Mỗi máy in đúng một bản.'],
          ['3 4\n5 5 5', '10', 'Thừa hai bản vì ba máy cùng in xong.'],
        ],
        large: [[() => `50000 1000000000\n${bigPrinters()}`, '68285', '50000 máy và n = 1000000000: không thể mô phỏng từng bản in.']],
        sol: 'with open("MAYIN.INP") as f:\n    d = list(map(int, f.read().split()))\nm, n = d[0], d[1]\nt = d[2:2 + m]\nlo, hi = 1, min(t) * n\nwhile lo < hi:\n    mid = (lo + hi) // 2\n    ban = 0\n    for x in t:\n        ban += mid // x\n        if ban >= n:\n            break\n    if ban >= n:\n        hi = mid\n    else:\n        lo = mid + 1\nwith open("MAYIN.OUT", "w") as f:\n    print(lo, file=f)',
        hints: [
          'Cận trên an toàn là hi = min(t) * n (chỉ dùng duy nhất máy nhanh nhất).',
          'Có thể dừng vòng for sớm khi ban >= n để tiết kiệm thời gian.',
        ],
        mustUse: ['while', 'for'],
      },
    ),
    prog(
      'b23-51',
      'Cửa sổ trượt kết hợp bảng đếm',
      'CHONQUA: Đoạn dài nhất có tối đa K loại',
      'Tệp CHONQUA.INP: dòng đầu gồm n và k (1 <= n <= 50000, 0 <= k <= 50000). Dòng hai gồm n số nguyên là mã loại của n món quà (-10 ** 9 <= a[i] <= 10 ** 9). Ghi ra tệp CHONQUA.OUT độ dài lớn nhất của một đoạn con liên tiếp chứa không quá k loại quà khác nhau.',
      'Duy trì một cửa sổ [l, r] và từ điển dem lưu số lần xuất hiện từng loại quà trong cửa sổ. Khi len(dem) > k thì thu hẹp l và xóa loại nào có tần suất về 0.',
      {
        file: 'CHONQUA',
        io: [
          ['7 2\n1 2 1 3 2 2 1', '3'],
          ['5 0\n1 2 3 4 5', '0', 'Không được chọn loại quà nào.'],
          ['4 10\n-5 -5 100 0', '4', 'k lớn hơn số loại hiện có và có số âm.'],
          ['5 1\n4 4 2 2 2', '3'],
          ['1 1\n5', '1', 'Chỉ có một món quà.'],
          ['1 0\n5', '0', 'k bằng 0 thì không chọn được món nào.'],
          ['4 2\n1 2 3 4', '2', 'Mọi món đều khác loại.'],
          ['5 2\n1 1 2 2 1', '5', 'Cả dãy có đúng k loại.'],
          ['6 1\n3 3 5 5 5 3', '3', 'Đoạn dài nhất nằm ở giữa.'],
          ['5 2\n1 2 3 3 3', '4', 'Đoạn dài nhất nằm ở cuối.'],
          ['3 50000\n-1000000000 1000000000 -1000000000', '3', 'k lớn nhất, mã loại ở hai đầu giới hạn.'],
        ],
        large: [[() => `50000 30\n${bigGifts()}`, '30', '50000 món quà: dùng cửa sổ trượt kết hợp từ điển.']],
        sol: 'with open("CHONQUA.INP") as f:\n    d = list(map(int, f.read().split()))\nn, k = d[0], d[1]\na = d[2:2 + n]\nif k == 0:\n    best = 0\nelse:\n    dem = {}\n    l = 0\n    best = 0\n    for r, x in enumerate(a):\n        dem[x] = dem.get(x, 0) + 1\n        while len(dem) > k:\n            y = a[l]\n            dem[y] -= 1\n            if dem[y] == 0:\n                del dem[y]\n            l += 1\n        if r - l + 1 > best:\n            best = r - l + 1\nwith open("CHONQUA.OUT", "w") as f:\n    print(best, file=f)',
        hints: [
          'Nhớ xóa khóa khỏi từ điển bằng del dem[y] khi tần suất giảm về 0 để len(dem) phản ánh đúng số loại.',
          'Xử lí riêng trường hợp k == 0 trả về 0.',
        ],
        mustUse: ['for', 'while'],
      },
    ),
    prog(
      'b23-52',
      'Quy hoạch động kết hợp tìm kiếm nhị phân',
      'HOINGHI: Lịch hội thảo thưởng lớn nhất',
      'Tệp HOINGHI.INP: dòng đầu là số nguyên n (1 <= n <= 50000). n dòng tiếp theo, mỗi dòng gồm s, e, w (0 <= s < e <= 10 ** 9, 1 <= w <= 10 ** 9) là giờ bắt đầu, giờ kết thúc và tiền thưởng của một hội thảo. Hai hội thảo không chồng lấn nếu e1 <= s2. Ghi ra tệp HOINGHI.OUT tổng tiền thưởng lớn nhất có thể nhận.',
      'Sắp xếp các hội thảo theo giờ kết thúc e tăng dần. Dùng quy hoạch động dp[i] là thưởng lớn nhất xét i hội thảo đầu, tra hội thảo cuối cùng không chồng lấn bằng bisect_right.',
      {
        file: 'HOINGHI',
        io: [
          ['4\n1 3 5\n2 5 6\n4 6 5\n6 7 4', '14'],
          ['3\n1 4 10\n2 3 4\n3 5 7', '11', 'Hai hội thảo nối tiếp chạm đầu mút vẫn hợp lệ.'],
          ['1\n0 100 50', '50', 'Chỉ có một hội thảo.'],
          ['3\n1 5 20\n2 4 8\n3 6 9', '20', 'Chọn một hội thảo dài thưởng cao hơn các hội thảo ngắn.'],
          ['2\n1 3 5\n3 5 5', '10', 'Hội thảo sau bắt đầu đúng lúc hội thảo trước kết thúc.'],
          ['2\n1 3 5\n2 5 6', '6', 'Hai hội thảo chồng lấn, chọn thưởng lớn hơn.'],
          ['3\n5 6 4\n1 2 3\n3 4 2', '9', 'Danh sách chưa sắp xếp.'],
          ['2\n0 1 1000000000\n1 2 1000000000', '2000000000', 'Tổng tiền thưởng rất lớn.'],
          ['3\n1 10 5\n2 3 3\n4 5 3', '6', 'Hai hội thảo ngắn tốt hơn một hội thảo dài.'],
          ['2\n1 3 5\n1 3 8', '8', 'Hai hội thảo cùng giờ, thưởng khác nhau.'],
          ['2\n4 6 6\n3 7 5', '6', 'Hội thảo ngắn nằm trong hội thảo dài và thưởng cao hơn.'],
          ['1\n0 1000000000 1000000000', '1000000000', 'Một hội thảo kéo dài hết cỡ, thưởng lớn nhất.'],
        ],
        large: [[() => `50000\n${bigEvents()}`, '80001', '50000 hội thảo: cần quy hoạch động kết hợp bisect_right.']],
        sol: 'from bisect import bisect_right\n\nwith open("HOINGHI.INP") as f:\n    d = list(map(int, f.read().split()))\nn = d[0]\nhoi = sorted(((d[2 + 3 * i], d[1 + 3 * i], d[3 + 3 * i]) for i in range(n)))\nket_thuc = [e for e, _, _ in hoi]\ndp = [0] * (n + 1)\nfor i in range(1, n + 1):\n    e, s, w = hoi[i - 1]\n    j = bisect_right(ket_thuc, s, 0, i - 1)\n    bo = dp[i - 1]\n    chon = dp[j] + w\n    dp[i] = chon if chon > bo else bo\nwith open("HOINGHI.OUT", "w") as f:\n    print(dp[n], file=f)',
        hints: [
          'Sắp xếp theo bộ (e, s, w) để giờ kết thúc nằm tăng dần trong mảng ket_thuc.',
          'bisect_right(ket_thuc, s, 0, i - 1) trả về số hội thảo trước đó có giờ kết thúc <= s.',
        ],
        mustUse: ['for', 'import'],
      },
    ),
    prog(
      'b23-53',
      'BFS nhiều nguồn trên lưới',
      'CAPCUU: Khoảng cách tới trạm y tế gần nhất',
      'Tệp CAPCUU.INP: dòng đầu gồm n và m (1 <= n, m <= 250). n dòng sau gồm "." (nhà dân đi qua được), "#" (tường chắn) và "H" (trạm y tế). Mỗi bước di chuyển theo 4 hướng. Ghi ra tệp CAPCUU.OUT hai số trên một dòng: tổng khoảng cách ngắn nhất từ mọi ô "." tới được trạm y tế gần nhất, và số ô "." hoàn toàn không tới được trạm y tế nào.',
      'Đưa tất cả các ô "H" vào hàng đợi BFS ngay từ đầu với khoảng cách 0. Một lượt BFS duy nhất sẽ tính được khoảng cách ngắn nhất cho mọi ô ".".',
      {
        file: 'CAPCUU',
        io: [
          ['3 3\nH..\n.#.\n..H', '8 0'],
          ['3 3\nH#.\n##.\n...', '0 5', 'Bức tường ngăn cách toàn bộ nhà dân với trạm y tế.'],
          ['2 2\n..\n..', '0 4', 'Không có trạm y tế nào.'],
          ['1 5\nH..#.', '3 1', 'Một phần đi được, một phần bị cô lập.'],
          ['1 1\nH', '0 0', 'Chỉ có trạm y tế, không có nhà dân.'],
          ['1 1\n.', '0 1', 'Chỉ có một nhà dân, không có trạm.'],
          ['1 5\nH...H', '4 0', 'Nhà dân nằm giữa hai trạm.'],
          ['3 1\nH\n#\n.', '0 1', 'Tường chặn lối đi duy nhất.'],
          ['1 2\nH#', '0 0', 'Không có nhà dân nào.'],
          ['3 3\nH#.\n.#.\n...', '21 0', 'Phải đi vòng qua bức tường.'],
          ['2 3\n..H\nH.#', '3 0', 'Có hai trạm, nhà nào cũng ở sát một trạm.'],
        ],
        large: [[bigHospitalGrid, '10943249 0', 'Lưới 250 x 250: chạy BFS từ tất cả các trạm H cùng lúc.']],
        sol: 'from collections import deque\n\nwith open("CAPCUU.INP") as f:\n    d = f.read().split()\nn, m = int(d[0]), int(d[1])\nluoi = d[2:2 + n]\nkc = [[-1] * m for _ in range(n)]\nq = deque()\nfor i in range(n):\n    for j in range(m):\n        if luoi[i][j] == "H":\n            kc[i][j] = 0\n            q.append((i, j))\nwhile q:\n    x, y = q.popleft()\n    nd = kc[x][y] + 1\n    for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):\n        if 0 <= nx < n and 0 <= ny < m and luoi[nx][ny] != "#" and kc[nx][ny] == -1:\n            kc[nx][ny] = nd\n            q.append((nx, ny))\ntong = 0\nkhong_toi = 0\nfor i in range(n):\n    for j in range(m):\n        if luoi[i][j] == ".":\n            if kc[i][j] == -1:\n                khong_toi += 1\n            else:\n                tong += kc[i][j]\nwith open("CAPCUU.OUT", "w") as f:\n    print(tong, khong_toi, file=f)',
        hints: [
          'Đẩy đồng thời mọi ô "H" vào deque ở khoảng cách 0 trước khi bắt đầu vòng while.',
          'Khi không có ô "H" nào, vòng while không chạy và mọi ô "." đều được đếm là không tới được.',
        ],
        mustUse: ['while', 'for'],
      },
    ),
    prog(
      'b23-54',
      'Hình học và bao lồi',
      'Hai lần diện tích bao lồi',
      'Cho danh sách diem gồm các tọa độ nguyên (x, y) (|x|, |y| <= 10 ** 6). Viết hàm dien_tich_bao_loi(diem) trả về một số nguyên là 2 lần diện tích của bao lồi nhỏ nhất chứa tất cả các điểm (để tránh sai số số thực). Nếu các điểm thẳng hàng hoặc có ít hơn 3 điểm phân biệt thì trả về 0.',
      'Dùng thuật toán Andrew sắp xếp các điểm theo (x, y), dựng nửa bao dưới và nửa bao trên bằng tích có hướng, rồi tính 2 lần diện tích theo công thức shoelace.',
      {
        fn: [
          ['dien_tich_bao_loi([(0, 0), (4, 0), (4, 3), (0, 3), (2, 1)])', '24'],
          ['dien_tich_bao_loi([(0, 0), (1, 1), (2, 2), (3, 3)])', '0', 'Các điểm thẳng hàng thì diện tích bao lồi bằng 0.'],
          ['dien_tich_bao_loi([(1, 1), (1, 1), (2, 5)])', '0', 'Điểm trùng lặp khiến không đủ 3 điểm phân biệt.'],
          ['dien_tich_bao_loi([(-1, -1), (2, 0), (0, 3), (0, 0)])', '11'],
          ['dien_tich_bao_loi([])', '0', 'Danh sách rỗng.'],
          ['dien_tich_bao_loi([(1, 1)])', '0', 'Chỉ có một điểm.'],
          ['dien_tich_bao_loi([(0, 0), (1, 0), (0, 1)])', '1', 'Tam giác nhỏ nhất.'],
          ['dien_tich_bao_loi([(0, 0), (2, 0), (4, 0), (4, 4), (0, 4)])', '32', 'Có điểm nằm giữa cạnh.'],
          ['dien_tich_bao_loi([(-1000000, -1000000), (1000000, -1000000), (1000000, 1000000), (-1000000, 1000000)])', '8000000000000', 'Tọa độ lớn nhất có thể.'],
          ['dien_tich_bao_loi([(0, 0), (0, 3), (3, 0), (3, 3), (1, 1), (1, 1)])', '18', 'Có hai điểm trùng nhau ở bên trong.'],
          ['dien_tich_bao_loi([(8, 3), (-1, -2), (-7, 2), (4, 8), (-8, 0), (9, 7), (10, 9)])', '195', 'Bảy điểm, có tọa độ âm và tọa độ hai chữ số.'],
          ['dien_tich_bao_loi([(3, 0), (1, 0), (1, 2)])', '4', 'Tam giác vuông, các điểm chưa sắp xếp.'],
          ['dien_tich_bao_loi([(-1, 1), (0, 0), (-2, 3), (-1, 1)])', '1', 'Tam giác rất hẹp, một đỉnh được ghi hai lần.'],
        ],
        large: [[() => `dien_tich_bao_loi(${bigHullPoints()})`, '1963000', '2000 điểm: dựng bao lồi bằng thuật toán chuỗi đơn điệu của Andrew.']],
        sol: 'def dien_tich_bao_loi(diem):\n    pts = sorted(set(diem))\n    if len(pts) < 3:\n        return 0\n\n    def cross(o, a, b):\n        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])\n\n    lower = []\n    for p in pts:\n        while len(lower) >= 2 and cross(lower[-2], lower[-1], p) <= 0:\n            lower.pop()\n        lower.append(p)\n    upper = []\n    for p in reversed(pts):\n        while len(upper) >= 2 and cross(upper[-2], upper[-1], p) <= 0:\n            upper.pop()\n        upper.append(p)\n    hull = lower[:-1] + upper[:-1]\n    if len(hull) < 3:\n        return 0\n    area2 = 0\n    for i in range(len(hull)):\n        x1, y1 = hull[i]\n        x2, y2 = hull[(i + 1) % len(hull)]\n        area2 += x1 * y2 - x2 * y1\n    return abs(area2)',
        hints: [
          'Loại bỏ điểm trùng bằng set(diem) trước khi sắp xếp.',
          'Dùng cross <= 0 để loại cả các điểm thẳng hàng nằm trên cạnh bao lồi.',
        ],
        mustUse: ['for', 'while', 'return'],
      },
    ),
    prog(
      'b23-55',
      'Tổng dồn kết hợp deque đơn điệu',
      'TONGLR: Đoạn con tổng lớn nhất dài từ L đến R',
      'Tệp TONGLR.INP: dòng đầu gồm n, l, r (1 <= l <= r <= n <= 50000). Dòng hai gồm n số nguyên (-10 ** 9 <= a[i] <= 10 ** 9). Ghi ra tệp TONGLR.OUT tổng lớn nhất của một đoạn con liên tiếp có độ dài từ l đến r (bao gồm cả hai đầu).',
      'Tổng đoạn (j, i] là p[i] - p[j] với i - r <= j <= i - l. Khi tăng dần i, dùng deque đơn điệu giữ chỉ số j có p[j] nhỏ nhất trong cửa sổ hợp lệ.',
      {
        file: 'TONGLR',
        io: [
          ['6 2 3\n1 -2 3 4 -1 2', '7'],
          ['4 1 2\n-5 -2 -8 -3', '-2', 'Dãy toàn số âm.'],
          ['5 5 5\n1 2 3 4 5', '15', 'Bắt buộc chọn cả dãy.'],
          ['5 2 4\n-1 -1 10 -1 -1', '9'],
          ['1 1 1\n-5', '-5', 'Chỉ có một số và là số âm.'],
          ['4 2 2\n1 2 3 4', '7', 'Độ dài đoạn cố định.'],
          ['4 1 4\n1 1 1 1', '4', 'Được lấy cả dãy.'],
          ['4 2 4\n-1 -2 -3 -4', '-3', 'Mọi số đều âm nhưng phải lấy ít nhất hai số.'],
          ['4 3 4\n9 -5 -5 9', '8', 'Đoạn ngắn hơn L thì không được lấy.'],
          ['5 1 2\n5 5 5 5 5', '10', 'Đoạn dài hơn R thì không được lấy.'],
          ['7 3 6\n15 -7 3 1 -6 5 12', '15', 'Đoạn tốt nhất nằm ở cuối dãy và dài hơn mức tối thiểu.'],
          ['2 1 2\n-1000000000 1000000000', '1000000000', 'Số nhỏ nhất đứng cạnh số lớn nhất.'],
          ['3 3 3\n1000000000 1000000000 1000000000', '3000000000', 'Phải lấy cả dãy, tổng rất lớn.'],
        ],
        large: [[() => `50000 100 5000\n${bigSubarrayLR()}`, '55', '50000 phần tử với cửa sổ rộng: cần dùng deque đơn điệu trên mảng cộng dồn.']],
        sol: 'from collections import deque\n\nwith open("TONGLR.INP") as f:\n    d = list(map(int, f.read().split()))\nn, l, r = d[0], d[1], d[2]\na = d[3:3 + n]\np = [0] * (n + 1)\nfor i in range(n):\n    p[i + 1] = p[i] + a[i]\nq = deque()\nbest = -10 ** 30\nfor i in range(l, n + 1):\n    j = i - l\n    while q and p[q[-1]] >= p[j]:\n        q.pop()\n    q.append(j)\n    while q[0] < i - r:\n        q.popleft()\n    val = p[i] - p[q[0]]\n    if val > best:\n        best = val\nwith open("TONGLR.OUT", "w") as f:\n    print(best, file=f)',
        hints: [
          'Khởi tạo best rất nhỏ (như -10 ** 30) để không sai khi mọi đoạn đều có tổng âm.',
          'Ở bước i, nạp thêm j = i - l vào cuối deque đơn điệu tăng rồi loại bỏ phần tử có chỉ số < i - r ở đầu deque.',
        ],
        mustUse: ['for', 'while'],
      },
    ),
  ]),
  ...level<Exercise>(5, [
    quiz(
      'b23-56',
      'Chọn cấu trúc dữ liệu cho bài tổng hợp',
      'Một đề có tệp dữ liệu lớn gồm 100000 phần tử và 100000 truy vấn xen kẽ: cộng thêm vào một phần tử hoặc hỏi tổng một đoạn [1, r], giới hạn 1 giây. Cách làm nào phù hợp nhất trong Python?',
      [
        'Đọc toàn bộ bằng sys.stdin.read().split(), dùng cây Fenwick (BIT) và gom kết quả in một lần',
        'Đọc bằng input() từng dòng và dùng sum(a[:r]) cho mỗi truy vấn hỏi tổng',
        'Duy trì mảng cộng dồn và tính lại toàn bộ mảng sau mỗi lần cộng phần tử',
        'Dùng thuật toán Floyd-Warshall để lưu trước tổng mọi cặp chỉ số',
      ],
      'Với 100000 phần tử và truy vấn xen kẽ, cây Fenwick xử lí cả cập nhật và truy vấn tiền tố trong O(log n), kết hợp đọc/in một lần để đạt giới hạn thời gian.',
    ),
    prog(
      'b23-57',
      'Xử lí ngoại tuyến với cây Fenwick',
      'TRUYVAN: Đếm số không vượt quá K trên đoạn',
      'Tệp TRUYVAN.INP: dòng đầu gồm n và q (1 <= n, q <= 30000). Dòng hai gồm n số nguyên a[i] (-10 ** 9 <= a[i] <= 10 ** 9). q dòng tiếp theo, mỗi dòng gồm l, r, k (1 <= l <= r <= n). Ghi ra tệp TRUYVAN.OUT q dòng, mỗi dòng là số phần tử trong đoạn [l, r] có giá trị <= k.',
      'Sắp xếp các phần tử (a[i], i) và các truy vấn (k, l, r, vi_tri) tăng dần theo giá trị. Lần lượt bật các vị trí i có a[i] <= k trên cây Fenwick (BIT) rồi trả lời truy vấn.',
      {
        file: 'TRUYVAN',
        io: [
          ['5 3\n4 1 7 3 2\n1 5 3\n2 4 4\n1 3 1', '3\n2\n1'],
          ['4 2\n-5 -2 0 5\n1 4 -3\n2 3 0', '1\n2', 'Dãy và giá trị k có số âm.'],
          ['3 2\n5 5 5\n1 2 4\n1 3 5', '0\n3', 'Tất cả phần tử bằng nhau.'],
          ['1 2\n5\n1 1 5\n1 1 4', '1\n0', 'k bằng đúng giá trị và nhỏ hơn 1.'],
          ['4 3\n3 1 3 2\n1 4 3\n1 4 0\n2 2 1', '4\n0\n1', 'Hỏi cả dãy, không có số nào và một số.'],
          ['3 1\n10 9 100\n1 3 10', '2', 'Phải so theo giá trị số.'],
          ['5 2\n1 2 3 4 5\n1 5 3\n3 5 3', '3\n1', 'Hai câu hỏi cùng k nhưng khác đoạn.'],
          ['3 1\n-1 -2 -3\n1 3 -2', '2', 'k là số âm.'],
          ['2 2\n-1000000000 1000000000\n1 2 -1000000000\n1 2 1000000000', '1\n2', 'Các số ở hai đầu giới hạn.'],
          ['3 3\n-10 -8 10\n1 3 9\n1 3 10\n1 3 -9', '2\n3\n1', 'Các giá trị k có số chữ số khác nhau và có số âm.'],
        ],
        large: [[() => `30000 30000\n${bigRangeArr()}\n${bigRangeQueries()}`, bigRangeExpected, '30000 phần tử và 30000 truy vấn: dùng sắp xếp ngoại tuyến và cây Fenwick.']],
        sol: 'with open("TRUYVAN.INP") as f:\n    d = list(map(int, f.read().split()))\nn, q = d[0], d[1]\nphan_tu = sorted((d[2 + i], i + 1) for i in range(n))\nvt = 2 + n\ntruy_van = []\nfor qi in range(q):\n    l, r, k = d[vt], d[vt + 1], d[vt + 2]\n    vt += 3\n    truy_van.append((k, l, r, qi))\ntruy_van.sort()\nbit = [0] * (n + 1)\n\ndef cong(i):\n    while i <= n:\n        bit[i] += 1\n        i += i & -i\n\ndef hoi(i):\n    s = 0\n    while i > 0:\n        s += bit[i]\n        i -= i & -i\n    return s\n\nkq = [0] * q\np = 0\nfor k, l, r, qi in truy_van:\n    while p < n and phan_tu[p][0] <= k:\n        cong(phan_tu[p][1])\n        p += 1\n    kq[qi] = str(hoi(r) - hoi(l - 1))\nwith open("TRUYVAN.OUT", "w") as f:\n    f.write("\\n".join(kq))',
        hints: [
          'Nhớ lưu chỉ số gốc qi của từng truy vấn để ghi lại kết quả đúng thứ tự ban đầu.',
          'Chỉ gọi cong(i) một lần cho mỗi phần tử khi con trỏ p tiến lên.',
        ],
        mustUse: ['for', 'while'],
      },
    ),
    prog(
      'b23-58',
      'Sắp xếp tô-pô và quy hoạch động trên DAG',
      'DUAN: Thời gian hoàn thành dự án',
      'Một dự án gồm n công việc đánh số từ 1 đến n (1 <= n <= 30000), công việc i cần t[i] giờ (1 <= t[i] <= 10 ** 9). Có m ràng buộc (0 <= m <= 60000) dạng u v: phải hoàn thành xong công việc u trước khi bắt đầu công việc v. Các công việc không phụ thuộc nhau được phép làm song song. Tệp DUAN.INP gồm dòng đầu n m, dòng hai n số t[i], m dòng sau mỗi dòng u v. Ghi ra DUAN.OUT thời gian tối thiểu hoàn thành toàn bộ dự án, hoặc -1 nếu có vòng phụ thuộc khiến dự án không thể hoàn thành.',
      'Dùng thuật toán Kahn (sắp xếp tô-pô bằng BFS). Đồng thời cập nhật thời điểm hoàn thành sớm nhất finish[v] = max(finish[v], finish[u] + t[v]). Nếu không duyệt đủ n đỉnh thì đồ thị có chu trình.',
      {
        file: 'DUAN',
        io: [
          ['4 4\n3 2 4 5\n1 2\n1 3\n2 4\n3 4', '12'],
          ['3 3\n1 2 3\n1 2\n2 3\n3 1', '-1', 'Có vòng phụ thuộc giữa 3 công việc.'],
          ['3 0\n4 9 2', '9', 'Không có ràng buộc: làm song song tất cả nên lấy thời gian dài nhất.'],
          ['2 1\n5 3\n1 1', '-1', 'Một công việc tự phụ thuộc chính nó.'],
          ['1 0\n5', '5', 'Chỉ có một công việc.'],
          ['2 1\n5 3\n2 1', '8', 'Công việc số lớn phải làm trước.'],
          ['3 2\n1 9 2\n1 3\n2 3', '11', 'Phải chờ việc lâu hơn trong hai việc.'],
          ['4 3\n1 1 1 5\n1 2\n2 3\n3 1', '-1', 'Có vòng phụ thuộc và một công việc riêng.'],
          ['2 2\n5 3\n1 2\n1 2', '8', 'Một ràng buộc ghi hai lần.'],
          ['4 3\n4 1 9 1\n1 2\n2 4\n1 3', '13', 'Đường nhiều việc hơn chưa chắc lâu hơn.'],
          ['3 2\n7 12 2\n2 1\n3 1', '19', 'Phải chờ hai việc, việc lâu hơn được ghi trước.'],
        ],
        large: [[() => `30000 60000\n${bigDagTimes()}\n${bigDagEdges()}`, '30000000000000', '30000 công việc: cần thuật toán Kahn kết hợp quy hoạch động.']],
        sol: 'from collections import deque\n\nwith open("DUAN.INP") as f:\n    d = list(map(int, f.read().split()))\nn, m = d[0], d[1]\nt = [0] + d[2:2 + n]\nke = [[] for _ in range(n + 1)]\nbac_vao = [0] * (n + 1)\nvt = 2 + n\nfor _ in range(m):\n    u, v = d[vt], d[vt + 1]\n    vt += 2\n    ke[u].append(v)\n    bac_vao[v] += 1\nxong = t[:]\nq = deque()\nfor i in range(1, n + 1):\n    if bac_vao[i] == 0:\n        q.append(i)\nda_xet = 0\nwhile q:\n    u = q.popleft()\n    da_xet += 1\n    for v in ke[u]:\n        if xong[u] + t[v] > xong[v]:\n            xong[v] = xong[u] + t[v]\n        bac_vao[v] -= 1\n        if bac_vao[v] == 0:\n            q.append(v)\nwith open("DUAN.OUT", "w") as f:\n    print(max(xong[1:]) if da_xet == n else -1, file=f)',
        hints: [
          'Khởi tạo xong[i] = t[i] và đẩy mọi đỉnh có bac_vao[i] == 0 vào hàng đợi q.',
          'Nếu da_xet < n khi hàng đợi rỗng thì có vòng phụ thuộc (kể cả tự khuyên u -> u), ghi -1.',
        ],
        mustUse: ['for', 'while'],
      },
    ),
    prog(
      'b23-59',
      'Nén 2 chiều kết hợp thuật toán Kadane',
      'CONGVIEN: Hình chữ nhật con tổng lớn nhất',
      'Tệp CONGVIEN.INP: dòng đầu gồm n và m (1 <= n, m <= 120). n dòng tiếp theo, mỗi dòng gồm m số nguyên (-10 ** 6 <= a[i][j] <= 10 ** 6). Tìm một hình chữ nhật con khác rỗng (chứa ít nhất 1 ô) có tổng các phần tử lớn nhất và ghi tổng đó ra tệp CONGVIEN.OUT.',
      'Cố định hàng trên r1 và mở rộng hàng dưới r2, cộng dồn từng cột vào mảng 1 chiều col rồi áp dụng thuật toán Kadane trên col.',
      {
        file: 'CONGVIEN',
        io: [
          ['3 3\n1 -2 -1\n-8 3 4\n2 -1 2', '8'],
          ['2 2\n-5 -2\n-7 -4', '-2', 'Toàn bộ ô đều âm: phải chọn ít nhất 1 ô.'],
          ['1 4\n-1 5 -2 4', '7', 'Bảng chỉ có một hàng.'],
          ['3 1\n4\n-2\n5', '7', 'Bảng chỉ có một cột.'],
          ['1 1\n-5', '-5', 'Chỉ có một ô và là số âm.'],
          ['2 2\n1 2\n3 4', '10', 'Lấy cả công viên.'],
          ['3 3\n-1 -1 -1\n-1 9 -1\n-1 -1 -1', '9', 'Chỉ lấy một ô ở giữa.'],
          ['1 3\n5 -9 6', '6', 'Không nên nối hai phần qua số âm lớn.'],
          ['3 2\n-1 5\n-1 5\n9 -20', '10', 'Hình tốt nhất là hai ô theo chiều dọc.'],
          ['2 3\n5 -1 5\n5 -1 5', '18', 'Nên nối hai phần qua số âm nhỏ.'],
          ['1 2\n-1000000 1000000', '1000000', 'Hai số ở hai đầu giới hạn đứng cạnh nhau.'],
          ['2 2\n-1000000 -999999\n-1000000 -1000000', '-999999', 'Mọi số đều gần mức nhỏ nhất của đề.'],
        ],
        large: [[() => `120 120\n${bigMatrix()}`, '493', 'Bảng 120 x 120: dùng nén hàng kết hợp Kadane.']],
        sol: 'with open("CONGVIEN.INP") as f:\n    d = list(map(int, f.read().split()))\nn, m = d[0], d[1]\nmat = [d[2 + i * m:2 + (i + 1) * m] for i in range(n)]\nbest = mat[0][0]\nfor r1 in range(n):\n    col = [0] * m\n    for r2 in range(r1, n):\n        row = mat[r2]\n        cur = -10 ** 30\n        for j in range(m):\n            v = col[j] + row[j]\n            col[j] = v\n            cur = v if v > cur + v else cur + v\n            if cur > best:\n                best = cur\nwith open("CONGVIEN.OUT", "w") as f:\n    print(best, file=f)',
        hints: [
          'Đặt cur khởi đầu rất nhỏ mỗi khi bắt đầu cặp hàng (r1, r2) và best = mat[0][0] để xử lí đúng bảng toàn số âm.',
          'Với từng cột j: nếu cur < 0 thì bắt đầu đoạn mới tại v, ngược lại cộng dồn cur + v.',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b23-60',
      'Chia đôi gặp nhau ở giữa (Meet in the Middle)',
      'TAPCON: Đếm tập con có tổng trong đoạn',
      'Tệp TAPCON.INP: dòng đầu gồm n, l, r (1 <= n <= 30, -10 ** 12 <= l <= r <= 10 ** 12). Dòng hai gồm n số nguyên (-10 ** 9 <= a[i] <= 10 ** 9). Đếm số tập con (kể cả tập rỗng có tổng bằng 0) có tổng phần tử thuộc đoạn [l, r] và ghi ra tệp TAPCON.OUT.',
      '2 ** 30 quá lớn để duyệt trực tiếp. Chia dãy thành hai nửa độ dài n // 2 và n - n // 2, sinh tất cả tổng tập con của mỗi nửa, sắp xếp nửa phải rồi dùng bisect để đếm.',
      {
        file: 'TAPCON',
        io: [
          ['3 1 3\n1 2 3', '4'],
          ['3 0 0\n-1 1 2', '2', 'Tập rỗng cũng có tổng bằng 0 và {-1, 1} cũng có tổng bằng 0.'],
          ['2 -5 -1\n1 2', '0', 'Không có tập con nào có tổng âm.'],
          ['4 0 2\n0 0 1 -1', '12', 'Có nhiều phần tử bằng 0 làm số tập con tăng gấp bội.'],
          ['1 0 0\n5', '1', 'Chỉ có tập rỗng có tổng bằng 0.'],
          ['1 5 5\n5', '1', 'l và r bằng nhau và vừa đúng tổng.'],
          ['1 1 4\n5', '0', 'Không có tập con nào.'],
          ['2 -100 100\n0 0', '4', 'Các số bằng 0 vẫn là hai phần tử khác nhau.'],
          ['3 -3 -1\n-1 -1 -1', '7', 'Chỉ có số âm, không tính tập rỗng.'],
          ['2 -1000000000000 1000000000000\n1000000000 -1000000000', '4', 'Đoạn rất rộng nên đếm hết.'],
          ['2 -1000000000000 1000000000000\n-1000000000 1000000000', '4', 'l và r ở hai đầu giới hạn: mọi tập con đều được tính.'],
          ['3 -15 -4\n0 -3 -8', '4', 'Cả l và r đều âm, trong dãy có số 0.'],
        ],
        large: [[() => `30 -2 2\n${bigMitmArr()}`, '335252224', '30 phần tử: chia làm hai nửa 15 phần tử rồi ghép bằng tìm kiếm nhị phân.']],
        sol: 'from bisect import bisect_left, bisect_right\n\nwith open("TAPCON.INP") as f:\n    d = list(map(int, f.read().split()))\nn, l, r = d[0], d[1], d[2]\na = d[3:3 + n]\n\ndef sinh_tong(mang):\n    ds = [0]\n    for x in mang:\n        ds.extend(s + x for s in ds[:])\n    return ds\n\ngiua = n // 2\ntrai = sinh_tong(a[:giua])\nphai = sinh_tong(a[giua:])\nphai.sort()\ndem = 0\nfor x in trai:\n    dem += bisect_right(phai, r - x) - bisect_left(phai, l - x)\nwith open("TAPCON.OUT", "w") as f:\n    print(dem, file=f)',
        hints: [
          'Hàm sinh_tong bắt đầu từ [0] (tập rỗng); mỗi phần tử x nhân đôi danh sách bằng cách cộng thêm x vào mọi tổng cũ.',
          'Với mỗi tổng x ở nửa trái, cần đếm số y ở nửa phải thỏa l - x <= y <= r - x bằng bisect_right - bisect_left.',
        ],
        mustUse: ['for', 'import'],
      },
    ),
  ]),
];
