// Bài trong các bộ đề thật được PyHero chấm tự động (mục Đội tuyển).
// Đề là bản viết ngắn bằng lời của PyHero, không chép đề gốc. Test, lời giải mẫu và gợi ý cũng do PyHero tự soạn,
// dữ liệu nhỏ hơn đề gốc để Python chạy kịp trên trình duyệt.
import type { CodeBossExercise, ExerciseLevel } from '../../types/curriculum.ts';
import { lines, rng, seq } from '../curriculum/bigData.ts';
import { level, prog, type LargeTestSpec, type TestSpec } from '../curriculum/build.ts';
import { VNOI_GRADED } from '../vnoi/graded.ts';

export interface RealGradedItem {
  /** Mã bộ đề trong REAL_CONTEST_SETS */
  setId: string;
  /** Mã bài trên VNOI */
  code: string;
  item: CodeBossExercise;
}

interface RealSpec {
  /** Đề bài viết bằng lời của PyHero, đủ để làm bài mà không cần xem đề gốc */
  de: string;
  /** Tóm tắt định dạng vào ra, viết lại bằng lời của PyHero */
  format: string[];
  io: TestSpec[];
  large?: LargeTestSpec[];
  sol: string;
  hints: string[];
  /** Vào ra bằng tệp như đề gốc: CAU1 nghĩa là CAU1.INP và CAU1.OUT */
  file?: string;
}

function fileNote(file?: string): string {
  return file ? `\nChương trình đọc tệp ${file}.INP và ghi kết quả ra tệp ${file}.OUT.` : '';
}

function fileStarter(file: string): string {
  return `# Đọc dữ liệu từ tệp ${file}.INP, ghi kết quả ra tệp ${file}.OUT\n`;
}

function real(
  id: string,
  code: string,
  title: string,
  lv: ExerciseLevel,
  concept: string,
  why: string,
  spec: RealSpec,
): RealGradedItem {
  const prompt = `${spec.de}${fileNote(spec.file)}`;
  const [item] = level(lv, [
    prog(id, concept, title, prompt, why, {
      io: spec.io,
      large: spec.large,
      reqs: spec.format,
      sol: spec.sol,
      hints: spec.hints,
      file: spec.file,
      start: spec.file ? fileStarter(spec.file) : undefined,
    }),
  ]);
  return { setId: id.split('-')[1], code, item };
}

/** Bài đã có trong kho (đọc bàn phím), dùng lại cho bộ đề thật với vào ra bằng tệp như đề gốc */
function fromBank(id: string, code: string, title: string, bankId: string, file: string, de: string, sol: string): RealGradedItem {
  const src = VNOI_GRADED.find((v) => v.item.id === bankId);
  if (!src) throw new Error(`Không thấy bài ${bankId} trong VNOI_GRADED`);
  const prompt = `${de}${fileNote(file)}`;
  const item: CodeBossExercise = {
    ...src.item,
    id,
    title,
    prompt,
    ioFile: file,
    starterCode: fileStarter(file),
    solutionCode: sol,
  };
  return { setId: id.split('-')[1], code, item };
}

/** Kiểm tra số nguyên tố Miller–Rabin, đúng với mọi n < 3,2 tỉ */
const MR = String.raw`def la_nt(n):
    if n < 2:
        return False
    for p in (2, 3, 5, 7, 11, 13):
        if n % p == 0:
            return n == p
    d, s = n - 1, 0
    while d % 2 == 0:
        d //= 2
        s += 1
    for a in (2, 3, 5, 7):
        x = pow(a, d, n)
        if x == 1 or x == n - 1:
            continue
        for _ in range(s - 1):
            x = x * x % n
            if x == n - 1:
                break
        else:
            return False
    return True
`;

/** Các số nguyên tố cắt phải dưới 10^6 (bỏ dần chữ số bên phải vẫn là số nguyên tố) */
const RIGHT_TRUNC = [
  2, 3, 5, 7, 23, 29, 31, 37, 53, 59, 71, 73, 79, 233, 239, 293, 311, 313, 317, 373, 379, 593, 599, 719, 733, 739, 797,
  2333, 2339, 2393, 2399, 2939, 3119, 3137, 3733, 3739, 3793, 3797, 5939, 7193, 7331, 7333, 7393, 23333, 23339, 23399,
  23993, 29399, 31193, 31379, 37337, 37339, 37397, 59393, 59399, 71933, 73331, 73939, 233993, 239933, 293999, 373379,
  373393, 593933, 593993, 719333, 739391, 739393, 739397, 739399,
];

export const REAL_GRADED: RealGradedItem[] = [
  // ===== HSG THPT Hải Phòng 2021 (bài 1 dùng lại b7-61) =====
  real('dt-hp21-b', 'hp_thpt_21_b', 'HSG THPT Hải Phòng 2021 - Bài 2', 4, 'Sàng, kiểm tra nguyên tố và mảng cộng dồn', 'Mỗi số chỉ cần xét một lần (nhớ kết quả), rồi mảng cộng dồn trả lời mỗi câu hỏi đoạn [u, v] trong O(1).', {
    de: 'Cho dãy N số nguyên dương và T câu hỏi. Mỗi câu hỏi cho hai vị trí u, v (u ≤ v): từ vị trí u tới vị trí v có bao nhiêu số thỏa cả ba điều kiện sau?\n• Là số nguyên tố.\n• Xóa dần từng chữ số ở bên phải, các số còn lại đều là số nguyên tố. Ví dụ 313 → 31 → 3.\n• Viết thêm được một chữ số vào bên phải để lại được một số nguyên tố.',
    format: [
      'Vào: N; dòng hai là N số; dòng ba là T; T dòng sau, mỗi dòng hai số u, v.',
      'Ra: T dòng, mỗi dòng là số lượng số thỏa ba điều kiện của đề trong đoạn a[u..v].',
      'Dữ liệu PyHero: a_i ≤ 10^6, N ≤ 50000, T ≤ 600.',
    ],
    io: [
      ['6\n7 11 53 59 100 313\n3\n1 6\n2 3\n4 6', '3\n0\n2'],
      ['3\n2 3 5\n1\n1 3', '3'],
      ['2\n1 4\n1\n1 2', '0', 'Số 1 không phải số nguyên tố.'],
      ['4\n739391 7393 1000000 999983\n2\n1 4\n2 3', '2\n1', 'Số lớn: thêm một chữ số bên phải có thể vượt 10^6.'],
      ['4\n23 29 31 37\n2\n1 4\n2 2', '4\n1', 'Các số nguyên tố có hai chữ số.'],
      ['3\n5 5 5\n2\n1 3\n2 2', '3\n1', 'Có số lặp lại trong dãy.'],
      ['1\n317\n1\n1 1\n', '0', 'Số này chỉ thiếu một trong ba điều kiện của đề.'],
      ['3\n5 37 360\n2\n1 3\n3 3\n', '2\n0', 'Số cuối cùng không phải là số nguyên tố.'],
    ],
    large: [[() => {
      const r = rng(211);
      const n = 50000;
      const a = Array.from({ length: n }, () => (r(2) ? RIGHT_TRUNC[r(RIGHT_TRUNC.length)] : r(1000000) + 1));
      const q = Array.from({ length: 600 }, () => {
        const u = r(n) + 1;
        const v = u + r(n - u + 1);
        return `${u} ${v}`;
      });
      return `${n}\n${a.join(' ')}\n600\n${q.join('\n')}`;
    }, '104\n14529\n6716\n6400\n4499\n1438\n1068\n1360\n2162\n5537\n3244\n10395\n1480\n459\n7724\n6457\n5434\n7132\n8027\n15293\n6207\n64\n9243\n7436\n2010\n1795\n7793\n2947\n3820\n1257\n1237\n3348\n12676\n10002\n3777\n4311\n7855\n314\n568\n4617\n2000\n2804\n129\n8184\n501\n5014\n5946\n5797\n3671\n2811\n9477\n2149\n5383\n2051\n215\n1556\n4941\n7904\n11652\n5327\n12\n1133\n4417\n24\n12463\n5306\n6694\n16574\n1\n2153\n15947\n9228\n95\n11311\n14616\n913\n5606\n68\n4823\n2934\n796\n10924\n14937\n7192\n1000\n7137\n4053\n4275\n3844\n10610\n10396\n174\n2503\n2264\n3107\n9950\n225\n6012\n13369\n1257\n6245\n5594\n7105\n4\n8775\n354\n582\n4541\n3903\n2067\n3861\n13352\n428\n6642\n3618\n4652\n6502\n12970\n2754\n7474\n1060\n5914\n1313\n1501\n6118\n971\n102\n820\n228\n1063\n157\n16307\n982\n689\n1207\n7578\n5817\n13050\n6865\n4907\n679\n1066\n12994\n2428\n579\n15281\n1007\n5241\n4633\n585\n9622\n1391\n14376\n6871\n6884\n1037\n13515\n6550\n6251\n1332\n511\n279\n6746\n1574\n339\n4516\n687\n4315\n9538\n10477\n3105\n6161\n1681\n98\n3769\n393\n389\n1455\n6750\n40\n9811\n4529\n5730\n10595\n1805\n6523\n4236\n4846\n12383\n1275\n11456\n5812\n5604\n6082\n2012\n103\n8442\n7260\n1257\n1248\n157\n2493\n2859\n16224\n13030\n263\n69\n4972\n2969\n2684\n5714\n5857\n14694\n14760\n12463\n83\n8936\n603\n10265\n13732\n5169\n498\n2213\n3718\n5080\n3471\n9123\n298\n6999\n5567\n412\n5876\n783\n2465\n1633\n2572\n6617\n1015\n4868\n461\n7673\n3451\n1994\n3880\n1218\n12625\n4\n2086\n14497\n441\n6879\n268\n362\n3251\n2235\n5575\n212\n4222\n1027\n4972\n2384\n3817\n8878\n523\n12818\n4860\n10321\n82\n3979\n572\n7593\n2292\n1634\n9916\n2705\n6978\n2342\n3634\n3251\n833\n13270\n16103\n1461\n6061\n8938\n9200\n9720\n8858\n9718\n1183\n6666\n2715\n61\n2811\n2960\n8106\n785\n12\n1334\n2625\n1111\n7617\n2991\n11955\n5043\n6505\n5331\n17399\n13758\n754\n2623\n5047\n197\n3043\n2001\n354\n10287\n103\n2564\n3736\n1336\n5260\n2757\n8489\n6655\n3115\n4533\n4805\n6850\n774\n4320\n2772\n2338\n9690\n522\n1081\n2770\n440\n8054\n480\n6877\n4449\n6319\n915\n8558\n4185\n5675\n1316\n514\n1830\n954\n15638\n10032\n7590\n14118\n1627\n8247\n9878\n3284\n2888\n94\n2143\n8670\n8797\n426\n709\n4860\n666\n6829\n780\n253\n4440\n5681\n60\n2602\n1151\n351\n1179\n5213\n3756\n11724\n4693\n1413\n1960\n6169\n1271\n6380\n791\n3734\n4922\n7104\n1250\n4471\n4230\n14112\n3253\n1776\n189\n1152\n6107\n1519\n3544\n1925\n2107\n3267\n945\n735\n5026\n6263\n7069\n14926\n5963\n102\n918\n2971\n6418\n1152\n5301\n1206\n12899\n3379\n9379\n820\n2492\n5096\n3432\n8123\n2249\n6246\n12639\n7544\n2795\n2306\n2107\n4275\n2212\n2095\n10793\n6493\n2218\n5452\n11163\n5996\n2587\n4778\n364\n8048\n10738\n15405\n13520\n1638\n7635\n11384\n854\n9127\n1610\n624\n14096\n4581\n7212\n7245\n3163\n498\n247\n3289\n1885\n8113\n3157\n827\n14385\n7951\n884\n15688\n465\n12265\n5115\n7423\n9202\n6364\n4775\n7660\n1254\n1874\n4623\n2890\n1124\n1832\n3559\n834\n103\n9892\n7135\n4373\n12191\n670\n6978\n471\n5920\n4839\n3868\n1665\n3685\n12775\n7147\n8278\n2833\n132\n1380\n2480\n5366\n3962\n4172\n1403\n1691\n1123\n1478\n6955\n9480\n444\n7140\n16509\n11359\n3482\n8870\n1901\n1014\n12212\n9621\n3570\n6903\n2971\n9478\n2520\n9303\n604\n2138\n7262\n842\n6715\n2717\n8532\n217\n7991\n632\n2113\n9170\n2612\n10863\n788\n7241\n2636\n5987\n807\n7333\n3332\n339\n9763\n3040\n12147\n67\n59\n381\n2095\n8099\n1945\n13490\n3158\n1566\n4637\n7513\n197\n610\n2919\n3024\n648\n8695\n1045\n70\n3832\n1391\n1454\n236\n2289\n9102\n9372\n2380\n3005\n1220\n758\n7906\n584\n13485\n171\n1557\n6499\n9279\n10665\n3846\n1679\n6997', '50000 số và 600 câu hỏi: đếm lại từng đoạn sẽ chậm.']],
    sol: `import sys

${MR}
data = sys.stdin.read().split()
n = int(data[0])
a = list(map(int, data[1:1 + n]))
t = int(data[1 + n])
nho = {}


def tiem_nang(x):
    if x not in nho:
        ok = la_nt(x)
        y = x // 10
        while ok and y > 0:
            ok = la_nt(y)
            y //= 10
        nho[x] = ok and any(la_nt(10 * x + c) for c in range(10))
    return nho[x]


dem = [0] * (n + 1)
for i in range(n):
    dem[i + 1] = dem[i] + tiem_nang(a[i])
kq = []
for k in range(t):
    u, v = int(data[2 + n + 2 * k]), int(data[3 + n + 2 * k])
    kq.append(dem[v] - dem[u - 1])
print("\\n".join(map(str, kq)))`,
    hints: [
      'Viết hàm kiểm tra một số có thỏa cả ba điều kiện, nhớ kết quả trong từ điển để không tính lại số đã gặp.',
      'Lập mảng cộng dồn dem[i] = số lượng số thỏa trong a[1..i]; câu hỏi (u, v) có đáp án dem[v] - dem[u - 1].',
      'Thêm chữ số bên phải cho số tới 10^7, nên cần cách kiểm tra nguyên tố nhanh cho số lớn hơn giới hạn sàng.',
    ],
  }),
  real('dt-hp21-c', 'hp_thpt_21_c', 'HSG THPT Hải Phòng 2021 - Bài 3', 4, 'Tìm cặp có tổng cho trước bằng từ điển', 'a_p + a_q = 2k nên với mỗi p chỉ cần biết giá trị 2k - a_p có ở chỉ số nào khác; từ điển trả lời việc đó ngay.', {
    de: 'Cho dãy n số nguyên và số k. Tìm hai vị trí khác nhau p, q sao cho trung bình cộng của hai số ở đó đúng bằng k, tức là (a_p + a_q) / 2 = k.',
    format: [
      'Vào: dòng một là n và k; dòng hai là n số nguyên.',
      'Ra: hai chỉ số p, q, hoặc "0 0" nếu không có.',
      'PyHero chấm bằng so khớp nên quy định thêm: in cặp có p < q, p nhỏ nhất, nếu nhiều cặp cùng p thì q nhỏ nhất.',
    ],
    io: [
      ['5 3\n1 4 5 2 7', '1 3'],
      ['4 10\n1 2 3 4', '0 0'],
      ['2 0\n-5 5', '1 2', 'Có số âm.'],
      ['4 3\n3 3 3 3', '1 2', 'Mọi số bằng nhau.'],
      ['6 7\n10 1 4 13 7 7', '1 3', 'Nhiều cặp thỏa: chọn p nhỏ nhất, rồi q nhỏ nhất.'],
      ['2 1\n2 1\n', '0 0', 'Chỉ có hai số.'],
      ['3 -2\n-5 1 1', '1 2', 'Hai số giống nhau đều ghép được, lấy số đứng trước.'],
      ['5 4\n9 8 1 0 4', '2 4', 'Số đầu tiên không ghép được với số nào.'],
      ['3 5\n5 1 5', '1 3', 'Hai số bằng k nằm cách nhau.'],
      ['2 3\n1 3\n', '0 0', 'Có một số bằng k nhưng đứng một mình.'],
    ],
    large: [
      [() => {
        const r = rng(223);
        const n = 100000;
        const a = Array.from({ length: n }, () => r(2000000001) - 1000000000);
        if ((a[n - 2] + a[n - 1]) % 2 !== 0) a[n - 1] += a[n - 1] < 1000000000 ? 1 : -1;
        return `${n} ${(a[n - 2] + a[n - 1]) / 2}\n${a.join(' ')}`;
      }, '7865 55597', '100000 số: thử mọi cặp sẽ quá chậm.'],
      [() => {
        const r = rng(227);
        const n = 100000;
        return `${n} 123456\n${seq(n, () => 4 * r(400000000) + 1)}`;
      }, '0 0', 'Không có cặp nào.'],
    ],
    sol: `import sys
from bisect import bisect_right

data = sys.stdin.read().split()
n, k = int(data[0]), int(data[1])
a = list(map(int, data[2:2 + n]))
vi_tri = {}
for i, x in enumerate(a):
    vi_tri.setdefault(x, []).append(i)
kq = "0 0"
for p in range(n):
    ds = vi_tri.get(2 * k - a[p])
    if ds:
        j = bisect_right(ds, p)
        if j < len(ds):
            kq = f"{p + 1} {ds[j] + 1}"
            break
print(kq)`,
    hints: [
      'Điều kiện (a_p + a_q) / 2 = k tương đương a_p + a_q = 2k, không cần chia số thực.',
      'Lưu các chỉ số của từng giá trị vào từ điển. Với mỗi p theo thứ tự tăng, tìm chỉ số q > p nhỏ nhất có giá trị 2k - a_p.',
    ],
  }),

  // ===== HSG THPT Hải Phòng 2022 =====
  real('dt-hp22-a', 'hp_thpt_22_a', 'HSG THPT Hải Phòng 2022 - Bài 1', 1, 'Đếm xâu con', 'Phương thức count của xâu đếm số lần một xâu con xuất hiện.', {
    de: 'Cho một xâu chữ thường. Đếm số lần đoạn ký tự virus xuất hiện trong xâu.',
    format: ['Vào: một xâu chữ thường, dài không quá 250.', 'Ra: số lần xuất hiện đoạn ký tự của đề trong xâu.'],
    io: [
      ['xvirusvirusx', '2'],
      ['virvirus', '1'],
      ['virusvirusvirus', '3', 'Các lần xuất hiện nối liền nhau.'],
      ['abc', '0', 'Không xuất hiện lần nào.'],
      ['viruvirusviru', '1', 'Có đoạn gần giống nhưng thiếu chữ.'],
      ['virus', '1', 'Xâu đúng bằng đoạn cần đếm.'],
      ['v', '0', 'Xâu ngắn hơn đoạn cần đếm.'],
      ['vivirusrus', '1', 'Chỉ đếm trong xâu ban đầu.'],
      ['virusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirusvirus', '50', 'Xâu dài nhất có thể.'],
      ['vvirusvirrus', '1', 'Có đoạn gần giống ở cuối.'],
    ],
    sol: 'print(input().strip().count("virus"))',
    hints: ['Xâu có phương thức count(x) đếm số lần x xuất hiện.', 'Đọc xâu bằng input().strip() rồi in s.count("virus").'],
  }),
  real('dt-hp22-b', 'hp_thpt_22_b', 'HSG THPT Hải Phòng 2022 - Bài 2', 4, 'Sắp xếp với phép so sánh tự định nghĩa', 'Số x đứng trước y khi xâu x + y lớn hơn y + x. Sắp xếp theo phép so sánh đó rồi ghép lại là được số lớn nhất.', {
    de: 'Cho n số nguyên dương nhỏ hơn 100. Viết tất cả các số đó liền nhau theo một thứ tự nào đó để được một số mới. Tìm số mới lớn nhất.',
    format: ['Vào: n; dòng hai là n số nguyên dương nhỏ hơn 100.', 'Ra: số lớn nhất ghép được từ các số theo một thứ tự nào đó.'],
    io: [
      ['3\n9 91 5', '9915'],
      ['2\n8 89', '898'],
      ['1\n7', '7', 'Chỉ có một số.'],
      ['4\n10 2 30 3', '330210', 'Số có chữ số 0.'],
      ['5\n99 9 98 89 8', '99998898', 'Nhiều số có chung chữ số đầu.'],
      ['3\n9 99 9', '9999', 'Các số chỉ gồm chữ số 9.'],
      ['2\n10 1', '110', 'Số 1 và số 10.'],
      ['3\n1 1 1', '111', 'Các số bằng nhau.'],
      ['4\n90 9 99 89', '9999089', 'Có nhiều số bắt đầu bằng 9.'],
      ['2\n1 4\n', '41', 'Hai số có một chữ số, số nhỏ đứng trước.'],
    ],
    large: [[() => {
      const r = rng(229);
      return `2000\n${seq(2000, () => r(99) + 1)}`;
    }, '999999999999999999999999999999999999999999999999999898989898989898989898989898989898989898989898979797979797979797979796969696969696969696969696969696969696969695959595959595959595959595959595959595959595959595949494949494949494949494949494949494939393939393939393939393939393939392929292929292929292929292929292919191919191919191919191919191919090909090909090909090909090909090909090908989898989898989898989898989898989898989898989898888888888888888888888888888888888888888888888888888888888888888888888878787878787878787878787878787878787878786868686868686868686868686868686868686868686868686858585858585858585858585858585858585858585858584848484848484848484848484848484848484848484848483838383838383838383838383838383838383838383838383828282828282828282828282828282828181818181818181818181818181808080808080808080807979797979797979797979797979797979797979797878787878787878787878787878787878787777777777777777777777777777777777777777777777777777777777777767676767676767676767676767676767676767676767676757575757575757575757575757575757575757474747474747474747474747474747474747474747373737373737373737373737373737373737272727272727272727272727272727272727272727272717171717171717171717171717171717070707070707070707070707070707070707070696969696969696969696969696969696969696868686868686868686868686868686868686868686868686767676767676767676767676766666666666666666666666666666666666666666666666666666666666666666665656565656565656565656565656565656464646464646464646464646464646464646464646464646464646464636363636363636363636363636363636262626262626262626262626262626161616161616161616161616161616161616161616160606060606060606060606060606060595959595959595959595959595959595958585858585858585858585858585858585858575757575757575757575757575757575757575757575757575656565656565656565656565656565656565656565656565656555555555555555555555555555555555555555555555555555555454545454545454545454545454535353535353535353535353535353535353535353525252525252525252525252525252525252525252525151515151515151515151515151515151515151515050505050505050505050505050505050504949494949494949494949494949494949494949494948484848484848484848484848484848484848484848484747474747474747474747474747474747474747474747464646464646464646464646464646464646464646464646464545454545454545454545454545454545454545454545454444444444444444444444444444444444444444444444444444444443434343434343434343434343434343434343434343434343424242424242424242424242424242424242424242424241414141414141414141414141414141414141414141414140404040404040404040404040404040393939393939393939393939393939393939383838383838383838383838383837373737373737373737373737373636363636363636363636363636363635353535353535353535353535353535353535353535353535353534343434343434343434343434343434343434343433333333333333333333333333333333333333333333333333333333333333323232323232323232323232323232313131313131313131313131313131303030303030303030303030303030303030303030302929292929292929292929292929292929292928282828282828282828282828282828282827272727272727272727272727272626262626262626262626262626262626262626262626262626262626262626252525252525252525252525252525252525252524242424242424242424242424242323232323232323232323232323232323232323232323232323232323222222222222222222222222222222222222222222222222222222222222222222222222222222222121212121212121212121212121212121212121212121212120202020202020202020202020202020202020202020202020202020191919191919191919191919191919191919191919191919191919191919181818181818181818181818181818181818171717171717171717171717171717171717171717161616161616161616161616161616161515151515151515151515151515151515141414141414141414141414141413131313131313131313131313131313131313131312121212121212121212121212121212121211111111111111111111111111111111111111111111111111111010101010101010101010101010101010101010101010101010101010', '2000 số.']],
    sol: `import sys
from functools import cmp_to_key


def so_sanh(x, y):
    if x + y > y + x:
        return -1
    if x + y < y + x:
        return 1
    return 0


data = sys.stdin.read().split()
n = int(data[0])
a = sorted(data[1:1 + n], key=cmp_to_key(so_sanh))
print("".join(a))`,
    hints: [
      'Sắp xếp giảm dần theo giá trị số chưa đúng: 9 phải đứng trước 91.',
      'Giữ các số dạng xâu. x đứng trước y khi x + y > y + x. Dùng functools.cmp_to_key để sắp xếp theo phép so sánh này.',
    ],
  }),
  real('dt-hp22-c', 'hp_thpt_22_c', 'HSG THPT Hải Phòng 2022 - Bài 3', 4, 'Tìm kiếm nhị phân trên đáp án', 'Số trứng có được tới giây t tăng dần theo t, nên tìm t nhỏ nhất bằng tìm kiếm nhị phân thay vì thử từng giây.', {
    de: 'Trại có n con gà. Con gà thứ i đẻ quả trứng đầu tiên ở giây thứ p_i, sau đó cứ mỗi t_i giây lại đẻ thêm một quả. Tìm số giây ít nhất để cả trại có ít nhất x quả trứng.',
    format: ['Vào: dòng một là n và x; n dòng sau, mỗi dòng p_i và t_i.', 'Ra: số giây ít nhất để có ít nhất x quả trứng.', 'Dữ liệu PyHero: n ≤ 20, x ≤ 10^15.'],
    io: [
      ['1 4\n3 2', '9'],
      ['2 5\n1 3\n2 2', '6'],
      ['1 1000000000000000\n500 500', '500000000000000000', 'x rất lớn: thử từng giây sẽ không kịp.'],
      ['3 1\n7 1\n5 9\n6 2', '5', 'Chỉ cần một quả.'],
      ['2 3\n1 2\n5 1\n', '5', 'Hai con gà có tốc độ rất khác nhau.'],
      ['2 4\n1 1\n1 1', '2', 'Hai con gà giống nhau.'],
      ['1 1\n7 3', '7', 'Chỉ cần một quả.'],
      ['2 5\n10 1\n1 100', '13', 'Con đẻ muộn lại đẻ nhanh hơn.'],
      ['2 8\n5 3\n2 8\n', '18', 'Hai con gà có chu kì khác nhau, cần tám quả.'],
    ],
    large: [[() => {
      const r = rng(233);
      return `20 987654321012345\n${lines(20, () => `${r(500) + 1} ${r(500) + 1}`)}`;
    }, '7407976451761197', '20 con gà, x gần 10^15.']],
    sol: `import sys

data = list(map(int, sys.stdin.read().split()))
n, x = data[0], data[1]
ga = [(data[2 + 2 * i], data[3 + 2 * i]) for i in range(n)]


def so_trung(t):
    return sum((t - p) // d + 1 for p, d in ga if t >= p)


lo, hi = 0, min(p for p, _ in ga) + x * max(d for _, d in ga)
while lo < hi:
    mid = (lo + hi) // 2
    if so_trung(mid) >= x:
        hi = mid
    else:
        lo = mid + 1
print(lo)`,
    hints: [
      'Tới giây t, con gà đẻ đầu tiên ở giây p với chu kì d có (t - p) // d + 1 quả nếu t ≥ p.',
      'Hàm số trứng theo t không giảm. Tìm kiếm nhị phân t nhỏ nhất có số trứng ≥ x.',
    ],
  }),

  // ===== HSG THPT Hải Phòng 2023 =====
  real('dt-hp23-a', 'hp_thpt_23_a', 'HSG THPT Hải Phòng 2023 - Bài 1', 2, 'Đếm ước tới căn bậc hai', 'Ước đi theo cặp d và N // d, nên chỉ cần duyệt d tới căn bậc hai của N.', {
    de: 'Cho số nguyên dương N. Đếm số ước dương của N.',
    format: ['Vào: một số nguyên dương N (N ≤ 10^9).', 'Ra: số ước dương của N.'],
    io: [
      ['12', '6'],
      ['1', '1'],
      ['997', '2', 'Số nguyên tố.'],
      ['1000000000', '100', 'N lớn nhất: duyệt tới N sẽ quá chậm.'],
      ['735134400', '1344', 'Số có rất nhiều ước.'],
      ['999999937', '2', 'Số nguyên tố lớn.'],
      ['2', '2', 'Số nguyên tố nhỏ nhất.'],
      ['36', '9', 'Số chính phương nhỏ.'],
      ['999950884', '27', 'Số chính phương: ước bằng căn bậc hai chỉ đếm một lần.'],
      ['4', '3', 'Bình phương của một số nguyên tố.'],
      ['6', '4', 'Số nhỏ có bốn ước.'],
    ],
    sol: `n = int(input())
dem = 0
d = 1
while d * d <= n:
    if n % d == 0:
        dem += 1 if d * d == n else 2
    d += 1
print(dem)`,
    hints: ['Duyệt d từ 1 trong khi d * d ≤ N.', 'Mỗi ước d cho thêm ước N // d. Khi d * d == N thì chỉ đếm một lần.'],
  }),
  real('dt-hp23-b', 'hp_thpt_23_b', 'HSG THPT Hải Phòng 2023 - Bài 2', 1, 'Duyệt ký tự của xâu', 'Phương thức isdigit cho biết một ký tự có phải chữ số.', {
    de: 'Cho một xâu gồm chữ thường và chữ số. Đếm xem trong xâu có bao nhiêu ký tự là chữ số.',
    format: ['Vào: một xâu gồm chữ thường và chữ số, dài không quá 250.', 'Ra: số ký tự chữ số trong xâu.'],
    io: [
      ['ab12c3', '3'],
      ['python', '0'],
      ['2023', '4', 'Toàn chữ số.'],
      ['a1'.repeat(125), '125', 'Xâu dài 250 ký tự.'],
      ['a', '0', 'Một ký tự chữ.'],
      ['7', '1', 'Một chữ số.'],
      ['0', '1', 'Chỉ có chữ số 0.'],
      ['0a9z', '2', 'Có chữ số nhỏ nhất và lớn nhất.'],
    ],
    sol: 'print(sum(1 for c in input() if c.isdigit()))',
    hints: ['Duyệt for c in s và đếm các ký tự có c.isdigit() đúng.'],
  }),
  real('dt-hp23-c', 'hp_thpt_23_c', 'HSG THPT Hải Phòng 2023 - Bài 3', 3, 'Mảng cộng dồn và kiểm tra nguyên tố', 'Tổng đoạn [u, v] bằng s[v] - s[u - 1] với s là mảng cộng dồn, không phải cộng lại từng đoạn.', {
    de: 'Cho dãy n số nguyên và m câu hỏi. Mỗi câu hỏi cho hai vị trí u, v (u ≤ v): tổng các số từ vị trí u tới vị trí v có phải là số nguyên tố không?',
    format: [
      'Vào: n và m; dòng hai là n số nguyên; m dòng sau, mỗi dòng u và v.',
      'Ra: m dòng, ghi 1 nếu tổng đoạn là số nguyên tố, ngược lại 0.',
      'Dữ liệu PyHero: n ≤ 1000, m ≤ 2000.',
    ],
    io: [
      ['4 3\n1 2 4 -3\n1 2\n2 3\n1 4', '1\n0\n0'],
      ['3 2\n-5 7 0\n1 2\n2 3', '1\n1'],
      ['1 1\n1\n1 1', '0', 'Số 1 không phải số nguyên tố.'],
      ['2 2\n-7 -2\n1 1\n1 2', '0\n0', 'Tổng âm không phải số nguyên tố.'],
      ['6 3\n-4 -5 -9 7 -9 5\n6 6\n5 6\n4 4\n', '1\n0\n1', 'Tổng đoạn là các số nguyên tố nhỏ 5 và 7.'],
      ['2 3\n4 5\n1 1\n2 2\n1 2', '0\n1\n0', 'Có tổng là hợp số chẵn và hợp số lẻ.'],
      ['2 2\n2 -2\n1 1\n1 2', '1\n0', 'Có tổng bằng 2 và tổng bằng 0.'],
      ['4 3\n13 -3 19 5\n1 3\n3 3\n2 2\n', '1\n1\n0', 'Có tổng là số nguyên tố lớn hơn 13 và tổng là số âm.'],
      ['1 1\n2047\n1 1', '0', 'Số 2047 = 23 × 89 không phải số nguyên tố.'],
      ['2 2\n17 294409\n1 1\n2 2', '1\n0', 'Số 17 là số nguyên tố, còn 294409 = 37 × 73 × 109 thì không.'],
    ],
    large: [[() => {
      const r = rng(239);
      const q = Array.from({ length: 2000 }, () => {
        const u = r(1000) + 1;
        return `${u} ${u + r(1001 - u)}`;
      });
      return `1000 2000\n${seq(1000, () => r(10101) - 100)}\n${q.join('\n')}`;
    }, '0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n1\n0\n1\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n1\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n1\n1\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n1\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n1\n0\n0\n1\n0\n1\n0\n0\n0\n0\n0\n1\n1\n0\n0\n1\n0\n0\n0\n0\n1\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n1\n0\n1\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n1\n0\n1\n0\n0\n0\n0\n1\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n1\n0\n1\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n1\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n1\n1\n0\n0\n0\n0\n1\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n1\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n1\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n1\n1\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n1\n1\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n1\n0\n1\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n1\n0\n0\n1\n1\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n1\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n0\n1', '2000 câu hỏi, tổng có thể tới cỡ 10^7.']],
    sol: `import sys

${MR}
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
s = [0] * (n + 1)
for i in range(n):
    s[i + 1] = s[i] + int(data[2 + i])
kq = []
for k in range(m):
    u, v = int(data[2 + n + 2 * k]), int(data[3 + n + 2 * k])
    kq.append("1" if la_nt(s[v] - s[u - 1]) else "0")
print("\\n".join(kq))`,
    hints: [
      'Lập mảng cộng dồn s[i] = a_1 + ... + a_i; tổng đoạn [u, v] là s[v] - s[u - 1].',
      'Tổng có thể âm hoặc bằng 0, 1: các số này không phải số nguyên tố.',
    ],
  }),
  real('dt-hp23-d', 'hp_thpt_23_d', 'HSG THPT Hải Phòng 2023 - Bài 4', 3, 'Tìm cặp chẵn lẻ bằng tập hợp', 'Lưu các số chẵn vào tập hợp; với mỗi số lẻ x chỉ cần hỏi k - x có trong tập hay không.', {
    de: 'Mỗi bộ test cho dãy N số nguyên dương và số k. Có thể lấy một số chẵn và một số lẻ trong dãy sao cho tổng của chúng đúng bằng k không? Ghi 1 nếu có, ghi 0 nếu không.',
    format: ['Vào: t; mỗi bộ test gồm dòng N, k và dòng N số nguyên dương.', 'Ra: một dòng gồm t ký tự 0 hoặc 1 viết liền nhau.'],
    io: [
      ['2\n3 7\n2 5 4\n2 4\n1 3', '10'],
      ['3\n1 3\n3\n2 5\n1 4\n4 9\n3 5 7 9', '010'],
      ['2\n2 3\n2 1\n2 3\n1 2', '11', 'Mỗi bộ có đúng một số chẵn và một số lẻ.'],
      ['2\n3 8\n2 4 6\n3 6\n1 3 5', '00', 'Toàn số chẵn hoặc toàn số lẻ.'],
      ['3\n3 30\n11 6 8\n2 17\n14 16\n1 34\n18\n', '000', 'Ba bộ test, có bộ chỉ có một số.'],
      ['2\n2 7\n3 3\n3 7\n7 2 5', '01', 'Test đầu chỉ có số lẻ.'],
      ['2\n2 10\n5 5\n2 10\n4 6', '00', 'Hai số cùng lẻ hoặc cùng chẵn.'],
      ['1\n3 5\n2 2 3', '1', 'Có số chẵn lặp lại.'],
    ],
    large: [[() => {
      const r = rng(241);
      const n = 100000;
      const tests: string[] = [];
      for (let t = 0; t < 5; t++) {
        const a = Array.from({ length: n }, () => r(1000000000) + 3);
        let k: number;
        if (t % 2 === 0) {
          const even = a.find((x) => x % 2 === 0) ?? 4;
          const odd = a.find((x) => x % 2 === 1) ?? 3;
          k = even + odd;
        } else {
          k = t === 1 ? 2 * (r(1000000) + 1) : 5;
        }
        tests.push(`${n} ${k}\n${a.join(' ')}`);
      }
      return `5\n${tests.join('\n')}`;
    }, '10101', '5 bộ test, mỗi bộ 100000 số.']],
    sol: `import sys

data = sys.stdin.read().split()
t = int(data[0])
pos = 1
kq = []
for _ in range(t):
    n, k = int(data[pos]), int(data[pos + 1])
    a = list(map(int, data[pos + 2:pos + 2 + n]))
    pos += 2 + n
    chan = {x for x in a if x % 2 == 0}
    kq.append("1" if any(k - x in chan for x in a if x % 2 == 1) else "0")
print("".join(kq))`,
    hints: [
      'Số chẵn cộng số lẻ luôn là số lẻ, nên k chẵn thì chắc chắn in 0.',
      'Đưa các số chẵn vào một set. Duyệt các số lẻ x, kiểm tra k - x có trong set.',
    ],
  }),

  // ===== HSG THPT TPHCM 2021 =====
  real('dt-hcm21-a', 'hcm_thpt_21_a', 'HSG THPT TPHCM 2021 - Số trang', 2, 'Mô phỏng bằng vòng lặp', 'Đếm dần số chữ số của từng trang, bắt đầu từ trang 4, tới khi đủ N.', {
    de: 'Một quyển sách đánh số trang bắt đầu từ 1, nhưng ba trang đầu không in số. Từ trang 4 trở đi, trang nào cũng in số của mình. Người ta đã in tất cả N chữ số. Hỏi quyển sách có bao nhiêu trang?',
    format: ['Vào: một số nguyên N (N ≤ 10000).', 'Ra: số trang của quyển sách.'],
    io: [
      ['6', '9'],
      ['20', '16'],
      ['186', '99', 'Trang cuối có hai chữ số.'],
      ['189', '100', 'Trang cuối có ba chữ số.'],
      ['9998', '2777', 'N gần giới hạn.'],
      ['1', '4', 'Chỉ có một trang được đánh số.'],
      ['8', '10', 'Trang cuối là trang 10.'],
      ['2', '5', 'Số chữ số rất ít.'],
      ['2886', '999', 'Trang cuối có ba chữ số.'],
      ['2890', '1000', 'Trang cuối có bốn chữ số.'],
    ],
    sol: `n = int(input())
trang, dem = 3, 0
while dem < n:
    trang += 1
    dem += len(str(trang))
print(trang)`,
    hints: ['Ba trang đầu không có số. Bắt đầu từ trang 4, cộng dần số chữ số của mỗi trang.', 'Dừng khi tổng số chữ số đạt N.'],
  }),
  real('dt-hcm21-b', 'hcm_thpt_21_b', 'HSG THPT TPHCM 2021 - Thay thế', 4, 'Tìm kiếm theo chiều rộng (BFS)', 'Mỗi số dư là một đỉnh, mỗi thao tác là một cạnh. BFS cho số thao tác ít nhất từ N tới R.', {
    de: 'Ban đầu có số N. Mỗi thao tác thay số X đang có bằng số dư khi chia cho P của một trong ba số X + A, X + B hoặc X + A + B. Tìm số thao tác ít nhất để nhận được số R. Luôn phải làm ít nhất một thao tác, kể cả khi N bằng R.',
    format: ['Vào: dòng một là N, P; dòng hai là A, B, R.', 'Ra: số thao tác ít nhất để được R, không được thì -1.', 'Dữ liệu PyHero: P ≤ 200000.'],
    io: [
      ['5 10\n3 4 1', '2'],
      ['4 6\n2 4 1', '-1'],
      ['100 7\n7 7 3', '-1', 'A và B chia hết cho P.'],
      ['1000000000 1000\n1 1000 999', '999', 'N lớn hơn P.'],
      ['47 8\n5 5 5\n', '3', 'A, B, R bằng nhau.'],
      ['9 10\n1 2 0', '1', 'Cộng xong thì quay về 0.'],
      ['1000000000 7\n3 5 0', '1', 'N rất lớn so với P.'],
      ['5 12\n4 6 8', '-1', 'Cộng bao nhiêu lần cũng không tới được R.'],
      ['6 5\n4 1 3\n', '2', 'N lớn hơn P, cần hai thao tác.'],
      ['987654321 200000\n1233 7 150000', '401', 'P lớn nhất.'],
      ['3 10\n1 2 3', '4', 'N bằng R nhưng vẫn phải làm ít nhất một thao tác.'],
    ],
    large: [
      ['123456789 199999\n1234 5678 777', '288', 'P gần 200000.'],
      ['500000000 100000\n4 6 77777', '-1', 'Chỉ đi được tới các số chẵn.'],
    ],
    sol: `from collections import deque

n, p = map(int, input().split())
a, b, r = map(int, input().split())
dist = [-1] * p
q = deque()
for v in {(n + a) % p, (n + b) % p, (n + a + b) % p}:
    dist[v] = 1
    q.append(v)
while q:
    u = q.popleft()
    for v in ((u + a) % p, (u + b) % p, (u + a + b) % p):
        if dist[v] == -1:
            dist[v] = dist[u] + 1
            q.append(v)
print(dist[r])`,
    hints: [
      'Sau thao tác đầu, số luôn nằm trong 0..P - 1. Coi mỗi số dư là một đỉnh có ba cạnh đi ra.',
      'Chạy BFS từ ba số nhận được sau thao tác đầu, khoảng cách tới R là đáp án; không tới được thì -1.',
    ],
  }),
  real('dt-hcm21-c', 'hcm_thpt_21_c', 'HSG THPT TPHCM 2021 - Tìm đường', 5, 'Hợp nhất tập hợp (DSU) theo cạnh tăng dần', 'Thêm các cạnh giữa hai ô kề theo độ lệch tăng dần; cạnh làm ô đầu và ô cuối liên thông là đáp án.', {
    de: 'Cho bảng độ cao gồm N hàng, N cột. Từ một ô được bước sang ô có chung cạnh; độ lệch của bước đó là chênh lệch độ cao giữa hai ô. Đi từ ô (1, 1) tới ô (N, N) sao cho độ lệch lớn nhất trên đường đi là nhỏ nhất. In độ lệch đó.',
    format: ['Vào: N; N dòng sau, mỗi dòng N số là độ cao.', 'Ra: độ lệch lớn nhất nhỏ nhất có thể trên đường từ (1, 1) tới (N, N).', 'Dữ liệu PyHero: N ≤ 150.'],
    io: [
      ['3\n1 2 3\n6 5 4\n7 8 9', '1'],
      ['2\n5 5\n5 5', '0'],
      ['2\n0 1000000\n1000000 0', '1000000', 'Mọi đường đều phải qua ô cao.'],
      ['4\n1 9 9 9\n2 9 1 2\n3 4 5 3\n9 9 9 4', '2', 'Đường tốt nhất đi vòng.'],
      ['5\n1 9 1 1 1\n1 9 1 9 1\n1 9 1 9 1\n1 9 1 9 1\n1 1 1 9 1', '0', 'Đường tốt nhất phải đi ngược lên trên.'],
      ['2\n1 5\n9 10', '5', 'Hai đường có độ lệch khác nhau.'],
      ['3\n0 4 0\n1 1 9\n1 3 18\n', '9', 'Ô cuối chênh lệch nhiều với cả hai ô kề.'],
      ['3\n1 14 8\n5 17 19\n20 9 20\n', '12', 'Các ô chênh lệch nhiều, có nhiều đường để so sánh.'],
    ],
    large: [[() => {
      const r = rng(251);
      const n = 150;
      return `${n}\n${lines(n, (i) => seq(n, (j) => (i * 3 + j * 5) * 20 + r(2000)))}`;
    }, '1786', 'Bảng 150 x 150.']],
    sol: `import sys

data = sys.stdin.read().split()
n = int(data[0])
h = list(map(int, data[1:1 + n * n]))
canh = []
for i in range(n):
    for j in range(n):
        u = i * n + j
        if j + 1 < n:
            canh.append((abs(h[u] - h[u + 1]), u, u + 1))
        if i + 1 < n:
            canh.append((abs(h[u] - h[u + n]), u, u + n))
canh.sort()
cha = list(range(n * n))


def goc(x):
    while cha[x] != x:
        cha[x] = cha[cha[x]]
        x = cha[x]
    return x


kq = 0
dich = n * n - 1
for w, u, v in canh:
    if goc(0) == goc(dich):
        break
    ru, rv = goc(u), goc(v)
    if ru != rv:
        cha[ru] = rv
        kq = w
print(kq)`,
    hints: [
      'Cách 1: tìm kiếm nhị phân độ lệch D, rồi BFS chỉ đi qua cạnh có độ lệch ≤ D.',
      'Cách 2: sắp xếp các cạnh theo độ lệch tăng dần, hợp nhất hai đầu cạnh (DSU) tới khi ô đầu và ô cuối chung một nhóm.',
    ],
  }),

  // ===== HSG THPT TPHCM 2022 =====
  real('dt-hcm22-a', 'hcm_thpt_22_a', 'HSG THPT TPHCM 2022 - Trội chéo', 3, 'Duyệt bảng hai chiều', 'Với mỗi hàng so phần tử trên đường chéo với tổng các phần tử còn lại: tổng cả hàng trừ phần tử chéo.', {
    de: 'Cho bảng n hàng, n cột gồm các số không âm. Xét từng hàng: so số nằm trên đường chéo chính với tổng các số còn lại của hàng. Nếu số trên đường chéo lớn hơn hẳn tổng đó thì gọi nó là phần tử trội.\nBảng được gọi là trội chéo khi ở mọi hàng, số trên đường chéo đều không nhỏ hơn tổng các số còn lại, và có ít nhất một phần tử trội. Bảng trội chéo thì in YES và số phần tử trội, ngược lại in NO.',
    format: ['Vào: n; n dòng sau, mỗi dòng n số.', 'Ra: YES và số phần tử trội trên dòng hai, hoặc NO.', 'Dữ liệu PyHero: n ≤ 400.'],
    io: [
      ['2\n3 1\n2 2', 'YES\n1'],
      ['2\n1 2\n0 5', 'NO'],
      ['2\n4 4\n4 4', 'NO', 'Không có phần tử nào lớn hơn hẳn.'],
      ['3\n0 0 0\n0 0 0\n0 0 0', 'NO', 'Bảng toàn số 0.'],
      ['3\n5 0 0\n0 7 0\n0 0 9', 'YES\n3', 'Ngoài đường chéo toàn số 0.'],
      ['3\n5 2 3\n1 4 3\n0 0 1', 'YES\n1', 'Hai hàng bằng nhau, chỉ hàng cuối lớn hơn hẳn.'],
      ['3\n9 1 1\n1 9 1\n5 5 9', 'NO', 'Chỉ hàng cuối không đạt.'],
      ['2\n3 2\n2 0\n', 'NO', 'Hàng cuối không đạt.'],
    ],
    large: [
      [() => {
        const r = rng(257);
        const n = 400;
        return `${n}\n${lines(n, (i) => {
          const row = Array.from({ length: n }, () => r(3));
          row[i] = 0;
          row[i] = row.reduce((s, x) => s + x, 0) + (i % 7 === 0 ? 1 : 0);
          return row.join(' ');
        })}`;
      }, 'YES\n58', 'Bảng 400 x 400.'],
      [() => {
        const r = rng(263);
        const n = 400;
        return `${n}\n${lines(n, (i) => {
          const row = Array.from({ length: n }, () => r(2));
          row[i] = 0;
          row[i] = row.reduce((s, x) => s + x, 0) + (i === 399 ? -1 : 1);
          return row.join(' ');
        })}`;
      }, 'NO', 'Chỉ hàng cuối không thỏa.'],
    ],
    sol: `import sys

data = sys.stdin.read().split()
n = int(data[0])
troi = 0
ok = True
for i in range(n):
    hang = list(map(int, data[1 + i * n:1 + (i + 1) * n]))
    khac = sum(hang) - hang[i]
    if hang[i] < khac:
        ok = False
        break
    if hang[i] > khac:
        troi += 1
if ok and troi > 0:
    print("YES")
    print(troi)
else:
    print("NO")`,
    hints: [
      'Với hàng i, tổng các phần tử khác = sum(hàng) - A[i][i].',
      'Cần mọi hàng có A[i][i] ≥ tổng khác, và ít nhất một hàng lớn hơn hẳn. Đếm số hàng lớn hơn hẳn.',
    ],
  }),
  real('dt-hcm22-b', 'hcm_thpt_22_b', 'HSG THPT TPHCM 2022 - Biến đổi gene', 5, 'Cây Fenwick: cộng đoạn, tính tổng đoạn', 'Hai cây Fenwick cho phép cộng một giá trị vào cả đoạn và tính tổng đoạn, mỗi việc chỉ mất O(log N).', {
    de: 'Đoạn gene có N vị trí, ban đầu vị trí nào cũng mang giá trị 0. Có Q truy vấn thuộc hai loại:\n• 1 L R K: cộng thêm vào mỗi vị trí từ L tới R số dư khi chia số Fibonacci thứ K cho 1007. Dãy Fibonacci là 1, 1, 2, 3, 5, 8…\n• 2 L R: tính tổng giá trị các vị trí từ L tới R (tổng này không lấy dư).',
    format: [
      'Vào: N và Q; Q dòng sau là truy vấn "1 L R K" hoặc "2 L R".',
      'Ra: kết quả các truy vấn loại 2, mỗi kết quả một dòng.',
      'Dữ liệu PyHero: N ≤ 100000, Q ≤ 8000.',
    ],
    io: [
      ['4 4\n1 1 3 1\n2 1 4\n1 2 4 5\n2 3 3', '3\n6'],
      ['3 3\n1 1 3 100\n2 1 3\n2 2 2', '2958\n986'],
      ['2 2\n1 1 2 1000000000000000000\n2 1 2', '1212', 'K rất lớn: không tính lần lượt từng số Fibonacci tới K.'],
      ['1 1\n2 1 1', '0', 'Chưa biến đổi lần nào.'],
      ['3 4\n1 1 1 1\n1 3 3 2\n2 1 1\n2 1 3', '1\n2', 'K bằng 1 và bằng 2.'],
      ['3 3\n1 1 2 17\n1 2 3 17\n2 2 2', '1180', 'Một vị trí được cộng hai lần.'],
      ['5 3\n1 2 4 7\n2 1 1\n2 5 5', '0\n0', 'Hỏi hai vị trí nằm ngoài đoạn đã cộng.'],
      ['7 3\n1 5 5 9\n2 2 7\n2 3 3\n', '34\n0', 'Cộng vào một vị trí rồi hỏi đoạn có và không có vị trí đó.'],
      ['6 1\n2 1 1\n', '0', 'Chưa cộng lần nào, hỏi vị trí đầu tiên.'],
    ],
    large: [[() => {
      const r = rng(269);
      const n = 100000;
      const qs: string[] = [];
      for (let i = 0; i < 8000; i++) {
        if (i % 20 === 19) {
          const l = r(n) + 1;
          qs.push(`2 ${l} ${l + r(n - l + 1)}`);
        } else {
          const l = r(n) + 1;
          qs.push(`1 ${l} ${Math.min(n, l + r(90))} ${r(1000000000) + 1}`);
        }
      }
      return `${n} 8000\n${qs.join('\n')}`;
    }, '255010\n2641\n332243\n399960\n142750\n642989\n270066\n0\n2087647\n1326946\n1396276\n57000\n1599992\n662820\n1138438\n1116395\n1053719\n1526042\n5326675\n131857\n1189632\n3311591\n838393\n4155364\n3253195\n492423\n144014\n616111\n412338\n144788\n1687211\n1053780\n598542\n5659565\n598386\n287613\n2722539\n6735482\n4121779\n1305971\n6486720\n4328913\n8248310\n1949320\n2689112\n2961817\n12486104\n6426675\n474161\n11601071\n2376954\n165192\n4547510\n72690\n1273554\n690013\n6695515\n2950901\n13617057\n424330\n19464487\n18009661\n2540062\n6492417\n133683\n14863552\n17704502\n177936\n187824\n1163659\n6210575\n2046254\n5254564\n7726621\n3364621\n3220227\n1090918\n21046921\n23871256\n4600698\n22875\n1598061\n7210705\n316102\n6669500\n481978\n556835\n1168021\n1274447\n12914106\n3601483\n17172235\n538876\n12832489\n1069551\n1795384\n8096976\n6649773\n18537096\n2050379\n852395\n16218112\n426892\n7666766\n7749715\n615939\n4256764\n6287486\n29621\n8066216\n32436118\n16642247\n2580095\n12397757\n19147145\n3239572\n20738704\n4242570\n11194433\n35393952\n17809725\n858853\n23087111\n7843054\n28351855\n1972775\n3927587\n18604549\n3143592\n571689\n12264826\n2129385\n2426407\n10400111\n947736\n12100027\n14569933\n19036809\n40047810\n15793663\n25693850\n14876548\n18033046\n21796406\n9064852\n18667589\n46851279\n3886873\n10761175\n4996359\n901598\n25064914\n283049\n15369667\n13789408\n31\n2062025\n28723157\n31564805\n2586062\n11668008\n5488887\n13880632\n2716232\n13251551\n15790191\n41173417\n2557859\n7720429\n12626065\n12643390\n3860149\n21777195\n18099888\n28054325\n31258298\n16209011\n23081754\n24897591\n18869733\n2070900\n17294338\n1659227\n37664495\n702767\n6520608\n10662306\n23501977\n43688161\n15872322\n804703\n29795266\n26685577\n2158748\n1548351\n11413784\n41156866\n29976318\n68036620\n6157330\n19724753\n9880\n58237220\n1238235\n53002010\n66130349\n12164922\n4300157\n12199897\n46999661\n83186\n11039969\n18184725\n13263327\n17644161\n29632386\n8121257\n3705132\n40128346\n71934112\n9177417\n27172217\n45983348\n14122255\n872385\n18394985\n50546536\n8207895\n11137773\n16398820\n13650357\n17636533\n26467907\n19604819\n11275980\n8166047\n16797252\n2872130\n34570120\n29413062\n45630955\n17273374\n3966357\n8978047\n6167166\n15658608\n15100375\n355857\n49778108\n18004125\n9328046\n16029693\n42936723\n18893690\n20427829\n70086980\n26252484\n1090856\n6804820\n20878502\n11544581\n29531914\n15937510\n13000167\n22029136\n2817401\n4234091\n10825299\n12936146\n3600806\n8707171\n2215346\n1851043\n18535926\n43895844\n46601740\n5049764\n73156955\n288168\n14276299\n1569510\n9463557\n14370162\n16254982\n25455385\n68594594\n3637441\n1632783\n55946886\n38906722\n10030799\n80506639\n13542602\n12008146\n2002136\n5225315\n42709829\n18156119\n23164029\n45579480\n13001922\n67812373\n31163199\n10798328\n15544934\n8186259\n21380599\n7953262\n5524124\n17894070\n62430669\n71999735\n57844809\n23973519\n64486376\n1951429\n39046216\n74268057\n17240309\n66732924\n3252369\n78532130\n501106\n35385357\n92682440\n48981842\n20040595\n49940893\n5144697\n13874162\n65672943\n4750209\n9156327\n10016832\n56165121\n42885192\n8093385\n79921961\n65205062\n78644\n61501961\n24335606\n16478766\n61721930\n11400365\n45739396\n11745147\n10781210\n26701534\n40744777\n1220561\n30156845\n6545566\n10816673\n4906691\n5160430\n58427326\n5166929\n24163517\n62651757\n109037850\n20181251\n61743356\n13969488\n98214730\n114096780\n104887144\n68645003\n2269510\n12077103\n13054539\n10179012\n2368231\n15354900\n56591775\n30841352\n23858040\n43281537\n31860885\n29262852\n34354912\n58877232\n3535515\n8899869\n3864389\n12686671\n28616671\n74662092\n27023467\n31569567\n16226213\n4375695\n64868363\n65990026\n5801419\n29412695\n31898103\n24467809\n13316021\n158186', 'N = 100000: cộng từng phần tử của đoạn sẽ chậm.']],
    sol: `import sys

M = 1007
f = [0, 1]
while not (len(f) > 2 and f[-2] == 0 and f[-1] == 1):
    f.append((f[-1] + f[-2]) % M)
chu_ki = len(f) - 2  # dãy Fibonacci chia dư cho M lặp lại theo chu kì này

data = sys.stdin.read().split()
n, q = int(data[0]), int(data[1])
t1 = [0] * (n + 2)
t2 = [0] * (n + 2)


def cong(t, i, v):
    while i <= n:
        t[i] += v
        i += i & -i


def tong(t, i):
    s = 0
    while i > 0:
        s += t[i]
        i -= i & -i
    return s


def tien_to(i):
    return tong(t1, i) * i - tong(t2, i)


pos = 2
kq = []
for _ in range(q):
    if data[pos] == "1":
        l, r, k = int(data[pos + 1]), int(data[pos + 2]), int(data[pos + 3])
        pos += 4
        v = f[k % chu_ki]
        cong(t1, l, v)
        cong(t1, r + 1, -v)
        cong(t2, l, v * (l - 1))
        cong(t2, r + 1, -v * r)
    else:
        l, r = int(data[pos + 1]), int(data[pos + 2])
        pos += 3
        kq.append(tien_to(r) - tien_to(l - 1))
print("\\n".join(map(str, kq)))`,
    hints: [
      'Số Fibonacci chia dư cho 1007 lặp lại theo chu kì (chu kì Pisano). Tìm chu kì rồi lấy K chia dư cho chu kì.',
      'Cộng v vào đoạn [L, R] và tính tổng đoạn: dùng hai cây Fenwick, tổng tiền tố tới i = tong(t1, i) * i - tong(t2, i).',
    ],
  }),
  real('dt-hcm22-c', 'hcm_thpt_22_c', 'HSG THPT TPHCM 2022 - Đề xuất đường', 5, 'Dijkstra từ hai phía', 'Chạy Dijkstra từ S trên đồ thị và từ T trên đồ thị đảo chiều; mỗi đường đề xuất U - V được đánh giá trong O(1).', {
    de: 'Bản đồ có N nút giao và M đường một chiều, đường thứ i đi từ A tới B dài L. Có K đường hai chiều đang được đề xuất, mỗi đường nối U và V, dài Q. Người ta chỉ xây nhiều nhất một đường trong số đó. Tìm độ dài ngắn nhất có thể có của đường đi từ S tới T.',
    format: [
      'Vào: N, M, K, S, T; M dòng đường một chiều A B L; K dòng đường đề xuất U V Q.',
      'Ra: độ dài đường đi ngắn nhất nhỏ nhất từ S tới T sau khi xây một đường, không có đường thì -1.',
      'Dữ liệu PyHero: N ≤ 5000, M ≤ 30000.',
    ],
    io: [
      ['3 1 1 1 3\n1 2 5\n2 3 4', '9'],
      ['4 4 2 1 4\n1 2 1\n2 3 1\n3 4 1\n1 4 10\n1 3 1\n2 4 5', '2'],
      ['3 1 1 1 3\n1 2 1\n1 2 7', '-1', 'Đường đề xuất không giúp tới được T.'],
      ['3 2 1 3 1\n3 2 1\n1 3 100\n1 2 50', '51', 'Đường hai chiều đi theo chiều ngược lại.'],
      ['3 0 2 2 3\n1 3 12\n3 2 2\n', '2', 'Không có đường sẵn: chỉ đi được bằng đường đề xuất.'],
      ['2 1 1 1 2\n1 2 3\n1 2 9', '3', 'Đường đề xuất dài hơn đường đã có.'],
      ['2 0 1 2 1\n1 2 7', '7', 'Đường đề xuất đi được theo chiều ngược lại.'],
      ['4 2 2 1 4\n1 2 1\n3 4 1\n2 3 10\n3 2 9', '11', 'Đường đề xuất nối hai phần rời nhau.'],
      ['2 2 1 1 2\n1 2 5\n1 2 14\n1 2 20', '5', 'Hai đường cùng chiều nối hai điểm.'],
      ['4 2 1 4 3\n4 1 13\n1 3 4\n3 2 6\n', '17', 'Đường đề xuất không giúp đi nhanh hơn.'],
    ],
    large: [[() => {
      const r = rng(271);
      const n = 5000;
      const m = 30000;
      const e = Array.from({ length: m }, () => `${r(n) + 1} ${r(n) + 1} ${r(1000) + 1}`);
      const k = Array.from({ length: 299 }, () => `${r(n) + 1} ${r(n) + 1} ${r(1000) + 1}`);
      return `${n} ${m} 299 1 ${n}\n${e.join('\n')}\n${k.join('\n')}`;
    }, '1667', '5000 nút, 30000 đường.']],
    sol: `import heapq
import sys


def dijkstra(ke, s, n):
    d = [float("inf")] * (n + 1)
    d[s] = 0
    h = [(0, s)]
    while h:
        du, u = heapq.heappop(h)
        if du > d[u]:
            continue
        for v, w in ke[u]:
            if du + w < d[v]:
                d[v] = du + w
                heapq.heappush(h, (d[v], v))
    return d


data = list(map(int, sys.stdin.read().split()))
n, m, k, s, t = data[:5]
ke = [[] for _ in range(n + 1)]
nguoc = [[] for _ in range(n + 1)]
pos = 5
for _ in range(m):
    a, b, l = data[pos:pos + 3]
    pos += 3
    ke[a].append((b, l))
    nguoc[b].append((a, l))
ds = dijkstra(ke, s, n)
dt = dijkstra(nguoc, t, n)
best = ds[t]
for _ in range(k):
    u, v, q = data[pos:pos + 3]
    pos += 3
    best = min(best, ds[u] + q + dt[v], ds[v] + q + dt[u])
print(best if best != float("inf") else -1)`,
    hints: [
      'Chạy Dijkstra một lần từ S và một lần từ T trên đồ thị đảo chiều mọi cạnh.',
      'Đường mới U - V cho đường đi dS[U] + Q + dT[V] hoặc dS[V] + Q + dT[U]. Lấy nhỏ nhất, so cả với dS[T].',
    ],
  }),

  // ===== HSG THPT TPHCM 2023 =====
  real('dt-hcm23-a', 'hcm_thpt_23_a', 'HSG THPT TPHCM 2023 - Thuật toán sắp xếp', 4, 'Đếm phần tử còn lại bằng cây Fenwick', 'Thứ tự các phần tử chưa xếp không đổi, nên số lần đổi chỗ là số phần tử chưa xếp nằm giữa vị trí ban đầu và đầu (hoặc cuối) dãy.', {
    de: 'Cho một hoán vị của các số từ 1 tới n. Việc sắp xếp gồm n bước, chỉ xét các số chưa xếp:\n• Bước lẻ: đưa số nhỏ nhất về đầu phần chưa xếp.\n• Bước chẵn: đưa số lớn nhất về cuối phần chưa xếp.\nMỗi lần chỉ được đổi chỗ hai số đứng cạnh nhau. Với từng bước, cho biết số lần đổi chỗ.',
    format: ['Vào: n; n dòng sau, mỗi dòng một giá trị (một hoán vị của 1..n).', 'Ra: n dòng, dòng i là số lần đổi chỗ ở bước i.', 'Dữ liệu PyHero: n ≤ 1000.'],
    io: [
      ['4\n3\n1\n4\n2', '1\n1\n1\n0'],
      ['3\n1\n2\n3', '0\n0\n0'],
      ['1\n1', '0', 'Chỉ có một phần tử.'],
      ['5\n5\n4\n3\n2\n1', '4\n3\n2\n1\n0', 'Dãy giảm dần.'],
      ['2\n2\n1', '1\n0', 'Hai phần tử ngược thứ tự.'],
      ['3\n2\n3\n1', '2\n0\n0', 'Số nhỏ nhất đứng cuối.'],
      ['6\n1\n6\n2\n5\n3\n4', '0\n4\n0\n2\n0\n0', 'Số nhỏ nhất đã đứng đầu.'],
      ['5\n4\n2\n3\n1\n5\n', '3\n0\n1\n1\n0', 'Năm số, số lớn nhất đã đứng cuối.'],
    ],
    large: [[() => {
      const r = rng(277);
      const a = Array.from({ length: 1000 }, (_, i) => i + 1);
      for (let i = a.length - 1; i > 0; i--) {
        const j = r(i + 1);
        [a[i], a[j]] = [a[j], a[i]];
      }
      return `1000\n${a.join('\n')}`;
    }, '854\n582\n262\n388\n215\n806\n775\n895\n836\n898\n513\n598\n470\n407\n289\n72\n304\n23\n666\n269\n835\n501\n400\n693\n780\n845\n605\n818\n730\n956\n953\n12\n269\n15\n695\n434\n795\n301\n111\n113\n677\n879\n564\n340\n911\n81\n105\n63\n792\n608\n7\n933\n237\n857\n568\n390\n618\n466\n364\n196\n445\n481\n874\n923\n866\n289\n697\n494\n179\n34\n874\n292\n66\n326\n788\n284\n12\n165\n66\n695\n667\n121\n309\n118\n21\n30\n213\n246\n215\n467\n358\n841\n812\n315\n482\n817\n445\n358\n379\n874\n397\n109\n852\n579\n495\n122\n18\n129\n706\n196\n208\n728\n858\n188\n881\n274\n440\n123\n527\n532\n113\n425\n191\n815\n354\n122\n472\n440\n369\n291\n29\n70\n468\n565\n865\n814\n392\n448\n751\n14\n215\n613\n116\n0\n513\n546\n96\n287\n536\n64\n630\n421\n778\n492\n586\n456\n586\n252\n705\n397\n304\n666\n795\n4\n141\n234\n402\n160\n138\n242\n366\n680\n199\n134\n469\n108\n816\n814\n805\n81\n465\n267\n235\n22\n323\n58\n736\n717\n225\n560\n118\n209\n523\n620\n264\n543\n226\n115\n611\n178\n698\n244\n128\n488\n541\n426\n676\n658\n196\n688\n598\n712\n186\n464\n396\n53\n485\n393\n188\n633\n596\n128\n120\n322\n594\n186\n196\n324\n68\n754\n189\n130\n392\n650\n242\n407\n738\n148\n223\n728\n355\n143\n659\n317\n676\n26\n595\n9\n251\n269\n372\n651\n292\n675\n415\n215\n406\n567\n493\n598\n178\n444\n736\n484\n183\n103\n212\n598\n196\n693\n105\n687\n489\n506\n429\n483\n114\n530\n316\n39\n236\n673\n636\n229\n340\n138\n43\n171\n420\n639\n269\n221\n468\n511\n277\n77\n311\n137\n385\n641\n515\n557\n499\n343\n185\n632\n154\n378\n229\n670\n485\n99\n8\n391\n219\n240\n314\n565\n275\n592\n444\n536\n646\n462\n675\n454\n394\n187\n488\n564\n183\n494\n633\n43\n207\n612\n338\n318\n208\n660\n139\n631\n486\n76\n50\n402\n451\n272\n74\n55\n284\n479\n419\n94\n302\n387\n240\n109\n274\n623\n362\n151\n440\n122\n220\n579\n312\n438\n282\n404\n481\n537\n371\n305\n253\n377\n468\n238\n87\n367\n419\n564\n122\n487\n194\n580\n480\n146\n419\n35\n81\n51\n269\n427\n94\n309\n25\n155\n70\n230\n482\n194\n434\n46\n442\n398\n308\n189\n265\n3\n150\n420\n278\n219\n418\n519\n115\n461\n70\n496\n317\n250\n294\n285\n388\n442\n446\n465\n13\n16\n309\n448\n518\n396\n493\n101\n249\n62\n261\n347\n17\n358\n139\n224\n40\n31\n415\n258\n225\n154\n383\n363\n319\n326\n222\n0\n157\n246\n292\n144\n147\n74\n30\n347\n224\n483\n257\n258\n425\n351\n0\n135\n93\n76\n178\n69\n148\n487\n160\n139\n51\n357\n256\n92\n450\n419\n467\n376\n454\n268\n371\n31\n490\n443\n204\n465\n107\n151\n296\n201\n45\n139\n71\n147\n179\n299\n58\n400\n19\n371\n419\n58\n166\n260\n385\n9\n392\n418\n126\n343\n54\n82\n34\n474\n322\n75\n235\n264\n281\n71\n170\n117\n80\n193\n183\n70\n363\n417\n23\n29\n76\n107\n15\n19\n259\n256\n441\n411\n447\n105\n264\n85\n82\n137\n157\n276\n336\n397\n337\n290\n28\n160\n404\n191\n149\n124\n312\n344\n370\n259\n95\n270\n375\n218\n418\n180\n383\n394\n419\n224\n152\n387\n382\n340\n402\n141\n116\n175\n274\n104\n348\n6\n112\n86\n356\n136\n297\n232\n263\n222\n99\n271\n84\n363\n80\n368\n106\n52\n294\n195\n126\n369\n160\n290\n117\n374\n87\n106\n34\n224\n151\n212\n143\n156\n54\n338\n229\n273\n278\n301\n347\n75\n158\n251\n294\n167\n353\n80\n149\n153\n210\n341\n283\n166\n260\n252\n216\n18\n33\n98\n27\n165\n95\n142\n301\n28\n6\n332\n129\n56\n28\n296\n26\n211\n269\n282\n261\n283\n199\n238\n159\n83\n177\n227\n279\n48\n317\n31\n278\n168\n306\n65\n226\n27\n236\n169\n200\n289\n261\n53\n210\n51\n50\n121\n254\n231\n115\n139\n166\n15\n164\n130\n62\n54\n249\n1\n237\n290\n74\n159\n196\n77\n175\n34\n114\n230\n6\n159\n221\n264\n145\n60\n121\n271\n267\n251\n177\n97\n47\n133\n90\n166\n169\n80\n104\n258\n136\n218\n26\n2\n257\n138\n114\n5\n53\n178\n117\n144\n172\n24\n29\n223\n121\n45\n54\n28\n219\n116\n151\n59\n123\n80\n164\n224\n132\n192\n119\n45\n104\n46\n49\n206\n129\n172\n4\n104\n78\n157\n105\n207\n131\n160\n59\n4\n112\n133\n196\n58\n92\n9\n95\n97\n124\n91\n115\n104\n64\n159\n74\n159\n14\n126\n142\n20\n143\n146\n184\n104\n124\n153\n142\n75\n57\n175\n176\n162\n42\n110\n171\n46\n83\n26\n76\n6\n84\n50\n20\n130\n59\n164\n103\n99\n91\n5\n4\n38\n41\n34\n150\n93\n128\n35\n147\n125\n50\n88\n81\n101\n76\n47\n28\n138\n22\n115\n64\n63\n73\n19\n98\n18\n136\n2\n101\n10\n58\n5\n68\n58\n126\n54\n84\n42\n37\n48\n45\n56\n113\n53\n98\n18\n7\n55\n106\n39\n102\n31\n19\n43\n32\n41\n100\n94\n39\n102\n57\n93\n65\n42\n76\n47\n77\n51\n8\n67\n14\n35\n42\n86\n44\n81\n58\n50\n85\n46\n23\n49\n28\n35\n8\n22\n3\n63\n3\n1\n30\n74\n55\n69\n42\n53\n36\n43\n25\n10\n65\n33\n57\n29\n44\n21\n59\n5\n38\n0\n3\n34\n2\n0\n18\n33\n31\n1\n6\n39\n7\n38\n29\n35\n24\n39\n10\n15\n23\n28\n23\n0\n16\n18\n23\n28\n13\n8\n21\n4\n6\n2\n19\n19\n3\n17\n10\n12\n16\n2\n14\n12\n4\n8\n3\n6\n1\n5\n1\n4\n0\n3\n0\n0\n1\n0', 'Hoán vị 1000 phần tử.']],
    sol: `import sys

data = list(map(int, sys.stdin.read().split()))
n = data[0]
vi_tri = [0] * (n + 1)
for i, v in enumerate(data[1:1 + n], start=1):
    vi_tri[v] = i
cay = [0] * (n + 1)


def cong(i, v):
    while i <= n:
        cay[i] += v
        i += i & -i


def dem(i):
    s = 0
    while i > 0:
        s += cay[i]
        i -= i & -i
    return s


for i in range(1, n + 1):
    cong(i, 1)
kq = []
nho, lon = 1, n
for buoc in range(1, n + 1):
    if buoc % 2 == 1:
        p = vi_tri[nho]
        kq.append(dem(p - 1))
        nho += 1
    else:
        p = vi_tri[lon]
        kq.append(dem(n) - dem(p))
        lon -= 1
    cong(p, -1)
print("\\n".join(map(str, kq)))`,
    hints: [
      'Mô phỏng trực tiếp đúng nhưng chậm với n lớn. Để ý thứ tự các phần tử chưa xếp không thay đổi.',
      'Đánh dấu các vị trí ban đầu còn chưa xếp. Ở bước lẻ, số lần đổi chỗ là số vị trí chưa xếp nằm trước; ở bước chẵn là số nằm sau. Cây Fenwick đếm việc này nhanh.',
    ],
  }),
  real('dt-hcm23-b', 'hcm_thpt_23_b', 'HSG THPT TPHCM 2023 - Bắn tàu', 5, 'Quy hoạch động chia dãy thành đoạn', 'Mỗi lần giữ một mức năng lượng ứng với một đoạn tàu liên tiếp, mức tốt nhất là khoảng cách lớn nhất trong đoạn. Bài toán thành chia dãy thành tối đa K + 1 đoạn.', {
    de: 'Có N con tàu xuất hiện lần lượt, con tàu thứ i ở khoảng cách d_i. Muốn bắn trúng nó, pháo phải đặt ở mức năng lượng E ≥ d_i, và bị trừ E - d_i điểm. Mức năng lượng ban đầu chọn tùy ý, sau đó được thay đổi nhiều nhất K lần. Phải bắn trúng tất cả các tàu theo đúng thứ tự. Tìm tổng số điểm bị trừ ít nhất.',
    format: ['Vào: N và K; dòng hai là N khoảng cách.', 'Ra: số điểm bị trừ ít nhất.', 'Dữ liệu PyHero: N ≤ 400, K nhỏ khi N lớn.'],
    io: [
      ['4 1\n5 1 6 2', '6'],
      ['3 2\n4 9 1', '0'],
      ['5 1\n0 0 0 0 1000000', '0', 'Đổi mức đúng lúc thì không bị trừ.'],
      ['6 2\n1 2 3 4 5 6', '3', 'Dãy tăng dần.'],
      ['4 1\n7 7 7 7', '0', 'Các khoảng cách bằng nhau.'],
      ['3 1\n1 5 1', '4', 'Tàu xa nhất nằm ở giữa.'],
      ['5 2\n9 1 9 1 9', '8', 'Xa và gần xen kẽ nhau.'],
    ],
    large: [
      [() => {
        const r = rng(281);
        return `120 60\n${seq(120, () => r(1000001))}`;
      }, '7025361', '120 tàu, đổi mức tối đa 60 lần.'],
      [() => {
        const r = rng(283);
        return `400 1\n${seq(400, () => r(1000001))}`;
      }, '191344237', '400 tàu, đổi mức một lần.'],
    ],
    sol: `import sys

data = list(map(int, sys.stdin.read().split()))
n, k = data[0], data[1]
d = data[2:2 + n]
# phi[i][j]: số điểm bị trừ khi dùng một mức năng lượng cho các tàu i..j
phi = [[0] * n for _ in range(n)]
for i in range(n):
    lon = tong = 0
    for j in range(i, n):
        lon = max(lon, d[j])
        tong += d[j]
        phi[i][j] = lon * (j - i + 1) - tong
dp = [phi[0][j] for j in range(n)]
for _ in range(min(k + 1, n) - 1):
    moi = [0] * n
    for j in range(n):
        best = dp[j]
        for i in range(1, j + 1):
            c = dp[i - 1] + phi[i][j]
            if c < best:
                best = c
        moi[j] = best
    dp = moi
print(dp[n - 1])`,
    hints: [
      'Một mức năng lượng dùng cho các tàu i..j tốt nhất là max(d[i..j]); số điểm bị trừ là max * số tàu - tổng.',
      'dp[c][j]: điểm bị trừ ít nhất cho tàu 1..j khi chia thành c đoạn. dp[c][j] = min(dp[c - 1][i - 1] + chi phí đoạn i..j).',
    ],
  }),
  real('dt-hcm23-c', 'hcm_thpt_23_c', 'HSG THPT TPHCM 2023 - Lát gạch', 5, 'Hợp nhất tập hợp (DSU) cho các hình chữ nhật chạm nhau', 'Hai viên gạch chạm nhau khi hai hình chữ nhật đóng có điểm chung. Sắp xếp theo hoành độ để chỉ xét các viên gần nhau, rồi gộp nhóm bằng DSU.', {
    de: 'Trên mặt phẳng có N viên gạch hình chữ nhật, cạnh song song với hai trục tọa độ, không viên nào đè lên viên nào. Viên thứ i có góc dưới bên trái là (X, Y), dài D theo trục hoành và rộng C theo trục tung.\nHai viên chạm nhau ở cạnh hoặc ở góc thì thuộc cùng một khu vực; các viên nối với nhau qua những viên khác cũng thuộc cùng khu vực. Tìm diện tích khu vực lớn nhất.',
    format: ['Vào: N; N dòng sau, mỗi dòng X, Y, D, C.', 'Ra: diện tích khu vực đã lát lớn nhất.', 'Dữ liệu PyHero: N ≤ 1500.'],
    io: [
      ['3\n0 0 2 2\n2 0 1 1\n5 5 1 1', '5'],
      ['2\n0 0 1 1\n1 1 1 1', '2'],
      ['2\n0 0 1 1\n2 2 1 1', '1', 'Hai viên không chạm nhau.'],
      ['3\n0 0 3 1\n1 1 1 1\n3 1 2 2', '8', 'Chạm cạnh một phần và chạm góc.'],
      ['3\n6 3 2 3\n3 6 3 2\n9 6 2 2\n', '12', 'Các viên gạch chạm nhau theo cạnh.'],
      ['1\n3 4 2 5', '10', 'Chỉ có một viên gạch.'],
      ['2\n0 0 2 2\n0 3 2 2', '4', 'Hai viên cách nhau theo chiều dọc.'],
      ['2\n0 0 2 2\n3 0 2 2', '4', 'Hai viên cách nhau theo chiều ngang.'],
      ['3\n0 0 1 1\n1 1 1 1\n2 0 1 1', '3', 'Ba viên chỉ chạm nhau ở góc.'],
      ['4\n3 6 1 3\n6 6 2 3\n6 0 2 1\n3 3 3 3\n', '18', 'Hai viên chạm viên thứ tư, một viên nằm riêng.'],
      ['3\n0 0 2 2\n2 0 2 2\n1 2 2 2', '12', 'Ba viên gạch đôi một chạm nhau.'],
    ],
    large: [[() => {
      const r = rng(293);
      const used = new Set<number>();
      const tiles: string[] = [];
      while (tiles.length < 1500) {
        const bx = r(60);
        const by = r(60);
        if (used.has(bx * 60 + by)) continue;
        used.add(bx * 60 + by);
        tiles.push(`${bx * 4} ${by * 4} ${r(4) + 1} ${r(4) + 1}`);
      }
      return `1500\n${tiles.join('\n')}`;
    }, '99', '1500 viên gạch.']],
    sol: `import sys

data = list(map(int, sys.stdin.read().split()))
n = data[0]
g = []
for i in range(n):
    x, y, w, h = data[1 + 4 * i:5 + 4 * i]
    g.append((x, y, x + w, y + h, w * h))
g.sort()
cha = list(range(n))


def goc(u):
    while cha[u] != u:
        cha[u] = cha[cha[u]]
        u = cha[u]
    return u


for i in range(n):
    x1, y1, x2, y2, _ = g[i]
    for j in range(i + 1, n):
        a1, b1, a2, b2, _ = g[j]
        if a1 > x2:
            break
        if b1 <= y2 and y1 <= b2:
            ri, rj = goc(i), goc(j)
            if ri != rj:
                cha[ri] = rj
dien_tich = {}
for i in range(n):
    r = goc(i)
    dien_tich[r] = dien_tich.get(r, 0) + g[i][4]
print(max(dien_tich.values()))`,
    hints: [
      'Hai viên [x1, x2] x [y1, y2] và [a1, a2] x [b1, b2] chạm nhau (cạnh hoặc góc) khi a1 ≤ x2, x1 ≤ a2, b1 ≤ y2 và y1 ≤ b2.',
      'Gộp các viên chạm nhau vào một nhóm bằng DSU, rồi cộng diện tích theo nhóm. Sắp xếp theo x để bỏ qua các cặp ở xa.',
    ],
  }),

  // ===== HSG THPT Thanh Hóa 2020 (vào ra bằng tệp) =====
  real('dt-th20-a', 'th_thpt_20_a', 'HSG THPT Thanh Hóa 2020 - Chia quà', 3, 'Ước chung lớn nhất và đếm ước', 'Số học sinh phải chia hết cả X và Y, tức là một ước của ƯCLN(X, Y). Đáp án là số ước của ƯCLN.', {
    de: 'Cô giáo có X quyển vở và Y cây bút, muốn chia hết cho N học sinh sao cho mọi em nhận số vở bằng nhau và số bút bằng nhau. Có bao nhiêu số nguyên dương N làm được như vậy?',
    file: 'CAU1',
    format: ['Vào (CAU1.INP): hai số X, Y.', 'Ra (CAU1.OUT): số phương án chia quà.'],
    io: [
      ['4 6', '2'],
      ['7 9', '1'],
      ['1000000000 1000000000', '100', 'Số lớn: duyệt mọi số tới X sẽ chậm.'],
      ['735134400 735134400', '1344', 'Ước chung có rất nhiều ước.'],
      ['999999937 999999937', '2', 'Ước chung là số nguyên tố lớn.'],
      ['1 1', '1', 'Hai số đều bằng 1.'],
      ['12 18', '4', 'Hai số không chia hết cho nhau.'],
      ['9 27', '3', 'Ước chung lớn nhất là số chính phương.'],
    ],
    sol: `from math import gcd

with open("CAU1.INP") as f:
    x, y = map(int, f.read().split())
g = gcd(x, y)
dem = 0
d = 1
while d * d <= g:
    if g % d == 0:
        dem += 1 if d * d == g else 2
    d += 1
with open("CAU1.OUT", "w") as f:
    print(dem, file=f)`,
    hints: ['N chia hết cả X và Y nghĩa là N là ước của ƯCLN(X, Y).', 'Đếm ước của ƯCLN bằng cách duyệt tới căn bậc hai.'],
  }),
  fromBank('dt-th20-b', 'th_thpt_20_b', 'HSG THPT Thanh Hóa 2020 - Điểm ảnh', 'b11-61', 'CAU2', 'Một bức ảnh có N điểm ảnh, mỗi điểm ảnh có một mã màu. Tìm số điểm ảnh của màu xuất hiện nhiều nhất.', `from collections import Counter

with open("CAU2.INP") as f:
    data = f.read().split()
n = int(data[0])
with open("CAU2.OUT", "w") as f:
    print(max(Counter(data[1:1 + n]).values()), file=f)`),
  real('dt-th20-c', 'th_thpt_20_c', 'HSG THPT Thanh Hóa 2020 - Xóa số', 4, 'Đếm đoạn con theo số dư của tổng cộng dồn', 'Số mới chia hết cho 3 khi tổng chữ số bị xóa đồng dư với tổng cả số (mod 3). Đếm đoạn như vậy bằng số dư của tổng cộng dồn.', {
    de: 'Cho số tự nhiên N. Được xóa một đoạn chữ số đứng liền nhau, hoặc không xóa gì, nhưng không được xóa hết. Các chữ số còn lại ghép theo thứ tự cũ thành một số mới. Đếm số cách làm để số mới chia hết cho 3. Hai cách khác nhau khi hai đoạn bị xóa ở vị trí khác nhau.',
    file: 'CAU3',
    format: ['Vào (CAU3.INP): số tự nhiên N (tối đa 10^5 chữ số).', 'Ra (CAU3.OUT): số cách xóa để số còn lại chia hết cho 3.'],
    io: [
      ['123', '3'],
      ['25', '0'],
      ['9', '1', 'Chỉ có một chữ số: chỉ được giữ nguyên.'],
      ['1000', '3', 'Có nhiều chữ số 0.'],
      ['3333', '10', 'Mọi chữ số giống nhau.'],
      ['0', '1', 'Chỉ có chữ số 0.'],
      ['10', '1', 'Số có hai chữ số, chữ số cuối là 0.'],
      ['12', '1', 'Số đã chia hết cho 3 nhưng từng chữ số thì không.'],
      ['484\n', '2', 'Chỉ xóa được chữ số đầu hoặc chữ số cuối.'],
      ['8\n', '0', 'Số có một chữ số, cuối tệp có dấu xuống dòng.'],
    ],
    large: [[() => {
      const r = rng(307);
      return Array.from({ length: 100000 }, (_, i) => (i === 0 ? r(9) + 1 : r(10))).join('');
    }, '1666644801', 'N có 100000 chữ số: thử mọi đoạn xóa sẽ quá chậm.']],
    sol: `with open("CAU3.INP") as f:
    s = f.read().strip()
tong = sum(int(c) for c in s) % 3
# xóa đoạn có tổng chữ số đồng dư với tong (mod 3)
dem = [1, 0, 0]
cur = 0
cach = 0
for c in s:
    cur = (cur + int(c)) % 3
    cach += dem[(cur - tong) % 3]
    dem[cur] += 1
cach -= 1  # bỏ cách xóa cả số
if tong == 0:
    cach += 1  # giữ nguyên
with open("CAU3.OUT", "w") as f:
    print(cach, file=f)`,
    hints: [
      'Một số chia hết cho 3 khi tổng chữ số chia hết cho 3. Xóa đoạn có tổng S\' thì còn lại tổng S - S\'.',
      'Cần S\' ≡ S (mod 3). Với tổng cộng dồn P, đoạn (i, j] có tổng P[j] - P[i]: đếm theo số dư của P. Nhớ bỏ cách xóa cả số và cộng cách giữ nguyên nếu N chia hết cho 3.',
    ],
  }),
  real('dt-th20-d', 'th_thpt_20_d', 'HSG THPT Thanh Hóa 2020 - Từ vựng', 3, 'Đếm cặp bằng công thức', 'Mỗi cặp gồm một nguyên âm và một phụ âm cho đúng một từ (lấy vị trí đứng trước làm đầu). Đáp án là số nguyên âm nhân số phụ âm.', {
    de: 'Cho xâu S gồm chữ thường. Một từ vựng là một đoạn ký tự liền nhau của S có một đầu là nguyên âm (a, e, i, o, u), đầu kia là phụ âm. Đếm số từ vựng có trong S; hai đoạn ở vị trí khác nhau thì tính riêng.',
    file: 'CAU4',
    format: ['Vào (CAU4.INP): xâu S chữ thường, dài không quá 10^6.', 'Ra (CAU4.OUT): số từ vựng theo quy tắc của đề.'],
    io: [
      ['abc', '2'],
      ['aei', '0'],
      ['b', '0', 'Chỉ có một ký tự.'],
      ['uxuxu', '6', 'Nguyên âm và phụ âm xen kẽ.'],
      ['ba', '1', 'Phụ âm đứng trước nguyên âm.'],
      ['bcd', '0', 'Không có nguyên âm.'],
      ['aeioub', '5', 'Có đủ năm nguyên âm.'],
      ['e\n', '0', 'Chỉ có một nguyên âm, cuối tệp có dấu xuống dòng.'],
    ],
    large: [[() => {
      const r = rng(311);
      return Array.from({ length: 1000000 }, () => 'abcdefghijklmnopqrstuvwxyz'[r(26)]).join('');
    }, '155442519996', 'Xâu dài 10^6: xét mọi đoạn con sẽ quá chậm.']],
    sol: `with open("CAU4.INP") as f:
    s = f.read().strip()
nguyen_am = sum(s.count(c) for c in "aeiou")
phu_am = len(s) - nguyen_am
with open("CAU4.OUT", "w") as f:
    print(nguyen_am * phu_am, file=f)`,
    hints: [
      'Một từ chỉ phụ thuộc vào ký tự đầu và ký tự cuối: một nguyên âm và một phụ âm.',
      'Mỗi cặp vị trí (một nguyên âm, một phụ âm) cho đúng một từ. Vậy đáp án là (số nguyên âm) x (số phụ âm).',
    ],
  }),
  real('dt-th20-e', 'th_thpt_20_e', 'HSG THPT Thanh Hóa 2020 - Tam giác', 4, 'Sắp xếp và tìm kiếm nhị phân', 'Sau khi sắp xếp, với hai cạnh nhỏ a < b cố định, cạnh lớn nhất c chạy trong một khoảng; so c² với a² + b² chia khoảng đó thành ba phần.', {
    de: 'Cho N đoạn thẳng có độ dài khác nhau. Mỗi cách chọn ba đoạn ghép được thành tam giác cho một tam giác. Đếm số tam giác nhọn, số tam giác vuông và số tam giác tù.',
    file: 'CAU5',
    format: ['Vào (CAU5.INP): N; dòng hai là N độ dài khác nhau.', 'Ra (CAU5.OUT): số tam giác nhọn, vuông, tù trên một dòng.', 'Dữ liệu PyHero: N ≤ 400.'],
    io: [
      ['4\n3 4 5 6', '1 1 2'],
      ['3\n1 2 3', '0 0 0'],
      ['5\n5 12 13 9 40', '1 1 2', 'Có tam giác vuông.'],
      ['6\n2 3 4 5 6 7', '3 1 9'],
      ['6\n12 18 23 9 4 8\n', '1 0 7', 'Sáu que, có bộ ba không tạo thành tam giác.'],
      ['3\n5 3 4', '0 1 0', 'Chỉ có một tam giác vuông, số chưa sắp xếp.'],
      ['3\n5 6 7', '1 0 0', 'Chỉ có một tam giác nhọn.'],
      ['3\n2 3 4', '0 0 1', 'Chỉ có một tam giác tù.'],
      ['3\n9 10 100', '0 0 0', 'Phải so theo giá trị số.'],
      ['4\n4 16 5 14\n', '0 0 2', 'Có hai cạnh ngắn và hai cạnh dài.'],
    ],
    large: [[() => {
      const r = rng(313);
      const s = new Set<number>();
      while (s.size < 400) s.add(r(10000) + 1);
      return `400\n${[...s].join(' ')}`;
    }, '2297644 1 3046158', '400 que tính: thử mọi bộ ba sẽ chậm.']],
    sol: `from bisect import bisect_left

with open("CAU5.INP") as f:
    data = list(map(int, f.read().split()))
n = data[0]
a = sorted(data[1:1 + n])
bp = [x * x for x in a]
nhon = vuong = tu = 0
for i in range(n):
    for j in range(i + 1, n):
        het = bisect_left(a, a[i] + a[j])  # cạnh lớn nhất phải nhỏ hơn a[i] + a[j]
        if het <= j + 1:
            continue
        s = bp[i] + bp[j]
        m1 = min(max(bisect_left(bp, s), j + 1), het)
        m2 = min(max(bisect_left(bp, s + 1), j + 1), het)
        nhon += m1 - (j + 1)
        vuong += m2 - m1
        tu += het - m2
with open("CAU5.OUT", "w") as f:
    print(nhon, vuong, tu, file=f)`,
    hints: [
      'Sắp xếp tăng dần. Với a < b < c: tạo được tam giác khi c < a + b; nhọn khi c² < a² + b², vuông khi bằng, tù khi lớn hơn.',
      'Cố định hai cạnh nhỏ a[i], a[j]; các cạnh lớn hợp lệ nằm liền nhau trong mảng đã sắp xếp. Tìm các mốc bằng bisect.',
    ],
  }),

  // ===== HSG THPT Thanh Hóa 2021 (vào ra bằng tệp) =====
  real('dt-th21-a', 'th_thpt_21_a', 'HSG THPT Thanh Hóa 2021 - Cách ly', 2, 'Lập luận trường hợp nhỏ nhất, lớn nhất', 'Người thực hiện tốt là người biết cách mà không có tên trong danh sách. Nhiều nhất khi danh sách dồn vào người không biết cách, ít nhất khi dồn vào người biết cách.', {
    de: 'Khu cách ly có N người, trong đó a người biết cách phòng dịch. Có b người bị ghi tên vì không làm đúng quy định, nhưng danh sách không nói rõ là ai. Người làm tốt là người biết cách phòng dịch và không bị ghi tên. Số người làm tốt ít nhất và nhiều nhất có thể là bao nhiêu?',
    file: 'BAI1',
    format: ['Vào (BAI1.INP): ba số N, a, b.', 'Ra (BAI1.OUT): số lượng ít nhất và nhiều nhất trên một dòng.'],
    io: [
      ['10 4 3', '1 4'],
      ['5 5 2', '3 3'],
      ['1000000000000000000 500000000000000000 700000000000000000', '0 300000000000000000', 'Số rất lớn.'],
      ['7 0 7', '0 0', 'Không ai biết cách.'],
      ['1 1 0', '1 1', 'Danh sách rỗng.'],
      ['5 3 4', '0 1', 'Tổng a và b lớn hơn N.'],
      ['10 5 0', '5 5', 'b bằng 0.'],
    ],
    sol: `with open("BAI1.INP") as f:
    n, a, b = map(int, f.read().split())
it_nhat = a - min(a, b)
nhieu_nhat = a - max(0, b - (n - a))
with open("BAI1.OUT", "w") as f:
    print(it_nhat, nhieu_nhat, file=f)`,
    hints: [
      'Người làm tốt = a - (số người biết cách có tên trong danh sách).',
      'Số người biết cách trong danh sách nhiều nhất là min(a, b), ít nhất là max(0, b - (N - a)).',
    ],
  }),
  real('dt-th21-b', 'th_thpt_21_b', 'HSG THPT Thanh Hóa 2021 - Bàn phím kẹt', 4, 'Nén xâu theo các đoạn ký tự giống nhau', 'Viết mỗi từ thành dãy (ký tự, số lần lặp liên tiếp). Từ gõ lần đầu có thể đúng khi cùng dãy ký tự và mỗi đoạn lặp không ít hơn từ gõ lần hai.', {
    de: 'Bàn phím bị kẹt nên khi gõ một chữ, chữ đó có thể hiện ra nhiều lần liền nhau; riêng phím dấu cách không bị kẹt. Một văn bản được gõ lần đầu bằng bàn phím kẹt, sau đó gõ lại bằng bàn phím tốt. Đếm số từ ở lần đầu có thể đã được gõ đúng, nghĩa là từ ở cùng vị trí trong lần hai gõ bằng bàn phím kẹt có thể hiện ra như vậy.',
    file: 'BAI2',
    format: ['Vào (BAI2.INP): dòng một là văn bản gõ lần đầu, dòng hai là văn bản gõ lần hai.', 'Ra (BAI2.OUT): số từ có thể đã gõ đúng.'],
    io: [
      ['heello wworld\nhello world', '2'],
      ['abc abd\nabc abc', '1'],
      ['boook bok\nbook book', '1', 'Văn bản đúng cũng có chữ lặp.'],
      ['aaa\naa', '1', 'Một từ.'],
      ['a\nb', '0', 'Khác chữ.'],
      ['book\nboook', '0', 'Lần hai có chữ lặp nhiều hơn lần đầu.'],
      ['abab\nab', '0', 'Từ gõ lần đầu có nhiều nhóm chữ hơn.'],
      ['ab b\na b\n', '1', 'Từ đầu gõ khác, từ sau gõ đúng.'],
      ['a\nab\n', '0', 'Lần hai có thêm chữ cái khác.'],
    ],
    large: [[() => {
      const r = rng(317);
      const w1: string[] = [];
      const w2: string[] = [];
      for (let i = 0; i < 30000; i++) {
        const runs = Array.from({ length: 1 + r(4) }, () => ['abcde'[r(5)], 1 + r(2)] as const);
        w2.push(runs.map(([c, k]) => c.repeat(k)).join(''));
        const mode = r(4);
        w1.push(runs.map(([c, k], idx) => c.repeat(mode === 0 && idx === 0 ? Math.max(1, k - 1) : k + (mode === 1 ? r(3) : 0))).join('') + (mode === 2 ? 'x' : ''));
      }
      return `${w1.join(' ')}\n${w2.join(' ')}`;
    }, '18755', '30000 từ.']],
    sol: `from itertools import groupby


def nen(w):
    return [(c, len(list(g))) for c, g in groupby(w)]


with open("BAI2.INP") as f:
    dong1 = f.readline().split()
    dong2 = f.readline().split()
dem = 0
for u, v in zip(dong1, dong2):
    a, b = nen(u), nen(v)
    if len(a) == len(b) and all(x[0] == y[0] and x[1] >= y[1] for x, y in zip(a, b)):
        dem += 1
with open("BAI2.OUT", "w") as f:
    print(dem, file=f)`,
    hints: [
      'Phím dấu cách không kẹt nên hai văn bản có cùng số từ; so sánh từng cặp từ cùng vị trí.',
      'Nén từ thành các đoạn (ký tự, độ dài). Gõ đúng khi hai từ có cùng dãy ký tự và mỗi đoạn ở lần đầu dài không kém lần hai. Đừng quên trường hợp từ đúng có hai chữ liền nhau giống nhau.',
    ],
  }),
  real('dt-th21-c', 'th_thpt_21_c', 'HSG THPT Thanh Hóa 2021 - Đơn hàng', 5, 'Tham lam ghép món rẻ với món đắt hơn', 'Mỗi món không phải món đắt nhất trong đơn được miễn tiền. Xét món từ đắt tới rẻ, ghép món đang xét vào sau một món đắt hơn nó ít nhất K còn trống nếu có.', {
    de: 'Cần mua N món quà, món thứ i giá a_i. Được chia các món thành nhiều đơn hàng. Trong một đơn, nếu xếp giá tăng dần thì hai món liền nhau phải chênh nhau ít nhất K; khi đó chỉ phải trả tiền món đắt nhất của đơn. Tìm tổng số tiền ít nhất để mua hết N món.',
    file: 'BAI3',
    format: ['Vào (BAI3.INP): N và K; dòng hai là N giá tiền.', 'Ra (BAI3.OUT): tổng số tiền phải trả ít nhất.'],
    io: [
      ['4 3\n1 4 2 5', '9'],
      ['3 10\n5 6 7', '18'],
      ['1 1\n7', '7', 'Một món.'],
      ['5 1\n3 3 3 3 3', '15', 'Giá bằng nhau không chung đơn được.'],
      ['6 2\n1 2 3 4 5 6', '11'],
      ['2 3\n1 4', '4', 'Hai món chênh nhau đúng K.'],
      ['2 3\n2 4', '6', 'Hai món chênh nhau ít hơn K.'],
      ['3 1\n9 10 100', '100', 'Phải so theo giá trị số.'],
      ['4 2\n1 1 3 3', '6', 'Nên chia thành hai đơn.'],
      ['3 5\n10 1 4\n', '11', 'Món đắt nhất chỉ giúp miễn phí được một món.'],
    ],
    large: [[() => {
      const r = rng(331);
      return `100000 1000\n${seq(100000, () => r(1000000) + 1)}`;
    }, '137729796', '100000 món.']],
    sol: `from bisect import bisect_left

with open("BAI3.INP") as f:
    data = list(map(int, f.read().split()))
n, k = data[0], data[1]
a = sorted(data[2:2 + n])
tiet_kiem = 0
ghep = 0
for i in range(n - 1, -1, -1):
    # số món đắt hơn a[i] ít nhất k; đã có "ghep" món trong số đó nhận món rẻ hơn đứng ngay sau
    if n - bisect_left(a, a[i] + k) > ghep:
        ghep += 1
        tiet_kiem += a[i]
with open("BAI3.OUT", "w") as f:
    print(sum(a) - tiet_kiem, file=f)`,
    hints: [
      'Trong một đơn, sắp giá tăng dần thì hai món liền nhau chênh nhau ít nhất K. Mọi món trừ món đắt nhất đều được miễn.',
      'Xét các món từ đắt tới rẻ. Món giá x được miễn nếu còn một món giá ≥ x + K chưa nhận món nào đứng ngay sau nó.',
    ],
  }),
  real('dt-th21-d', 'th_thpt_21_d', 'HSG THPT Thanh Hóa 2021 - Số đặc biệt', 5, 'Số có số ước là số nguyên tố', 'Số ước của p1^e1 ... pk^ek là (e1 + 1)...(ek + 1). Số này là số nguyên tố chỉ khi n = p^e với e + 1 nguyên tố; bỏ e = 1 vì khi đó n là số nguyên tố.', {
    de: 'Số nguyên dương n được gọi là số đặc biệt nếu n không phải số nguyên tố, còn số lượng ước dương của n là một số nguyên tố. Ví dụ 16 có 5 ước nên là số đặc biệt. Đếm số đặc biệt trong đoạn từ L tới R.',
    file: 'BAI4',
    format: ['Vào (BAI4.INP): hai số L, R (R ≤ 10^12).', 'Ra (BAI4.OUT): số lượng số đặc biệt trong đoạn [L, R].'],
    io: [
      ['1 100', '7'],
      ['10 20', '1'],
      ['1 1', '0', 'Số 1 có một ước.'],
      ['999966000000 1000000000000', '1', 'Đoạn gần 10^12.'],
      ['713 961\n', '3', 'Đoạn nhỏ ở giữa.'],
      ['4 424\n', '11', 'Đoạn bắt đầu từ 4.'],
      ['4 4', '1', 'Đoạn chỉ có một số thỏa mãn.'],
      ['2 3', '0', 'Đoạn chỉ có số nguyên tố.'],
      ['8 8', '0', 'Đoạn chỉ có số 8.'],
      ['16 16', '1', 'Đoạn chỉ có số 16.'],
      ['1000000000000 1000000000000', '0', 'Đoạn chỉ có số lớn nhất trong phạm vi.'],
    ],
    large: [['1 1000000000000', '78711', 'Cả đoạn tới 10^12: phải sàng số nguyên tố tới 10^6.']],
    sol: `from itertools import compress
from math import isqrt

with open("BAI4.INP") as f:
    l, r = map(int, f.read().split())
m = isqrt(r)
sang = bytearray([1]) * (m + 1)
sang[0] = 0
if m >= 1:
    sang[1] = 0
for i in range(2, isqrt(m) + 1):
    if sang[i]:
        sang[i * i::i] = bytearray(len(range(i * i, m + 1, i)))
# số mũ e hợp lệ: e + 1 là số nguyên tố, e ≥ 2
mu = [e for e in range(2, 41) if all((e + 1) % q for q in range(2, e + 1))]
dem = 0
for p in compress(range(m + 1), sang):
    for e in mu:
        v = p ** e
        if v > r:
            break
        if v >= l:
            dem += 1
with open("BAI4.OUT", "w") as f:
    print(dem, file=f)`,
    hints: [
      'Số ước của n = p1^e1 * ... * pk^ek là (e1 + 1) * ... * (ek + 1). Tích này là số nguyên tố khi chỉ có một thừa số.',
      'Vậy n = p^e với e + 1 nguyên tố và e ≥ 2. Vì p^2 ≤ 10^12 nên chỉ cần sàng số nguyên tố tới 10^6.',
    ],
  }),
  real('dt-th21-e', 'th_thpt_21_e', 'HSG THPT Thanh Hóa 2021 - Giỏ hàng', 5, 'Quy hoạch động với giỏ 10 món', 'Giỏ 20 món chia đôi thành hai giỏ 10 món không thiệt, nên chỉ cần xét giỏ đúng 10 món hoặc món mua lẻ.', {
    de: 'Phải mua n món quà theo đúng thứ tự đã cho. Cứ 10 món mua liền nhau thì được gom thành một giỏ và được miễn tiền món rẻ nhất trong giỏ; mỗi món nằm trong nhiều nhất một giỏ. Món không nằm trong giỏ nào thì trả đủ tiền. Tìm số tiền ít nhất phải trả.',
    file: 'BAI5',
    format: ['Vào (BAI5.INP): n; dòng hai là n giá tiền theo thứ tự.', 'Ra (BAI5.OUT): số tiền ít nhất phải trả.'],
    io: [
      ['10\n5 3 8 1 9 2 7 4 6 10', '54'],
      ['3\n1 2 3', '6'],
      ['20\n1 1 1 1 1 1 1 1 1 1 9 9 9 9 9 9 9 9 9 9', '90', 'Hai giỏ 10 món.'],
      ['15\n9 9 9 9 9 1 9 9 9 9 9 9 9 9 9', '126', 'Giỏ nên chứa món rẻ.'],
      ['9\n1 2 3 4 5 6 7 8 9', '45', 'Chưa đủ mười món.'],
      ['10\n5 5 5 5 5 5 5 5 5 5', '45', 'Vừa đủ mười món.'],
      ['1\n7', '7', 'Chỉ có một món.'],
      ['11\n3 15 4 7 1 1 7 5 7 16 9\n', '74', 'Mười một món, chỉ miễn phí được một món.'],
      ['10\n500 300 800 1000 900 200 700 400 600 1000', '6200', 'Mọi giá đều từ 200 trở lên.'],
    ],
    large: [[() => {
      const r = rng(337);
      return `100000\n${seq(100000, () => r(1000000000) + 1)}`;
    }, '46192085499134', '100000 món.']],
    sol: `with open("BAI5.INP") as f:
    data = list(map(int, f.read().split()))
n = data[0]
a = data[1:1 + n]
dp = [0] * (n + 1)
for i in range(1, n + 1):
    dp[i] = dp[i - 1] + a[i - 1]
    if i >= 10:
        gio = a[i - 10:i]
        dp[i] = min(dp[i], dp[i - 10] + sum(gio) - min(gio))
with open("BAI5.OUT", "w") as f:
    print(dp[n], file=f)`,
    hints: [
      'Giỏ có 10k + r món luôn tách được thành k giỏ 10 món và r món lẻ mà không phải trả nhiều hơn.',
      'dp[i] = min(dp[i - 1] + a[i], dp[i - 10] + tổng 10 món cuối - món rẻ nhất trong 10 món đó).',
    ],
  }),

  // ===== HSG THPT Thanh Hóa 2022 (vào ra bằng tệp) =====
  real('dt-th22-a', 'th_thpt_22_a', 'HSG THPT Thanh Hóa 2022 - Robot', 1, 'Khoảng cách Chebyshev', 'Mỗi bước đi chéo giảm cả hai khoảng cách. Số bước ít nhất là khoảng cách lớn hơn trong hai trục.', {
    de: 'Robot đứng ở điểm (x1, y1) trên lưới ô vuông. Mỗi bước nó sang một trong tám điểm kề bên theo chiều ngang, dọc hoặc chéo. Tìm số bước ít nhất để tới điểm (x2, y2).',
    file: 'ROBOT',
    format: ['Vào (ROBOT.INP): dòng một là x1, y1; dòng hai là x2, y2.', 'Ra (ROBOT.OUT): số bước ít nhất.'],
    io: [
      ['1 1\n4 3', '3'],
      ['0 0\n0 0', '0'],
      ['-1000000000 -1000000000\n1000000000 1000000000', '2000000000', 'Tọa độ lớn nhất.'],
      ['5 -2\n5 7', '9', 'Chỉ đi dọc.'],
      ['0 0\n3 -3', '3', 'Chỉ cần đi chéo.'],
      ['4 5\n-2 5', '6', 'Đi ngang sang trái.'],
      ['1 1\n2 5', '4', 'Đi chéo rồi đi thẳng.'],
    ],
    sol: `with open("ROBOT.INP") as f:
    x1, y1, x2, y2 = map(int, f.read().split())
with open("ROBOT.OUT", "w") as f:
    print(max(abs(x1 - x2), abs(y1 - y2)), file=f)`,
    hints: ['Đi chéo trong khi cả hai tọa độ còn khác, rồi đi thẳng.', 'Đáp án là max(|x1 - x2|, |y1 - y2|).'],
  }),
  real('dt-th22-b', 'th_thpt_22_b', 'HSG THPT Thanh Hóa 2022 - Chia kẹo', 2, 'Lọc danh sách theo điều kiện', 'Chọn các túi có kẹo và chia hết cho 3. Mỗi bạn ăn một chiếc từ mỗi túi, phần còn lại chia đều cho ba bạn.', {
    de: 'Ba bạn có n túi kẹo. Các bạn chỉ mở những túi có kẹo và chia đều được cho ba người. Ở mỗi túi được mở, mỗi bạn ăn ngay một chiếc trong phần của mình, còn lại mang về. Cho biết mỗi bạn ăn bao nhiêu chiếc và mang về bao nhiêu chiếc.',
    file: 'CANDIES',
    format: ['Vào (CANDIES.INP): n; dòng hai là n số kẹo.', 'Ra (CANDIES.OUT): dòng một là số kẹo mỗi bạn ăn, dòng hai là số kẹo mỗi bạn mang về.'],
    io: [
      ['5\n3 6 1 0 9', '3\n3'],
      ['3\n1 2 4', '0\n0'],
      ['4\n0 0 3 30', '2\n9', 'Túi rỗng không được chọn.'],
      ['1\n3', '1\n0', 'Chỉ có một túi chia đều được.'],
      ['1\n0', '0\n0', 'Chỉ có một túi rỗng.'],
      ['3\n3 3 3', '3\n0', 'Ăn hết, không còn kẹo mang về.'],
      ['2\n9 0\n', '1\n2', 'Một túi chia đều được và một túi rỗng.'],
    ],
    large: [[() => {
      const r = rng(347);
      return `100000\n${seq(100000, () => r(10001))}`;
    }, '33617\n56119386', '100000 túi.']],
    sol: `with open("CANDIES.INP") as f:
    data = list(map(int, f.read().split()))
n = data[0]
tui = [x for x in data[1:1 + n] if x > 0 and x % 3 == 0]
an = len(tui)
mang_ve = (sum(tui) - 3 * an) // 3
with open("CANDIES.OUT", "w") as f:
    print(an, file=f)
    print(mang_ve, file=f)`,
    hints: ['Chỉ chọn túi có x > 0 và x % 3 == 0.', 'Mỗi bạn ăn bằng số túi. Phần còn lại là tổng - 3 x số túi, chia cho 3.'],
  }),
  real('dt-th22-c', 'th_thpt_22_c', 'HSG THPT Thanh Hóa 2022 - Mật mã', 3, 'Dấu hiệu chia hết cho 30', 'Chia hết cho 30 nghĩa là chia hết cho 3 và có chữ số cuối 0. Số lớn nhất là xếp các chữ số giảm dần.', {
    de: 'Cho số nguyên dương N. Dùng tất cả các chữ số của N, xếp lại theo thứ tự tùy ý để được số lớn nhất chia hết cho 30.',
    file: 'MATMA',
    format: ['Vào (MATMA.INP): số nguyên dương N.', 'Ra (MATMA.OUT): số lớn nhất chia hết cho 30 tạo từ các chữ số của N, không có thì -1.'],
    io: [
      ['5310', '5310'],
      ['123', '-1'],
      ['30', '30', 'Đã là bội của 30.'],
      ['1000', '-1', 'Có chữ số 0 nhưng không chia hết cho 3.'],
      ['9000000', '9000000', 'Nhiều chữ số 0.'],
      ['3', '-1', 'Không có chữ số 0.'],
      ['1020', '2100', 'Các chữ số chưa sắp xếp.'],
      ['60', '60', 'Số nhỏ đã thỏa mãn.'],
      ['708\n', '870', 'Ba chữ số khác nhau, cuối tệp có dấu xuống dòng.'],
    ],
    large: [
      [() => {
        const r = rng(349);
        const d = Array.from({ length: 2999 }, () => r(10));
        d.push(0);
        const s = d.reduce((x, y) => x + y, 0);
        d.push((3 - (s % 3)) % 3 || 3);
        return d.join('').replace(/^0+/, '9');
      }, '9999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999998888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888877777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777776666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666655555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555554444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444443333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333332222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000', 'Số có khoảng 3000 chữ số.'],
      [() => {
        const r = rng(353);
        return Array.from({ length: 3000 }, () => r(9) + 1).join('');
      }, '-1', 'Không có chữ số 0.'],
    ],
    sol: `with open("MATMA.INP") as f:
    s = f.read().strip()
if "0" in s and sum(int(c) for c in s) % 3 == 0:
    kq = "".join(sorted(s, reverse=True))
else:
    kq = "-1"
with open("MATMA.OUT", "w") as f:
    print(kq, file=f)`,
    hints: ['Bội của 30 phải tận cùng bằng 0 và có tổng chữ số chia hết cho 3.', 'Nếu thỏa, xếp các chữ số giảm dần: chữ số 0 tự nằm cuối.'],
  }),
  real('dt-th22-d', 'th_thpt_22_d', 'HSG THPT Thanh Hóa 2022 - Biến đổi dãy', 4, 'Điều kiện cần và đủ', 'Mỗi thao tác tăng tổng thêm k, nên số thao tác là tổng / k; một phần tử tăng nhiều nhất một lần mỗi thao tác.', {
    de: 'Ban đầu có dãy gồm n số 0. Mỗi thao tác chọn đúng k vị trí khác nhau và tăng số ở mỗi vị trí đó thêm 1. Có thể làm một số thao tác để dãy trở thành dãy b cho trước không?',
    file: 'EQLARRAY',
    format: ['Vào (EQLARRAY.INP): Q; mỗi test gồm dòng n, k và dòng dãy b.', 'Ra (EQLARRAY.OUT): mỗi test một dòng YES hoặc NO.'],
    io: [
      ['2\n3 2\n5 1 1\n2 2\n3 3', 'NO\nYES'],
      ['2\n3 3\n2 2 2\n3 1\n1 2 3', 'YES\nYES'],
      ['1\n1 1\n1000000000', 'YES', 'Một phần tử.'],
      ['1\n3 2\n4 1 1', 'NO', 'Tổng chia hết nhưng một phần tử quá lớn.'],
      ['2\n2 2\n3 3\n2 2\n3 4', 'YES\nNO', 'Tổng chẵn rồi tổng lẻ.'],
      ['1\n4 2\n4 1 1 2', 'YES', 'Số lớn nhất vừa bằng số thao tác.'],
      ['1\n4 2\n5 1 1 1', 'NO', 'Số lớn nhất vượt số thao tác đúng 1.'],
      ['2\n3 2\n4 4 1\n1 1\n4\n', 'NO\nYES', 'Dãy đầu có tổng lẻ, dãy sau chỉ có một số.'],
    ],
    large: [[() => {
      const r = rng(359);
      const tests: string[] = [];
      for (let t = 0; t < 20; t++) {
        const n = 5000;
        const k = 1 + r(n);
        const b = Array.from({ length: n }, () => r(1000000) + 1);
        if (t % 2 === 0) {
          let s = b.reduce((x, y) => x + y, 0);
          while (s % k !== 0) {
            b[r(n)] += 1;
            s += 1;
          }
        }
        tests.push(`${n} ${k}\n${b.join(' ')}`);
      }
      return `20\n${tests.join('\n')}`;
    }, 'NO\nNO\nYES\nNO\nNO\nNO\nNO\nNO\nNO\nNO\nYES\nNO\nYES\nNO\nNO\nNO\nNO\nNO\nYES\nNO', '20 test, mỗi test 5000 số.']],
    sol: `with open("EQLARRAY.INP") as f:
    data = f.read().split()
q = int(data[0])
pos = 1
kq = []
for _ in range(q):
    n, k = int(data[pos]), int(data[pos + 1])
    b = list(map(int, data[pos + 2:pos + 2 + n]))
    pos += 2 + n
    tong = sum(b)
    kq.append("YES" if tong % k == 0 and max(b) <= tong // k else "NO")
with open("EQLARRAY.OUT", "w") as f:
    print("\\n".join(kq), file=f)`,
    hints: [
      'Mỗi thao tác làm tổng tăng đúng k, nên tổng của b phải chia hết cho k, và số thao tác là T = tổng / k.',
      'Một phần tử tăng tối đa một lần mỗi thao tác nên cần max(b) ≤ T. Hai điều kiện này cũng là đủ.',
    ],
  }),
  real('dt-th22-e', 'th_thpt_22_e', 'HSG THPT Thanh Hóa 2022 - Mario', 5, 'Hai phía và mảng cộng dồn', 'Đường đi tốt nhất chỉ đổi chiều nhiều nhất một lần. Thử điểm quay đầu tại từng cây nấm, tổng sức mạnh trên đoạn đi qua lấy từ mảng cộng dồn.', {
    de: 'Trên một đường thẳng có N cây nấm, cây thứ i ở tọa độ X_i cho sức mạnh W_i. Mario đứng ở tọa độ X, đi được cả sang trái và sang phải, tổng quãng đường không quá K. Tới chỗ cây nấm nào thì nhận sức mạnh của cây đó, mỗi cây chỉ nhận một lần. Tìm tổng sức mạnh lớn nhất.',
    file: 'MARIO',
    format: ['Vào (MARIO.INP): dòng một là N, X, K; N dòng sau, mỗi dòng X_i và W_i.', 'Ra (MARIO.OUT): tổng sức mạnh lớn nhất.', 'Dữ liệu PyHero: N ≤ 50000.'],
    io: [
      ['3 0 4\n-1 5\n2 3\n3 10', '13'],
      ['2 5 1\n5 7\n10 1', '7'],
      ['1 0 1\n1000000 5', '0', 'Không tới được cây nào.'],
      ['3 0 10\n-3 4\n-3 6\n4 1', '11', 'Hai cây nấm cùng vị trí.'],
      ['6 3 11\n-4 6\n2 7\n5 7\n5 8\n-5 4\n-2 5\n', '33', 'Nấm ở cả hai phía của Mario.'],
      ['2 4 12\n10 5\n-5 6\n', '6', 'Đi một phía rồi quay lại phía kia.'],
      ['2 0 3\n-1 5\n1 7', '12', 'Vừa đủ sức đi cả hai phía.'],
      ['2 0 2\n-1 5\n1 7', '7', 'Chỉ đủ sức đi một phía.'],
      ['2 0 4\n-4 9\n4 9', '9', 'Hai cây nấm ở đúng tầm xa nhất.'],
      ['3 -2 20\n2 4\n-9 4\n6 7\n', '11', 'Không đủ sức đi hết cả hai phía.'],
    ],
    large: [[() => {
      const r = rng(367);
      return `50000 1234 300000\n${lines(50000, () => `${r(2000001) - 1000000} ${r(1000000000) + 1}`)}`;
    }, '3571828709205', '50000 cây nấm.']],
    sol: `from bisect import bisect_left, bisect_right

with open("MARIO.INP") as f:
    data = list(map(int, f.read().split()))
n, x, k = data[0], data[1], data[2]
nam = sorted((data[3 + 2 * i], data[4 + 2 * i]) for i in range(n))
toa_do = [p for p, _ in nam]
s = [0]
for _, w in nam:
    s.append(s[-1] + w)


def tong(lo, hi):
    return s[bisect_right(toa_do, hi)] - s[bisect_left(toa_do, lo)]


best = max(tong(x - k, x), tong(x, x + k))
for p in toa_do:
    d = abs(p - x)
    if 2 * d > k:
        continue
    if p <= x:
        best = max(best, tong(p, x + k - 2 * d))
    if p >= x:
        best = max(best, tong(x - (k - 2 * d), p))
with open("MARIO.OUT", "w") as f:
    print(best, file=f)`,
    hints: [
      'Đổi chiều nhiều lần chỉ tốn đường. Mario đi một phía một đoạn d, quay lại, rồi đi tiếp phía kia K - 2d.',
      'Sắp xếp cây nấm theo tọa độ, lập mảng cộng dồn; thử điểm quay đầu tại từng cây nấm và tính tổng đoạn bằng bisect.',
    ],
  }),

  // ===== HSG THPT Nam Định 2020-2021 (vào ra bằng tệp) =====
  real('dt-nd2021-a', 'nd_thpt_2021_a', 'HSG THPT Nam Định 2020-2021 - Số gần hoàn hảo', 4, 'Tổng các ước qua phân tích thừa số nguyên tố', 'Tổng các ước của p1^e1 ... pk^ek bằng tích (1 + p + ... + p^e) của từng thừa số, nên chỉ cần phân tích ra thừa số nguyên tố.', {
    de: 'Số nguyên dương a được gọi là số gần hoàn hảo nếu hai lần a không lớn hơn tổng tất cả các ước dương của a (kể cả 1 và a). Tìm các số gần hoàn hảo trong N số đã cho.',
    file: 'GHH',
    format: ['Vào (GHH.INP): N; N dòng sau, mỗi dòng một số (≤ 10^6).', 'Ra (GHH.OUT): số lượng số gần hoàn hảo, rồi các số đó theo thứ tự, mỗi số một dòng.', 'Dữ liệu PyHero: N ≤ 2000.'],
    io: [
      ['4\n6\n10\n18\n7', '2\n6\n18'],
      ['2\n1\n2', '0'],
      ['3\n12\n12\n945', '3\n12\n12\n945', 'Số lặp lại và số lẻ.'],
      ['2\n1000000\n999983', '1\n1000000', 'Số lớn.'],
      ['1\n6', '1\n6', 'Chỉ có một số và thỏa mãn.'],
      ['3\n8\n10\n14', '0', 'Không có số nào thỏa mãn.'],
      ['5\n2\n190\n27\n197\n252\n', '1\n252', 'Có số chẵn không thỏa mãn.'],
      ['6\n78\n285\n2\n80\n7\n17', '2\n78\n80', 'Có số gần hoàn hảo đứng ngay đầu danh sách.'],
    ],
    large: [[() => {
      const r = rng(373);
      return `2000\n${lines(2000, () => r(1000000) + 1)}`;
    }, '495\n968106\n814470\n153780\n882596\n647020\n612732\n940560\n109896\n871128\n931504\n551120\n81588\n768792\n39972\n225480\n235524\n387894\n275976\n145208\n302850\n206830\n643132\n171570\n336020\n358284\n567228\n866298\n491994\n192126\n915774\n68220\n286254\n635478\n956620\n683994\n448206\n757224\n265216\n102162\n598416\n69252\n415230\n611118\n465978\n527300\n769962\n146574\n4160\n119728\n834880\n799944\n292820\n308748\n405360\n93080\n56264\n90810\n457140\n658536\n634576\n516360\n74528\n909420\n573732\n915582\n955368\n316416\n50160\n792\n631020\n534678\n37888\n503826\n785508\n239148\n64662\n91530\n119644\n731166\n756276\n497046\n108010\n798174\n905778\n545524\n619596\n230028\n530580\n921366\n952518\n495282\n258390\n740202\n323586\n970146\n173256\n880758\n50500\n62650\n25848\n486312\n259200\n618400\n960860\n490236\n709734\n778026\n764092\n823180\n138246\n49272\n213618\n138432\n647112\n302052\n816272\n634266\n972030\n802368\n593120\n220446\n109980\n872058\n615880\n980064\n505464\n439350\n648550\n920988\n56592\n46866\n649935\n352086\n143238\n474888\n512604\n274752\n438160\n495900\n390966\n737250\n663992\n520860\n815946\n80094\n753354\n218082\n823616\n193650\n20230\n558876\n518484\n213100\n533742\n710652\n81882\n404640\n804272\n240020\n910350\n661160\n370320\n677178\n385878\n914322\n391746\n139496\n541848\n289040\n949900\n600495\n352040\n774780\n205780\n30894\n638932\n124124\n905514\n811510\n963160\n322980\n674496\n76482\n310976\n631068\n359388\n464838\n108668\n402240\n524010\n353912\n522200\n207600\n495810\n373032\n714840\n979600\n523092\n59440\n365688\n809682\n575708\n645890\n771840\n590328\n808152\n435140\n821796\n188178\n901806\n222924\n66378\n597936\n631188\n503196\n775080\n806652\n783100\n150724\n67520\n213708\n113540\n926032\n524088\n418740\n532610\n410788\n62930\n698370\n998272\n367524\n969630\n145602\n639594\n989856\n390544\n424842\n635538\n861070\n738132\n586250\n183020\n707260\n684168\n304644\n501918\n46092\n622074\n317232\n87936\n359156\n66798\n262064\n37578\n394134\n832812\n471700\n217056\n853758\n173400\n87864\n373476\n100448\n985852\n716232\n678568\n933570\n262044\n907524\n744920\n342944\n366444\n647860\n339438\n245874\n149540\n211616\n117312\n975980\n640304\n730492\n5700\n430440\n840532\n444184\n605550\n613496\n698082\n642324\n178540\n733172\n943670\n402762\n834270\n680460\n956358\n336510\n861822\n25280\n418632\n320922\n771672\n577850\n902148\n385152\n88992\n164920\n157266\n456064\n241518\n999828\n445812\n349916\n136212\n46824\n46026\n301264\n601600\n939480\n289616\n560982\n875064\n844100\n543130\n745638\n136872\n831404\n490644\n839184\n416448\n608958\n690420\n622854\n421122\n210876\n566442\n677406\n398160\n701750\n616928\n524046\n101584\n115818\n114220\n655536\n697656\n432402\n45216\n843198\n727074\n923046\n194850\n78080\n968856\n651348\n757288\n980064\n19590\n284664\n748650\n411740\n185814\n67704\n419180\n75078\n94472\n266688\n478884\n386740\n476004\n847398\n417664\n978552\n767928\n883876\n313160\n430808\n856314\n994170\n861498\n520870\n326208\n647646\n659040\n885906\n811626\n525210\n49616\n417750\n5166\n592648\n659436\n589926\n19326\n628932\n972834\n631050\n595160\n131940\n411588\n72528\n268032\n556620\n707424\n926796\n162084\n523632\n431694\n563730\n236780\n229856\n339024\n719856\n742890\n853370\n698130\n942392\n915112\n89928\n352848\n432822\n634854\n581504\n308076\n440238\n548780\n885160\n954234\n538338\n844236\n883110\n963248\n33966\n927210\n338440\n963762\n870368\n110488\n297390\n228210\n904580\n137994\n734274\n54330\n450846\n303666\n515214\n716376\n719298\n471756\n635214\n69020\n294912\n823554\n996300\n421596\n170820\n515140\n865424\n951510\n968664\n618762\n897720\n53592\n418476\n95576\n998752\n65912\n871264\n890072\n201840\n271304\n800900\n526668\n734060\n349180\n970488\n635852\n403100\n746360\n993438\n722622\n252546\n844524\n960390\n339012\n362388\n337812\n269364\n43008\n992128\n501108\n4032\n839260\n675430', '2000 số tới 10^6.']],
    sol: `with open("GHH.INP") as f:
    data = list(map(int, f.read().split()))
n = data[0]
nt = [p for p in range(2, 1001) if all(p % q for q in range(2, int(p ** 0.5) + 1))]


def tong_uoc(x):
    kq = 1
    for p in nt:
        if p * p > x:
            break
        if x % p == 0:
            luy_thua, tong = 1, 1
            while x % p == 0:
                x //= p
                luy_thua *= p
                tong += luy_thua
            kq *= tong
    if x > 1:
        kq *= x + 1
    return kq


ket_qua = [a for a in data[1:1 + n] if 2 * a <= tong_uoc(a)]
with open("GHH.OUT", "w") as f:
    print(len(ket_qua), file=f)
    for a in ket_qua:
        print(a, file=f)`,
    hints: [
      'Tổng các ước tính được khi duyệt ước tới căn bậc hai, nhưng với nhiều số thì nên phân tích thừa số nguyên tố.',
      'Tổng ước của p^e là 1 + p + ... + p^e; của cả số là tích các tổng đó.',
    ],
  }),
  fromBank('dt-nd2021-b', 'nd_thpt_2021_b', 'HSG THPT Nam Định 2020-2021 - Số Đặc Biệt', 'b11-63', 'SDB', 'Số đặc biệt là số chỉ xuất hiện đúng một lần trong dãy. Đếm và in các số đặc biệt theo thứ tự trong dãy.', `from collections import Counter

with open("SDB.INP") as f:
    data = f.read().split()
n = int(data[0])
a = data[1:1 + n]
dem = Counter(a)
db = [x for x in a if dem[x] == 1]
with open("SDB.OUT", "w") as f:
    print(len(db), file=f)
    for x in db:
        print(x, file=f)`),
  real('dt-nd2021-c', 'nd_thpt_2021_c', 'HSG THPT Nam Định 2020-2021 - Trò chơi', 3, 'Sắp xếp ổn định theo khóa', 'Hàm sorted của Python giữ nguyên thứ tự các phần tử có khóa bằng nhau, đúng yêu cầu "chọn trước được quà trước".', {
    de: 'N người chơi lần lượt chọn một mã gồm chữ cái và chữ số. Mã có ít chữ số hơn được nhận quà trước; nếu số chữ số bằng nhau thì ai chọn trước được nhận trước. In các mã theo thứ tự nhận quà.',
    file: 'TROCHOI',
    format: ['Vào (TROCHOI.INP): N; N dòng sau, mỗi dòng một mã.', 'Ra (TROCHOI.OUT): các mã theo thứ tự nhận quà, mỗi mã một dòng.', 'Dữ liệu PyHero: N ≤ 500.'],
    io: [
      ['3\nab12\nx9\nq', 'q\nx9\nab12'],
      ['2\nA1\nB2', 'A1\nB2'],
      ['1\n2024', '2024', 'Một khách hàng.'],
      ['4\n1a2\nb\n33c\nd4', 'b\nd4\n1a2\n33c', 'Số chữ số bằng nhau giữ thứ tự.'],
      ['2\n1ba2a\n2\n', '2\n1ba2a', 'Có mã chỉ gồm một chữ số.'],
      ['3\n2\n1\n0', '2\n1\n0', 'Các mã có số chữ số bằng nhau.'],
      ['3\n12345678901\nab\n1', 'ab\n1\n12345678901', 'Có mã nhiều hơn mười chữ số.'],
      ['2\n2\nb\n', 'b\n2', 'Một mã chỉ có chữ số và một mã chỉ có chữ cái.'],
    ],
    large: [[() => {
      const r = rng(379);
      const chars = 'abcdefXYZ0123456789';
      return `500\n${lines(500, () => Array.from({ length: 3 + r(8) }, () => chars[r(chars.length)]).join(''))}`;
    }, 'Zbe\ncdZ\nYfc\ndcX\neae\ncXd\nbZZ\nZea\ncbc\ndYZc\nYac\nYYZ5cZ\nXdadfX1\nf0ZYf\needYY0\n5df\ne7d\neX3\nbYXc0dZ\n9ca\n6fea\ned4\nf7f\nda9\nZ2ee\nc9d\n4aZa\ncY8\ncZc4XcYZde\nXZ9bX\nd3ZebZd\ndZ6fZYf\n6Xe\nXX1\n2Ycf\nYf3\n0XZ\n2dc\nXbb4\nbaaXb7\neZabcYe2\ndZe6\nZZ6\nbY4\nefbeZ0\nYY0\ndee0c\nYfX2\n5XZ\nbc1df\nfXe3f\nf0c\n6af\n7dfb\nbe7\nXa3b\nfe5Ybd\nY6c\na9eZ\nff0aa\nac2\nZ2aed\nX0ZeaZa\nca4Yf1XZX\n72c\n2YXX4\n30c\n52c\nab8c9\n7a3\neadbX2Y8\n0XX9Z\nf4b2\nXX10\nd14\ndaZf8ecd4\n11Z\nff87d\nfYY4a4\nc07\naX75\nd10\nf0b7\nZa17\nZ4Z1ZaaXX\n5Z6\nf6Z2f\n43fa\nb64c\nfae5dfd7\n4Z7\n5Yf1Ye\nc92X\nYXY13YZ\nY5bf1\nbceab13\n8aaY8\n0eXbaeY0\nb68\n6f7aXXX\nb71\nXeX00X\nd8e0\nbZb66a\nX4fd7\nX23\n1d1bY\n9YXe5X\nXYY4Yec1b\n89cc\nYYYf8c8\nf59\n1cYbf5\n4f7X\n64cbe\nd9Zed4b\nY08\n1a5\nXcdb93f\n1fX8d\neb53d\naXdZ27Z\n68Za\nfY5dX8b\ndcaf18Yed\ne51ae\n02d\ned3Z7c\n3af6f\n7eZ6\n6XZ1\n97a\neYfY01\n0c1efY\n1a7\nZ76d\nebcX79cYdY\nX1e9\n5XY0e\nc20\n0d7Z\n3X6Y\n3fb3c\n27X\n81aed\nZ2ce4\nf6aadc7\nZ95cc\na70\nf52c\ndaeafa54Z\nb42\nf9d2Yc\ne98\n3dd8Z\ndYd24d\nXd2ZYX6\n62d\n6ab6fYY\nfeZ60YZeb\n3f0\n0ZZ9Y\n1ZdZ7\n7cb7\nbf516\nd4XXY4Z8XY\n58Xb3\n55a1\n9da1cf7Zcb\n3fd5c5d\n3Xbb56\n7Ye2YaY6\n603\nce2b9eaX6a\n8de9Xa7c\n7e8Yc1ea\n2b4Xb2\n95Y8Z\n216\nX94e3ZYcZe\nce2cZ61\n5a65\n9Yd48\n3b22f\n8Z3d4bcX\nZ1YcY72\na7ff23\n578\ned85Zb4fX\nf4cXeX70\n3eZ1f8\nZ64d0\nYd10Z8ccbZ\n9acb29c\n7f4X1db\nf3Zfa09a\nbd7ea72\n5e94c\n3feZ16e\n2fYbY68cb\n339\n725\n4a7d7YfXZ\neYZa375\nZY6cc73d\nd1c0ef0\n0a5ccfZX2\nfaYbceb450\n99c2Zff\ndYabZ14X3\neX764\n8c63\nefbf085\nd3c55\n9Y75\nX77eZ1\nfcZ3Y35f\nc28Y9d\n644beYaa\ncd96d9\naaYY5eXY78\n06ZY6\nfZ597ee\n62ae6c\ne05ecYZcY0\n7Xc2ca9c\nd861ee\nc10fc3\nY6ffXf7XZ8\n55c2Xc\nX126baZX\nd4Za7Y5\nd3ae3X6ed\n632\nX114f\nX5bf83\n5aX96d\n2dd4c7aa\nac7Xd3cdd6\n5eb42\n7Xf5fZ4b\nY4Y60d\n4e99d\n958\n77f5f\nd424f\n81Y7ZYY\nbZb667bc\nbfaY83XYc4\n75ce7\n898Y\n620\ne33b8Yc\n30afYX8\neaf881c\n5bb12e\nZY0Y4c5\nZc2Y70\nc245\n908\n95Y9f\n14efa2d\nX458\nbd64Z7\nY95X5\nZf532Zc\nY8b43X\n8Y61\n39Xc7\nZdf87a6aZ\nd5aaZ59\n564\nYec2dY4bd8\n13e8c\n33ea2\na5eae65b\n19df7Zbab\n8fc47\nfYe8X9Z7\nYed552a2\nY5e587fb\n0YdYc554\n0X2Yc3e2a\nc13f44\nb3a764\nd06e96\nYc30YX26ec\n2Y700\nX246efae1\nX9bdf471\n278Y1\n4058Y\na5397a\n66Yf0c6\n1Z8fd05aX\n87ed6d9\n45bceb56\n5bb56c5e\ndc0de4a3a1\n6f7bX7Zc0\nf4697cfX\ncafbZ7c621\n23ef99c\n361bc9ZZ\n72c63\n7015\n8d9ae17d\nf37Y06aYdX\n3bece9Z73e\nc0cfb9Z44\n7bbf180\nfX6d8c1be9\n3c36Zf5\nYXc80Y71Y\n7aaf5b2aZ6\n2ab22c3f\n826X3f\n8f13Zdc8\n9ef65db0\nb5747\n08Y1ZYd3a\n540e0\nX71Y96\n9c25Zd7\nY7538fb\n682ZX5XbX\n0732\n859a7a\ne193d6\nd7c194cZ\n50Zd1YZ0\nc700Y6\n2b1bf3eY5\nb5c8e1fZc4\nZe89Y7Zb5f\nY7Z449\n9ca626\nYc26cZ9Z4\n008d2\n56bf3X3\n9ec1Yc42\n53eZ3d7\nc5477\nf3667\n6930\nXdZ0f195\n6b87Y8\nX8a4fb39a\nYYd181da9Z\ncb450e4\n0d5aZfdb56\nc278e3\n29Xd08Xc\nacX2254a\n52Y9XZ9Y\naae61bY12\nY71c53\na1Za789\naa0Y1Xb13\nZ0113ef\n9e7Z5e8d\n4392\n48d88\n07fd3Z8\nd5Y27Xd4\n7d94eZ8\n3X2c41Ya\n67d1cef6\n46b59\nc55X8c3bf\n9750d\n8f492\n8X92b3\n3e5Y55\n49b34c2\n5bX28c6Z1\n88f865\n0Y9c44Z7\n3cf53Z64a\n3c39X62\n39494f\n1fZ665Z9\nZ2Ye00dY20\n023fY18fbX\n716d85f\n400faY06\n58bY6a97\n9e14c4ff2\n2X61c42cc\n52210X\nY56bYb376a\nacY337f17Z\naa50X5d82\n8eb1a6dY60\nbcdc4Z8326\nef2d2506\n35ZZ22e9\nZ2fa6027\nb1285Yd6\nc00c1f63\n63YYb569\n8e151a8\nb38e9bY21\nd72ba9c74Y\nd6Z9Z5f14X\nY41X715\n8fX1028\nf96110\n47190\nXae117c99Y\n75Y77db0Xf\n180aZ2e6fe\nZ025c56Yef\n140bZ4Z9\nd79772dXe\nbe83Z042\n2Z5859\n74f249aYX\n700Zd6dY6\n22bZ19ac4c\nY21b036da\ne85e0f3X6\n88YZ2d98\n8Z9Xe5b28f\ncfX23006\n3a34d59c\nf06dXb70f0\n51198\nf206Z6X3\n3c8Ya44ec3\n49739\nfX34170aZb\n4c806a3\nZ780fd45\n63069fb\nY549X6c1Yc\n493501\n9d28019b\nef655443Y\n1c82309\n09Z1X575\n6b67893\n8X9XY252Y5\n75YeX86f83\n71a7081ec\n879dc0de32\ndb526f7b50\n31f1d0Y14f\n57ZcYa0315\n455Y6f91\n9a21919a\n4fd85Z700\ne87f5949ba\n298bec0d74\n771df79Zd9\n59ZX29d5Z5\n10d9a532\n424Y214\n4e206XX11\n9708ce62\n0XZ6a893a7\nd194c2a28\n93d60bc4f8\nd08a866a2\ne065db555e\nYa05e92e21\nXY43843eb5\n74YY6331\nZ523Xa387b\n312X8b7f5\n31c042X1fd\n01a943d9\n03d2939d\nd38f30e4b5\n4f31812Z\nZ803X92b3a\nbY427766c\n090a684f\n37ad566a3b\nXa4245d07\n7883031\na417b91Y27\n743219d8\n8080418\n6789678e\n532a8397Y\ne099c1876d\n581968d2c\nc30c93524\nc9076Ya437\n16b08f143b\n5fb182777\n3361f067b\n8f075152\n14848fa651\n012Ya67474\n432185499f\n712699732\n676756181\n7374465926', '500 khách hàng.']],
    sol: `with open("TROCHOI.INP") as f:
    dong = f.read().split("\\n")
n = int(dong[0])
ma = [s.strip() for s in dong[1:1 + n]]
ma.sort(key=lambda s: sum(c.isdigit() for c in s))
with open("TROCHOI.OUT", "w") as f:
    print("\\n".join(ma), file=f)`,
    hints: ['Khóa sắp xếp là số ký tự chữ số trong mã.', 'list.sort giữ nguyên thứ tự các phần tử có khóa bằng nhau (sắp xếp ổn định).'],
  }),
  real('dt-nd2021-d', 'nd_thpt_2021_d', 'HSG THPT Nam Định 2020-2021 - Work', 4, 'Quy hoạch động một chiều', 'Người thứ i hoặc làm một mình, hoặc làm cùng người i - 1. dp[i] chỉ phụ thuộc dp[i - 1] và dp[i - 2].', {
    de: 'Có N người đứng thành hàng, ai cũng phải làm một việc, các lượt làm nối tiếp nhau. Người thứ i làm một mình mất t_i phút. Hai người đứng cạnh nhau i và i + 1 có thể làm chung một lượt hết p_i phút. Tìm tổng thời gian ít nhất để mọi người làm xong.',
    file: 'WORK',
    format: ['Vào (WORK.INP): N; dòng hai là N số t_i; dòng ba là N - 1 số p_i.', 'Ra (WORK.OUT): tổng thời gian ít nhất.', 'Dữ liệu PyHero: N ≤ 100000.'],
    io: [
      ['3\n5 5 5\n4 20', '9'],
      ['2\n10 10\n15', '15'],
      ['1\n7\n', '7', 'Một công nhân, dòng ba trống.'],
      ['4\n1 100 100 1\n100 3 100', '5', 'Ghép đôi ở giữa.'],
      ['3\n10 10 10\n5 30', '15', 'Nên ghép hai người đầu.'],
      ['3\n10 10 10\n30 5', '15', 'Nên ghép hai người cuối.'],
      ['4\n10 10 10 10\n5 1 5', '10', 'Cặp nhanh nhất ở giữa chưa chắc nên chọn.'],
      ['2\n38 4\n89\n', '42', 'Không nên ghép hai người.'],
    ],
    large: [[() => {
      const r = rng(383);
      return `100000\n${seq(100000, () => r(60) + 1)}\n${seq(99999, () => r(100) + 1)}`;
    }, '1598773', '100000 công nhân.']],
    sol: `with open("WORK.INP") as f:
    data = list(map(int, f.read().split()))
n = data[0]
t = data[1:1 + n]
p = data[1 + n:n + n]
dp = [0] * (n + 1)
dp[1] = t[0]
for i in range(2, n + 1):
    dp[i] = min(dp[i - 1] + t[i - 1], dp[i - 2] + p[i - 2])
with open("WORK.OUT", "w") as f:
    print(dp[n], file=f)`,
    hints: [
      'dp[i] là thời gian ít nhất cho i người đầu.',
      'dp[i] = min(dp[i - 1] + t_i, dp[i - 2] + p_{i-1}). Khi N = 1 dòng ba không có số nào: đọc cả tệp bằng read().split() cho an toàn.',
    ],
  }),

  // ===== HSG THPT Nam Định 2021-2022 (vào ra bằng tệp) =====
  real('dt-nd2122-a', 'nd_thpt_2122_a', 'HSG THPT Nam Định 2021-2022 - Tặng quà', 3, 'Số hoàn thiện', 'Số hoàn thiện nhỏ hơn 3 x 10^5 rất ít. Tính trước chúng một lần rồi kiểm tra từng vé bằng tập hợp.', {
    de: 'Số hoàn thiện là số nguyên dương bằng tổng các ước dương nhỏ hơn chính nó, ví dụ 6 = 1 + 2 + 3. Có N người, mỗi người cầm một vé có ghi số. Người có số vé là số hoàn thiện được nhận quà. Cho biết số người được quà và số vé của họ.',
    file: 'QUA',
    format: ['Vào (QUA.INP): N; dòng hai là N số trên vé.', 'Ra (QUA.OUT): số người được quà; nếu có, dòng hai là các số vé đó theo thứ tự, cách nhau dấu cách.'],
    io: [
      ['5\n6 7 28 6 12', '3\n6 28 6'],
      ['3\n1 2 3', '0'],
      ['4\n496 8128 8127 1', '2\n496 8128', 'Số hoàn thiện lớn hơn.'],
      ['6\n496 28 6 7 3 496\n', '4\n496 28 6 496', 'Có số vé lặp lại.'],
      ['1\n6', '1\n6', 'Chỉ có một vé và được quà.'],
      ['1\n1', '0', 'Chỉ có vé số 1.'],
      ['5\n2 28 6 8128 14\n', '3\n28 6 8128', 'Ba vé được quà nằm giữa hai vé không được.'],
    ],
    large: [[() => {
      const r = rng(389);
      const a = Array.from({ length: 300000 }, () => r(299999) + 1);
      const perfect = [6, 28, 496, 8128];
      for (let i = 0; i < 30; i++) a[r(300000)] = perfect[r(4)];
      return `300000\n${a.join(' ')}`;
    }, '31\n28 28 8128 28 28 496 8128 6 496 496 28 8128 496 6 28 496 28 28 496 496 8128 28 496 496 496 496 6 8128 6 496 8128', '300000 vé: tính tổng ước cho từng vé sẽ chậm.']],
    sol: `with open("QUA.INP") as f:
    data = list(map(int, f.read().split()))
n = data[0]
# Số hoàn thiện chẵn có dạng 2^(p - 1) * (2^p - 1) với 2^p - 1 nguyên tố (Euclid - Euler)
hoan_thien = set()
for p in range(2, 20):
    m = 2 ** p - 1
    if all(m % d for d in range(2, int(m ** 0.5) + 1)):
        hoan_thien.add(2 ** (p - 1) * m)
duoc = [a for a in data[1:1 + n] if a in hoan_thien]
with open("QUA.OUT", "w") as f:
    print(len(duoc), file=f)
    if duoc:
        print(" ".join(map(str, duoc)), file=f)`,
    hints: [
      'Có thể sàng tổng ước cho mọi số tới 3 x 10^5, hoặc tìm trước các số hoàn thiện trong phạm vi này.',
      'Lưu các số hoàn thiện vào một set, rồi giữ các vé có số nằm trong set theo đúng thứ tự.',
    ],
  }),
  real('dt-nd2122-b', 'nd_thpt_2122_b', 'HSG THPT Nam Định 2021-2022 - Chọn bi', 3, 'Tham lam theo số bi mỗi hộp', 'Giá mỗi hộp như nhau nên lấy hộp nhiều bi nhất trước.', {
    de: 'Có M loại hộp bi. Loại thứ i có a_i hộp, mỗi hộp đựng b_i viên. Được chọn N hộp, và tổng số hộp luôn đủ để chọn. Tìm số bi nhiều nhất có được.',
    file: 'CHONBI',
    format: ['Vào (CHONBI.INP): N và M; M dòng sau, mỗi dòng số hộp a_i và số bi mỗi hộp b_i.', 'Ra (CHONBI.OUT): số bi nhiều nhất trong N hộp.'],
    io: [
      ['4 2\n3 5\n2 8', '26'],
      ['1 1\n10 7', '7'],
      ['5 3\n1 1\n1 2\n10 3', '15', 'Loại nhiều bi nhất đủ hộp.'],
      ['6 3\n2 100000\n2 1\n5 99999', '599996', 'Số bi lớn.'],
      ['3 2\n2 2\n2 17\n', '36', 'Lấy hết loại nhiều bi nhất rồi lấy thêm loại khác.'],
      ['3 2\n1 5\n2 7', '19', 'Lấy hết mọi hộp.'],
      ['2 2\n1 9\n5 10', '20', 'Phải so theo giá trị số.'],
    ],
    large: [[() => {
      const r = rng(397);
      return `10000 10000\n${lines(10000, () => `${r(100000) + 1} ${r(100000) + 1}`)}`;
    }, '999750000', '10000 loại bi.']],
    sol: `with open("CHONBI.INP") as f:
    data = list(map(int, f.read().split()))
n, m = data[0], data[1]
loai = sorted(((data[3 + 2 * i], data[2 + 2 * i]) for i in range(m)), reverse=True)
tong = 0
for bi, hop in loai:
    lay = min(hop, n)
    tong += lay * bi
    n -= lay
    if n == 0:
        break
with open("CHONBI.OUT", "w") as f:
    print(tong, file=f)`,
    hints: ['Sắp xếp các loại theo số bi mỗi hộp giảm dần.', 'Lấy hết hộp của loại nhiều bi nhất, tới khi đủ N hộp.'],
  }),
  real('dt-nd2122-c', 'nd_thpt_2122_c', 'HSG THPT Nam Định 2021-2022 - Dãy đẹp', 3, 'Đếm tần suất bằng từ điển', 'Mỗi giá trị v được xét riêng: xuất hiện ít nhất v lần thì giữ đúng v, ngược lại xóa hết.', {
    de: 'Dãy đẹp là dãy mà mọi giá trị v có trong dãy đều xuất hiện đúng v lần. Dãy rỗng cũng là dãy đẹp. Cần xóa ít nhất bao nhiêu số để dãy đã cho trở thành dãy đẹp?',
    file: 'DAYDEP',
    format: ['Vào (DAYDEP.INP): N; dòng hai là N số nguyên không âm.', 'Ra (DAYDEP.OUT): số phần tử ít nhất cần xóa.'],
    io: [
      ['6\n3 3 1 2 3 3', '2'],
      ['3\n0 1 1', '2'],
      ['1\n1', '0', 'Đã là dãy đẹp.'],
      ['4\n4 4 4 4', '0'],
      ['5\n1000000 1 2 2 0', '2', 'Có số 0 và số rất lớn.'],
      ['3\n0 0 0', '3', 'Chỉ có số 0.'],
      ['4\n2 2 2 1', '1', 'Có số xuất hiện nhiều hơn giá trị của nó.'],
      ['2\n5 5', '2', 'Số xuất hiện ít hơn giá trị của nó.'],
    ],
    large: [[() => {
      const r = rng(401);
      return `100000\n${seq(100000, () => (r(3) ? r(500) : r(1000001)))}`;
    }, '91067', '100000 số.']],
    sol: `from collections import Counter

with open("DAYDEP.INP") as f:
    data = list(map(int, f.read().split()))
n = data[0]
xoa = 0
for v, c in Counter(data[1:1 + n]).items():
    xoa += c - v if c >= v else c
with open("DAYDEP.OUT", "w") as f:
    print(xoa, file=f)`,
    hints: ['Đếm số lần xuất hiện c của mỗi giá trị v.', 'Nếu c ≥ v thì xóa c - v, ngược lại xóa cả c. Giá trị 0 luôn phải xóa hết.'],
  }),
  real('dt-nd2122-d', 'nd_thpt_2122_d', 'HSG THPT Nam Định 2021-2022 - Chọn đội tuyển', 3, 'Tổ hợp theo nhóm chữ cái đầu', 'Chỉ chữ cái đầu quan trọng: đếm số tên theo từng chữ H, S, G, P, T, rồi cộng tích cho mọi bộ ba chữ khác nhau.', {
    de: 'Cho tên của N học sinh, viết bằng chữ in hoa. Cần chọn 3 học sinh có tên bắt đầu bằng ba chữ cái khác nhau, đều thuộc nhóm chữ H, S, G, P, T. Đếm số cách chọn, không tính thứ tự.',
    file: 'CHONDOI',
    format: ['Vào (CHONDOI.INP): N; N dòng sau, mỗi dòng một tên viết hoa.', 'Ra (CHONDOI.OUT): số cách chọn 3 học sinh thỏa điều kiện.'],
    io: [
      ['4\nHA\nSB\nGC\nAD', '1'],
      ['5\nHAI\nHOA\nTAM\nPHU\nLAN', '2'],
      ['2\nHA\nSB', '0', 'Chưa đủ ba người.'],
      ['6\nHA\nHB\nSA\nSB\nGA\nGB', '8', 'Mỗi chữ cái có hai người.'],
      ['5\nHA\nSA\nGA\nPA\nTA', '10', 'Mỗi chữ cái đầu có đúng một bạn.'],
      ['3\nHA\nHB\nSC', '0', 'Có hai bạn trùng chữ cái đầu.'],
      ['3\nAH\nBS\nCG', '0', 'Chữ cái cần tìm không đứng đầu tên.'],
    ],
    large: [[() => {
      const r = rng(409);
      const letters = 'HSGPTABCXY';
      return `100000\n${lines(100000, (i) => `${letters[r(letters.length)]}${[...i.toString(26)].map((c) => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[parseInt(c, 26)]).join('')}`)}`;
    }, '9985924300670', '100000 học sinh: thử mọi bộ ba sẽ quá chậm.']],
    sol: `from itertools import combinations

with open("CHONDOI.INP") as f:
    dong = f.read().split()
n = int(dong[0])
dem = {c: 0 for c in "HSGPT"}
for ten in dong[1:1 + n]:
    if ten[0] in dem:
        dem[ten[0]] += 1
cach = sum(dem[x] * dem[y] * dem[z] for x, y, z in combinations("HSGPT", 3))
with open("CHONDOI.OUT", "w") as f:
    print(cach, file=f)`,
    hints: ['Đếm số tên bắt đầu bằng mỗi chữ H, S, G, P, T.', 'Với mỗi bộ ba chữ khác nhau (10 bộ), số cách là tích ba số đếm. Cộng lại.'],
  }),

  // ===== HSG THPT Nam Định 2022-2023 (vào ra bằng tệp) =====
  fromBank('dt-nd2223-a', 'nd_thpt_2223_a', 'HSG THPT Nam Định 2022-2023 - Số đẹp', 'b4-61', 'SODEP', 'Số tự nhiên N được gọi là số đẹp nếu tổng các chữ số của N có chữ số hàng đơn vị là 9. Cho N, hãy cho biết N có phải số đẹp không.', `with open("SODEP.INP") as f:
    n = f.read().strip()
t = sum(int(c) for c in n)
with open("SODEP.OUT", "w") as f:
    print(1 if t % 10 == 9 else 0, file=f)`),
  real('dt-nd2223-b', 'nd_thpt_2223_b', 'HSG THPT Nam Định 2022-2023 - Chuỗi Thu Gọn', 3, 'Nén các đoạn ký tự giống nhau', 'Duyệt xâu theo từng đoạn ký tự giống nhau liên tiếp; itertools.groupby tách sẵn các đoạn đó.', {
    de: 'Thu gọn một xâu như sau: mỗi đoạn gồm k ký tự giống nhau đứng liền nhau được thay bằng số k rồi tới ký tự đó; ký tự đứng một mình thì giữ nguyên. Ví dụ AAAB thành 3AB. Hãy thu gọn từng xâu trong tệp.',
    file: 'THUGON',
    format: ['Vào (THUGON.INP): nhiều dòng, mỗi dòng một xâu chữ in hoa.', 'Ra (THUGON.OUT): mỗi dòng là xâu thu gọn tương ứng.'],
    io: [
      ['AAAB\nC', '3AB\nC'],
      ['XYZZZZ', 'XY4Z'],
      ['AAAAAAAAAAAA', '12A', 'Đoạn dài hơn 9 ký tự.'],
      ['ABABAB\nZZ', 'ABABAB\n2Z', 'Không có ký tự lặp liền nhau.'],
      ['AA\nAA', '2A\n2A', 'Hai dòng giống nhau, xử lý riêng từng dòng.'],
      ['ABB\nBBA', 'A2B\n2BA', 'Nhóm lặp ở cuối dòng này và đầu dòng sau.'],
    ],
    large: [[() => {
      const r = rng(419);
      return lines(60, () => {
        let s = '';
        while (s.length < 240) s += 'ABCDEFGH'[r(8)].repeat(1 + r(15));
        return s.slice(0, 255);
      });
    }, '10F10A4C3H11G4E9D15CF10A17E8D8E3H2C4F4E15BE12G13H9E15G8B14F4D9F6D2B13C\n6D5E2H5E13G4F50E7F13H4A13D4H7F4G7B11CH15C8F4EG10H3F2A3F15G3H12B14F\n2E8A13B4E2C14B7D13C4D10C5A5B9E4H9D2E2D12G5C20B2A14E13F21H13D9G9B7A10D\n13B4F3C11E15A5F9H10ED39H15A15B12HD2E9H2D14F4H15D13G15D15E\n5A12F26G3A14E6G10C6BF2E9G9B20H4E10D12C9D17C8EH4F4G5E14G9H15F3C11G\n20E13H22E12C7E9G13F15C6D14C27D15H9A10D12FC15B7C21G\n3G21B9E2B11H8G2H11C3E14H2A5H3E2A14B5A13CH14E7G12C13B10D10E5H2A6H3F15A22G\n6E18F11C10A11D12B2G23D5F6G10A11E6A7H14D13B7G2H7A9G9A7G9D13A14C\n5A15H13A2F4H7C5D10C6A15G5H3D3A14B15F17HAE9G4B15C13F10B18C11B14C6E\n2E2D10E2B3C34D12B6H15F14BA7E5A15E9F3B15DE6H8F8C2D9H12F14E10A7F12H\n14DE2D14E10A12G2BF10H7E9A2C6G13A11G9E22A2G16EA15E3D12F10H2G3C3G2H10A13G9E\n14B12D6H2D7F6B10G11E9G16H24D15E10BE11C21H9F10B13H14G8C15A\n10H14E20G7D5H13F11A12F4E9A2G14H7A5E3CG9D14A5C13D11A6E5F2H6A23H3F2G8E\n15H6G9A2E3C9D10F8B12C13B3DE6D9B2DF12D8C7H6D15G8E14G5F2B10E11G9C10G6C4E15G\n7F9D3B3D8C3B9A15B12DA2D19H6B6G20E4A8H3FD16E8F6D8B20D14G14ECB12D6C\n8C13D9B14D13C7DF15B4E15F13E13D4A25D12A5B11F5E2G10B4D19BG15A4H\n13H3C4E4B7A15HA4C11F15G5F15A15C8A12E12D14C10B6D13F5B13A5B2D9C9E10C\n11E14C3D10E18A16B3C12H5D5C4B10E23A4G12B3A11F8E9A7H14D4H6B7HA8GE14B\n15H10B7C15A12G15D13E13H11D2H9F3G3H11C7D4C6B11F3G12F5H7G2DA9E7B19D7B14C\n15H13A13B10D10E22B3A14E3F10H6G22C12A4D6A6B23A9E12B7E14F8C\n4F14G14E15B12H12E13G7F22C18B12H6C7H10G2B11A6BA14E7G6C7B11GE4C7G\n15C13G11B15G3H8D3G7D7A10B3G9A6E6G4HE2C15G11F13A2E12H3D3B13G22H4B11C15B\n14E15C6H14A4D12E4A18C14A3C14E13D13G10B3C15G5H8D14F6B10F12B2H11F\n2E6D11A6CB14A3H15C15D19G7H13A19B11H6D15H10C6GA9C14A12E15A14H\n7A5B6C9F11DF5G16A14C14H4A24H2D3E5A15F3D12A7B10G14C14F27C15E\n15C23E9D7H12A5HA2HF10G8E13C24B18A6EH8D14G3C9G13E2H8D2G15C9B5A\n13G15AC14H12D12AH11F4B9A4B14G12E15D33H15C5A2GF14D12B14E7A\n11GA3G2C6E14B10F7H33A10D11A2H15C3F13D13C15F5C14H15G9B4F15A14B\n2G14E8B7G8B3H10E3D5F34G25F3E14C3A6G8C7D8E9C4H11E11A15F10H9G5B\n11B14G8D16H10A8E29D9F5G15D5A15D12H14G12H8D7B2E6G11E10HB9A6H\n15A2B10A3H11D2F4D6A2G9B9E18GE7G7A12B8H3F2E14G6C15B15H11G13E11F12H11B15C\n9G8F24B12C13D12B2G9BH2D12A9C13A10E5A2G5A8C9D10G13E6G8C5F14C8B9D16B\n12D4G12F4H6G14F17HF17E16G13D6C10E4G5H14D13F7H11B20F13A5B21G\n8H7D18F4C14E15G6B8FE3D11C5B3H12A9D12B14G2C15H2C25E8F3H15F2B13D6E\n6GB12A2F11H14A14C7D14C4E19C10G15HFC15G10FE13A15C13F8D13F11B6GFE6D\n8E11A8H13E9D6F7C10G13D12F12G3C3D12C7H9E14D4C11B4E8C6F5C15E14F4G7E10C\n4B3E15CE3A9G15E5B15AD15A8F3H2G5F11G14F6DB11E5D11G14B7F3B13A12H20F15A\n7D10E4G14C2A15H10BH9G6E4H15A7CG6F5E5D2AD9E28G15B8E15C11D6E15C8D5E\n2F10A5E13G14A6H11D12BG18B7E15F6A3B4A15G2A10H3C3E2G8F7D3H14C4B15G14F4C3H10C\n6B7C13E21A5B14H13A4F2C3H10D5F13D11G4D11G13A3D2E6D4A12B10E2B15G2H4B12E8F8B\n6B2E2D10G5H4B13H8C10B13H11D9F6E6C12B15C24E14B5H14F10G13C12A7D2F11B\n6G10E5H11FA10C6A4G8F3A23G4E14H11EA14B6A12G2H5C12D17A2C10G11D22B7E3A\n15ED14H10B3A9C9D15B10A4D10F6A9G28H8E10H10D17G13D7C27BE7A\n28G5E6C6G13A12C13F11D2C11B9F6G11D11C11B10H10C15D13E6A11F3B5A2EB8H3D\n13F2B12E5C3B13H12B4A10C9E13G2F13A5E11H13C8B21D15F6D9F2B20C11G3B4G10E\n3F12G11H3B13A13F7C9A11H8B14D8F3D12BE13C15B10H6G14D13E15B3E10H3D9F11H\n8B4A8D11F5A7B7EA12C8H12F13D3G8E2F7C20F6E2A11C14F2C10H26C8BH6A25H\n3F14H12A9BD9C8G4D11G45D2GE9F17C9F10E12F22B10H10G30H\n25H15C15A5D13E5H5B14H14B15G9E5F5D12C10D48A9D7B13E\n9B15A7D3C7F5H5D3E2F10G5E4B10F13D13G10F14C13H3A4C11H17A6B15HF11E14A11D\n14A7H7B14D2B15A29E6B3G4H15EC21H4F11AC7H12E8H11F14H3D14C8E7D4A\n9HG17A2C5A14B16G2D10F13G7E11C7E5G19A13D6A8D9A16G3A10E9D15H17C\nE23H12G20A4E11G8C2B8H5A2D4E9F8C15GF11G5F13E14D29H2E12A14C11E\n10G9C9A11FG7C9E5B8C23H8G8H13B14A3B7A5C11D5G10H14F12E4FDF4B11C9A8F\n9B15G2E3G7A10DC4E17H8D15C15E14F9E11D8H8BF22A13E12A7D3C10B4H9B8H\n6FE11A3G23E14B4G9C12AF12B6E4G12E13D2G7F23D7C9G7C10A12C13A8D4B14G\n11B5F4C10F5C4A19F10E13F7C4G11A3F4H10F13A12C14H6F3E13H14D15B3F2D14A3EC10G\n2C13HA12F5AE15G12C11E7H15D13E13G6E6G4D7C19G11B3A8B11D11E11H15F6A3C\n4G8E12D8E10H19B25C5F5GBA4D12G32D3C3F3G11AE9D9A3E7C14E9A10E12D\n2H8G4E12G7C5D29F10B12A15D12G3D11G4EF15B13E17H11F3A2G30C8E4H8C', '60 dòng.']],
    sol: `from itertools import groupby

with open("THUGON.INP") as f:
    dong = [s.strip() for s in f if s.strip()]
kq = []
for s in dong:
    phan = []
    for c, g in groupby(s):
        k = len(list(g))
        phan.append((str(k) if k > 1 else "") + c)
    kq.append("".join(phan))
with open("THUGON.OUT", "w") as f:
    print("\\n".join(kq), file=f)`,
    hints: ['Đọc từng dòng tới hết tệp, bỏ dòng trống.', 'Với mỗi đoạn k ký tự c liên tiếp: ghi c nếu k = 1, ngược lại ghi str(k) + c.'],
  }),
  real('dt-nd2223-c', 'nd_thpt_2223_c', 'HSG THPT Nam Định 2022-2023 - Biểu diễn áo dài', 3, 'Tham lam xếp nhóm vào lượt 4 người', 'Nhóm 4 đi riêng, nhóm 3 đi kèm một nhóm 1, hai nhóm 2 đi chung, các nhóm 1 còn lại lấp chỗ trống.', {
    de: 'Có N nhóm biểu diễn áo dài, nhóm thứ i có S_i người, từ 1 tới 4 người. Mỗi lượt, sân khấu chứa nhiều nhất 4 người, và một nhóm phải lên cùng một lượt chứ không tách ra. Tìm số lượt ít nhất để mọi nhóm đều được biểu diễn.',
    file: 'AODAI',
    format: ['Vào (AODAI.INP): N; dòng hai là N số S_i từ 1 tới 4.', 'Ra (AODAI.OUT): số lượt trình diễn ít nhất.'],
    io: [
      ['3\n2 2 4', '2'],
      ['5\n1 1 1 1 1', '2'],
      ['1\n3', '1', 'Một nhóm.'],
      ['4\n3 1 3 1', '2', 'Nhóm 3 ghép nhóm 1.'],
      ['5\n2 1 1 1 2', '2'],
      ['5\n2 1 1 1 4\n', '3', 'Nhóm 2 người ghép với các nhóm 1 người.'],
      ['4\n1 2 1 4\n', '2', 'Một nhóm 2 người và hai nhóm 1 người.'],
      ['4\n1 1 1 1', '1', 'Bốn nhóm một người đi chung.'],
      ['3\n2 1 1', '1', 'Một nhóm hai người và hai nhóm một người.'],
      ['3\n2 2 2', '2', 'Số nhóm hai người là số lẻ.'],
      ['2\n3 3', '2', 'Hai nhóm ba người không đi chung được.'],
      ['5\n3 1 1 1 1', '2', 'Nhóm ba người chỉ kèm được một nhóm một người.'],
    ],
    large: [[() => {
      const r = rng(421);
      return `1000\n${seq(1000, () => r(4) + 1)}`;
    }, '616', '1000 nhóm.']],
    sol: `with open("AODAI.INP") as f:
    data = list(map(int, f.read().split()))
n = data[0]
c = [0] * 5
for s in data[1:1 + n]:
    c[s] += 1
luot = c[4] + c[3]
mot = max(0, c[1] - c[3])
luot += c[2] // 2
if c[2] % 2:
    luot += 1
    mot = max(0, mot - 2)
luot += (mot + 3) // 4
with open("AODAI.OUT", "w") as f:
    print(luot, file=f)`,
    hints: ['Đếm số nhóm 1, 2, 3, 4 người.', 'Nhóm 4: một lượt. Nhóm 3: một lượt, kèm được một nhóm 1. Hai nhóm 2 chung một lượt; nhóm 2 lẻ kèm tối đa hai nhóm 1. Nhóm 1 còn lại đi bốn nhóm một lượt.'],
  }),
  real('dt-nd2223-d', 'nd_thpt_2223_d', 'HSG THPT Nam Định 2022-2023 - Số đặc biệt', 4, 'Số có đúng 3 ước là bình phương số nguyên tố', 'Số có đúng 3 ước là p² với p nguyên tố. Cần số nguyên tố nhỏ nhất p có p² ≥ a, tìm bằng sàng và tìm kiếm nhị phân.', {
    de: 'Số đặc biệt là số nguyên dương có đúng 3 ước dương. Với mỗi số a_i trong dãy, tìm số đặc biệt b_i nhỏ nhất mà không nhỏ hơn a_i.',
    file: 'SDB',
    format: ['Vào (SDB.INP): N; dòng hai là N số a_i (≤ 10^9).', 'Ra (SDB.OUT): N số b_i trên một dòng, cách nhau dấu cách.', 'Dữ liệu PyHero: N ≤ 500.'],
    io: [
      ['3\n2 30 50', '4 49 121'],
      ['2\n1 4', '4 4'],
      ['1\n1000000000', '1000267129', 'a lớn nhất.'],
      ['3\n26 121 122', '49 121 169', 'a đúng bằng một số đặc biệt.'],
      ['3\n9 10 25', '9 25 25', 'Có số đã thỏa mãn sẵn.'],
      ['1\n5', '9', 'Chỉ có một số.'],
      ['2\n50 49', '121 49', 'Số sau nhỏ hơn số trước.'],
    ],
    large: [[() => {
      const r = rng(431);
      return `500\n${seq(500, () => r(1000000000) + 1)}`;
    }, '20857489 393744649 393665281 611721289 405740449 624450121 49970761 163353961 671483569 974875729 277988929 134073241 20802721 983261449 251507881 177129481 780811249 895026889 141681409 309021241 109767529 348606241 468592609 950427241 205664281 904265041 128845201 702091009 826620001 558046129 118875409 528678049 29084449 974625961 924342409 853048849 42863209 249229369 704318521 762367321 477466201 653364721 871843729 351825049 465566929 208022929 903543481 484572169 805821769 726140809 408080401 341547361 711235561 310076881 381850681 839782441 304258249 214124689 570588769 468592609 529138009 397085329 134954689 686597209 950427241 826620001 98823481 472062529 872079961 163814401 632371609 980128249 193794241 165199609 559937569 608954329 922154689 139546969 563635081 616082041 286658761 78978769 32137561 527207521 408807961 961806169 403567921 647142721 84621601 957097969 736742449 294431281 981380929 239228089 680322889 240033049 793154569 743053081 696273769 357172201 961806169 426959569 633478561 61105489 30459361 778465801 82210489 769119289 801399481 351300049 272877361 964164601 855621001 665278849 221920609 222875041 707081281 801286249 381850681 29931841 769119289 812991169 460832089 920576281 173896969 157979761 846868201 255072841 93334921 95785369 122036209 137288089 765794929 279859441 601868089 337346689 71284249 646328929 602555209 812991169 200024449 118439689 949687489 788542561 250367329 861246409 482988529 698174929 236882881 641153041 787868761 325477681 124300201 55517401 920940409 460832089 662187289 711235561 168143089 750595609 900780169 485188729 553990369 347337769 142396489 49970761 182601169 17131321 573937849 763472161 51136801 269517889 124523281 68277169 109348849 559937569 93334921 475196401 472062529 938258161 796876441 981380929 187607809 766680721 63888049 18983449 593360881 689010001 277189201 640444249 326777929 482285521 244265641 743707441 750595609 63186601 950427241 711235561 998623201 312193561 102232321 738698041 740438521 459373489 72880369 698597761 589566961 563730049 790115881 101223721 814931209 9480241 228644641 831572569 781034809 608658241 375313129 959202841 612513001 127667401 896822809 476941921 564205009 123498769 108722329 109767529 141538609 315027001 19545241 488807881 663526081 927141601 978250729 46553329 221622769 267682321 622652209 410508121 950427241 398441521 314601169 470152489 964164601 868657729 651423529 357172201 529506121 447280201 758396521 940096921 255072841 417425761 126315121 98029801 84143929 53392249 145709041 983261449 732189481 5442889 509269489 899340121 111492481 846868201 180015889 12327121 16152361 333756361 352425529 191573281 387341761 111661489 16801801 862185769 874207489 957840601 358988809 964164601 233386729 935931649 564585121 287065249 91910569 102070609 171426649 201554809 957097969 135885649 108847489 486246601 594920881 119617969 415711321 208426969 411562369 911858809 608066281 91910569 114982729 207388801 337346689 841522081 248598289 629357569 13667809 51251281 513883561 895026889 110523169 871843729 880249561 799588729 188485441 811851049 689640121 955489921 713798089 758396521 632371609 12581209 805821769 399160441 147452449 534395689 149793121 115627009 468679201 379821121 108139201 833996641 806730409 230219929 860072929 282609721 613206169 485188729 731323849 727974361 15342889 895026889 674388961 417425761 248031001 996475489 89510521 269649241 200024449 99341089 871843729 96255721 428200249 147452449 631366129 535043161 560600329 951043921 343694521 232959169 177608929 819161641 104919049 17648401 299255401 318158569 920576281 570588769 644702881 403567921 619462321 43309561 157226521 500282689 932630521 309654409 129254161 116014441 984641641 620956561 460832089 732947329 384042409 397483969 457574881 230219929 863360689 763472161 494128441 221622769 382319809 210801361 34562641 569156449 297804049 780699481 555403489 413430889 635997961 945993049 523357129 892754641 753447601 760711561 115627009 530795521 848149129 647142721 591316489 853866841 221384641 479303449 359974729 295461721 814931209 131492089 454243969 564870289 24196561 952895161 764356609 428200249 524730649 866536969 950427241 156925729 543869041 876100801 913429729 328298161 771672841 96609241 950427241 362178961 785064361 6086089 36348841 666620761 913429729 21353641 974625961 396527569 422014849 76230361 906792769 366301321 330548761 74770609 86359849 231861529 456976129 112381201 95394289 909685921 762367321 90079081 884527081 11175649 203946961 777461689 57805609 121594729 963047089 469718929 917665849 232837081 65108761 544428889 47018449 185858689 923491321 616082041 63888049 755535169 119617969 541911841 670240321 317089249 760711561 381850681 404050201 848149129 895026889 420537049 298978681 290804809 140730769 872434369 964164601 586753729 247653169 456976129 172318129 593360881 826620001 169859089 226592809 743053081 741963121 141300769 876811321 425473129', '500 số tới 10^9.']],
    sol: `from bisect import bisect_left
from math import isqrt

with open("SDB.INP") as f:
    data = list(map(int, f.read().split()))
n = data[0]
M = 31700
sang = bytearray([1]) * (M + 1)
sang[0] = sang[1] = 0
for i in range(2, isqrt(M) + 1):
    if sang[i]:
        sang[i * i::i] = bytearray(len(range(i * i, M + 1, i)))
nt = [i for i in range(M + 1) if sang[i]]
kq = []
for a in data[1:1 + n]:
    r = isqrt(a - 1) + 1  # số nhỏ nhất có bình phương không nhỏ hơn a
    p = nt[bisect_left(nt, r)]
    kq.append(p * p)
with open("SDB.OUT", "w") as f:
    print(" ".join(map(str, kq)), file=f)`,
    hints: [
      'Số có đúng 3 ước là bình phương của một số nguyên tố.',
      'Sàng số nguyên tố tới khoảng 31700 (vì 31627² > 10^9). Với mỗi a, tìm số nguyên tố nhỏ nhất p có p² ≥ a bằng bisect.',
    ],
  }),
  fromBank('dt-nd2223-e', 'nd_thpt_2223_e', 'HSG THPT Nam Định 2022-2023 - Cặp số bằng nhau', 'b11-62', 'CSBN', 'Cho dãy N số nguyên dương. Đếm số cặp vị trí i < j mà hai số ở đó bằng nhau.', `from collections import Counter

with open("CSBN.INP") as f:
    data = f.read().split()
n = int(data[0])
with open("CSBN.OUT", "w") as f:
    print(sum(c * (c - 1) // 2 for c in Counter(data[1:1 + n]).values()), file=f)`),
];
