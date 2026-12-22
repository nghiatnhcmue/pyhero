// Đề tự luyện số 8–10 của mục Đội tuyển. Đề, test và lời giải đều do PyHero viết.
// Như phòng thi, mọi bài đọc dữ liệu từ tệp TEN.INP và ghi kết quả ra tệp TEN.OUT.
import type { CodeBossExercise } from '../../types/curriculum.ts';
import { bai, lines, restAtMost, rng, seq } from './originalBuild.ts';

/** Cây ngẫu nhiên N đỉnh: đỉnh i nối với một đỉnh đứng trước nó */
function randomTree(seed: number, n: number, maxW: number): string {
  const r = rng(seed);
  return `${n}\n${lines(n - 1, (i) => `${i + 2} ${1 + r(i + 1)} ${1 + r(maxW)}`)}`;
}

export const ORIGINAL_ITEMS_3: CodeBossExercise[] = [
  // ===== Đề tự luyện số 8 =====
  bai('dt-tl08-a', 'UOCSO', 'Ước số', 3, 'Duyệt ước theo cặp tới căn bậc hai',
    'Cho số nguyên dương N.\n\nYêu cầu: Tính số ước dương của N và tổng các ước dương của N.',
    'Ước của N đi theo cặp d và N / d, nên chỉ cần duyệt d tới căn bậc hai của N. Khi d * d = N thì cặp chỉ có một số.',
    {
      format: [
        'Dữ liệu vào (UOCSO.INP): một số nguyên N (1 ≤ N ≤ 10^12).',
        'Kết quả (UOCSO.OUT): hai số là số ước và tổng các ước của N.',
      ],
      io: [
        ['12', '6 28'],
        ['1', '1 1'],
        ['2', '2 3', 'Số nguyên tố nhỏ nhất.'],
        ['36', '9 91', 'Số chính phương: ước 6 chỉ được tính một lần.'],
        ['999983', '2 999984', 'Số nguyên tố.'],
        ['999966000289', '3 999967000273', 'Bình phương của một số nguyên tố lớn.'],
        ['963761198400', '6720 5531765944320', 'Số có rất nhiều ước.'],
        ['1000000000000', '169 2499694822171', 'N = 10^12: duyệt tới N sẽ quá chậm.'],
        ['4', '3 7', 'Bình phương của một số nguyên tố.'],
        ['6', '4 12', 'Số nhỏ có bốn ước.'],
        ['999999999989', '2 999999999990', 'Số nguyên tố rất lớn.'],
        ['1000000', '49 2480437', 'N đúng bằng 10 mũ 6 và là số chính phương.'],
      ],
      partial: { percent: 50, when: 'N ≤ 10^6', has: ([n]) => n <= 10 ** 6 },
      sol: `from math import isqrt

with open("UOCSO.INP") as f:
    n = int(f.read())
can = isqrt(n)
dem = tong = 0
for d in range(1, can + 1):
    if n % d == 0:
        dem += 2
        tong += d + n // d
if can * can == n:
    dem -= 1
    tong -= can
with open("UOCSO.OUT", "w") as f:
    print(dem, tong, file=f)`,
      hints: [
        'Duyệt d = 1, 2, ... trong khi d * d <= N. Nếu N chia hết cho d thì cả d và N // d đều là ước.',
        'Khi d * d == N, hai ước trùng nhau nên chỉ cộng một lần. Dùng math.isqrt(N) để có căn bậc hai nguyên chính xác.',
      ],
    }),
  bai('dt-tl08-b', 'TUDAI', 'Từ dài nhất', 2, 'Tách từ bằng split()',
    'Cho một câu gồm các từ; các từ cách nhau bởi một hoặc nhiều dấu cách, đầu và cuối câu cũng có thể có dấu cách. Mỗi từ gồm các chữ cái tiếng Anh.\n\nYêu cầu: Đếm số từ trong câu và tìm từ dài nhất. Nếu có nhiều từ dài nhất thì lấy từ xuất hiện đầu tiên.',
    'split() không tham số tách theo mọi khoảng trắng và bỏ qua dấu cách thừa. Chỉ thay từ dài nhất khi gặp từ dài hơn hẳn để giữ từ xuất hiện đầu tiên.',
    {
      format: [
        'Dữ liệu vào (TUDAI.INP): một dòng là câu, dài không quá 10^5 ký tự, có ít nhất một từ.',
        'Kết quả (TUDAI.OUT): dòng một là số từ; dòng hai là từ dài nhất.',
      ],
      io: [
        ['Hoc lap trinh Python', '4\nPython'],
        ['  xin   chao  ', '2\nchao'],
        ['a', '1\na', 'Câu chỉ có một từ một chữ cái.'],
        ['abc def ghi', '3\nabc', 'Các từ dài bằng nhau: lấy từ đầu tiên.'],
        ['I love programming and algorithms', '5\nprogramming', 'Từ dài nhất không nằm ở cuối câu.'],
        ['   Python', '1\nPython', 'Dấu cách ở đầu câu.'],
        ['aa bbb cc ddd', '4\nbbb', 'Hai từ dài nhất dài bằng nhau.'],
        ['a  b  ', '2\na', 'Có dấu cách ở cuối câu.'],
      ],
      large: [[() => {
        const r = rng(811);
        const words = Array.from({ length: 11000 }, () => 'abcdefghij'.slice(0, 1 + r(9)) + 'xyz'.slice(0, r(3)));
        words[7777] = 'Pneumonoultramicroscopicsilicovolcanoconiosis';
        words[9999] = 'Pneumonoultramicroscopicsilicovolcanoconiosiz';
        return words.map((w) => w + ' '.repeat(1 + r(2))).join('');
      }, '11000\nPneumonoultramicroscopicsilicovolcanoconiosis', 'Câu rất dài, hai từ dài nhất bằng nhau.'], [() => `${'ab c '.repeat(19998)}xyztuvwxyz`, '39997\nxyztuvwxyz', 'Câu dài đúng 10 mũ 5 ký tự, từ dài nhất đứng cuối.']],
      sol: `with open("TUDAI.INP") as f:
    tu = f.readline().split()
dai = tu[0]
for t in tu[1:]:
    if len(t) > len(dai):
        dai = t
with open("TUDAI.OUT", "w") as f:
    print(len(tu), file=f)
    print(dai, file=f)`,
      hints: [
        'tu = s.split() cho danh sách các từ, không lẫn xâu rỗng dù có nhiều dấu cách liền nhau.',
        'Duyệt các từ, chỉ thay từ dài nhất khi len(t) > len(dai), không dùng >=.',
      ],
    }),
  bai('dt-tl08-c', 'CATDAY', 'Cắt dây', 4, 'Tìm kiếm nhị phân theo đáp án',
    'Có N sợi dây với độ dài l_1, l_2, ..., l_N (số nguyên, đơn vị cm). Cần cắt ra ít nhất K đoạn có cùng độ dài là một số nguyên dương x; phần thừa bỏ đi, không được nối dây.\n\nYêu cầu: Tìm x lớn nhất. Nếu không cắt được thì ghi 0.',
    'Với độ dài x, số đoạn cắt được là tổng l_i // x, và giảm dần khi x tăng. Nên tìm nhị phân x lớn nhất còn cắt đủ K đoạn.',
    {
      format: [
        'Dữ liệu vào (CATDAY.INP): dòng một gồm N và K; dòng hai gồm N số l_i.',
        'Kết quả (CATDAY.OUT): độ dài x lớn nhất, hoặc 0.',
        'Giới hạn: N ≤ 2 x 10^4; 1 ≤ l_i ≤ 10^9; 1 ≤ K ≤ 10^9.',
      ],
      io: [
        ['4 11\n802 743 457 539', '200'],
        ['2 10\n3 4', '0'],
        ['1 1\n1000000000', '1000000000', 'Một sợi, một đoạn.'],
        ['3 3\n5 5 5', '5', 'Mỗi sợi đúng một đoạn.'],
        ['1 1000000000\n1000000000', '1', 'Mỗi đoạn dài 1 cm.'],
        ['2 3\n1 10', '3', 'Sợi ngắn không cắt được đoạn nào.'],
        ['3 7\n7 7 7', '2', 'Phải bỏ phần thừa.'],
        ['3 2\n5 25 20\n', '20', 'K nhỏ hơn số sợi dây.'],
        ['4 26\n11 35 34 2\n', '2', 'Bốn sợi, cần nhiều đoạn.'],
        ['2 11\n5 5', '0', 'Thiếu đúng một đoạn để có x bằng 1.'],
        ['2 10\n5 5', '1', 'Vừa đủ đoạn khi x bằng 1.'],
        ['1 2\n9', '4', 'Sợi dây còn thừa một phần.'],
        ['3 5\n1000 999 1000', '500', 'Dây dài đúng 1000 cm.'],
      ],
      large: [
        [() => {
          const r = rng(821);
          return `20000 123456789\n${seq(20000, () => 1 + r(1000000000))}`;
        }, '76319', 'N = 2 x 10^4: thử từng độ dài sẽ quá chậm.'],
        [() => {
          const r = rng(823);
          return `20000 1000000000\n${seq(20000, () => 1 + r(10000))}`;
        }, '0', 'Tổng độ dài nhỏ hơn K.'],
      ],
      partial: { percent: 40, when: 'l_i ≤ 1000', has: (_, s) => restAtMost(s, 1000) },
      sol: `with open("CATDAY.INP") as f:
    data = list(map(int, f.read().split()))
n, k = data[0], data[1]
a = data[2:2 + n]
lo, hi = 0, max(a)
while lo < hi:
    mid = (lo + hi + 1) // 2
    if sum(x // mid for x in a) >= k:
        lo = mid
    else:
        hi = mid - 1
with open("CATDAY.OUT", "w") as f:
    print(lo, file=f)`,
      hints: [
        'Viết hàm đếm số đoạn cắt được với độ dài x: sum(l // x). Hàm này giảm khi x tăng.',
        'Tìm nhị phân trên đoạn [0, max(l)]: nếu cắt đủ K đoạn với mid thì lo = mid, ngược lại hi = mid - 1. Lấy mid = (lo + hi + 1) // 2 để vòng lặp không đứng yên.',
      ],
    }),
  bai('dt-tl08-d', 'LICHHOC', 'Lịch học', 5, 'Sắp xếp tô pô với hàng đợi ưu tiên',
    'Bạn An cần học N chủ đề đánh số 1 tới N. Có M điều kiện dạng "phải học chủ đề u trước chủ đề v". Mỗi lần An chọn học một chủ đề mà mọi chủ đề cần học trước nó đều đã học xong; nếu có nhiều chủ đề như vậy, An chọn chủ đề có số nhỏ nhất.\n\nYêu cầu: In ra thứ tự học của An. Nếu không thể học hết N chủ đề thì ghi -1.',
    'Đếm số điều kiện còn chặn mỗi chủ đề. Chủ đề không còn bị chặn vào heapq để luôn lấy ra số nhỏ nhất; học xong thì bớt điều kiện cho các chủ đề sau nó.',
    {
      format: [
        'Dữ liệu vào (LICHHOC.INP): dòng một gồm N và M; M dòng sau, mỗi dòng u và v (u ≠ v), một điều kiện có thể lặp lại.',
        'Kết quả (LICHHOC.OUT): N số theo thứ tự học, cách nhau một dấu cách, hoặc -1.',
        'Giới hạn: N ≤ 1000; M ≤ 10^4.',
      ],
      io: [
        ['4 3\n2 1\n3 1\n4 3', '2 4 3 1'],
        ['3 3\n1 2\n2 3\n3 1', '-1'],
        ['1 0\n', '1', 'Một chủ đề.'],
        ['3 0\n', '1 2 3', 'Không có điều kiện nào.'],
        ['5 4\n5 1\n4 1\n3 1\n2 1', '2 3 4 5 1', 'Chủ đề 1 phải học sau cùng.'],
        ['4 4\n1 2\n2 3\n3 2\n1 4', '-1', 'Có vòng lặp ở giữa.'],
        ['3 2\n1 3\n1 3', '1 2 3', 'Một điều kiện lặp lại.'],
        ['6 5\n6 5\n5 4\n4 3\n3 2\n2 1', '6 5 4 3 2 1', 'Thứ tự ngược hẳn với số thứ tự.'],
        ['2 1\n2 1', '2 1', 'Chủ đề 2 phải học trước.'],
        ['2 2\n1 2\n2 1', '-1', 'Hai chủ đề chờ lẫn nhau.'],
        ['11 1\n11 1', '2 3 4 5 6 7 8 9 10 11 1', 'Số của chủ đề có hai chữ số.'],
        ['4 2\n3 1\n3 2', '3 1 2 4', 'Có chủ đề không bị ràng buộc.'],
      ],
      large: [
        [() => {
          const r = rng(827);
          const order = Array.from({ length: 1000 }, (_, i) => i + 1);
          for (let i = 999; i > 0; i--) {
            const j = r(i + 1);
            [order[i], order[j]] = [order[j], order[i]];
          }
          const e: string[] = [];
          for (let k = 0; k < 10000; k++) {
            const x = r(1000);
            const y = r(1000);
            if (x !== y) e.push(x < y ? `${order[x]} ${order[y]}` : `${order[y]} ${order[x]}`);
          }
          return `1000 ${e.length}\n${e.join('\n')}`;
        }, '20 24 59 89 104 109 112 116 145 147 159 102 264 268 140 301 307 344 420 436 244 437 451 8 452 487 507 508 535 558 444 583 165 359 553 598 74 608 621 25 33 637 314 320 645 660 663 668 673 674 679 271 509 681 690 705 706 707 716 44 495 26 732 746 752 779 784 224 70 505 787 333 791 797 101 600 806 86 824 829 289 309 694 869 880 854 372 888 201 249 890 73 782 893 331 377 474 513 642 703 740 887 433 155 468 500 894 902 613 682 915 298 360 183 153 217 454 246 493 769 789 94 125 929 181 221 343 6 13 252 503 514 750 755 215 745 40 868 373 931 615 350 623 932 402 938 638 202 203 951 538 617 952 974 29 386 408 580 825 945 222 93 180 253 288 291 641 820 920 105 363 944 595 979 63 262 736 802 762 886 936 599 983 326 577 622 672 785 163 27 45 139 449 195 517 367 520 534 475 261 596 643 19 149 497 548 662 425 128 154 683 763 774 808 38 552 700 830 832 852 80 295 463 532 346 68 504 216 368 585 650 529 685 157 97 293 351 192 441 589 652 696 188 208 620 671 77 720 124 126 695 793 840 864 871 684 488 10 872 186 897 470 173 512 546 342 713 906 315 686 743 777 667 908 910 212 269 308 1 345 412 357 786 904 919 912 923 925 55 927 937 940 292 131 324 689 753 942 950 226 406 632 846 889 966 278 976 259 72 54 290 605 606 757 758 5 775 826 737 57 182 279 310 471 317 427 603 401 870 878 903 964 980 496 625 900 985 335 429 984 654 833 46 987 142 47 300 43 286 304 60 170 205 214 319 160 91 337 338 348 352 374 79 16 95 379 387 443 458 491 541 486 523 543 586 12 476 649 655 768 827 236 381 568 710 835 848 855 861 873 884 913 566 941 219 392 573 341 724 576 814 948 152 423 628 460 664 815 911 953 256 954 482 959 49 117 114 332 970 991 234 299 122 148 287 431 455 415 702 32 194 336 250 207 419 17 430 448 462 390 150 213 499 22 571 78 579 531 64 85 594 618 639 614 646 648 711 733 764 356 411 731 316 190 766 803 339 549 187 396 813 819 61 135 323 822 842 783 229 744 844 191 232 239 209 484 511 866 630 867 877 918 687 749 633 780 312 698 795 796 879 930 957 905 134 978 993 727 995 709 841 83 31 98 108 218 305 198 136 62 65 132 274 329 176 422 473 107 428 490 167 506 515 550 554 559 564 169 582 611 627 634 715 675 770 805 781 204 701 725 818 243 399 601 123 738 874 691 809 257 465 530 410 570 883 247 525 895 71 828 398 863 51 69 365 563 572 838 856 284 807 115 857 899 955 36 739 865 962 21 968 90 400 366 629 230 747 860 898 555 971 640 975 996 728 35 997 1000 199 184 185 211 362 447 146 593 100 111 197 39 113 174 237 285 48 311 364 526 647 658 127 164 547 688 498 322 521 680 704 9 82 248 480 303 718 11 110 206 242 388 189 478 518 96 610 636 653 23 56 382 661 37 407 421 693 719 644 726 729 666 172 759 656 760 481 776 245 439 778 347 565 533 306 477 587 99 761 516 792 355 494 545 426 837 358 850 843 851 859 798 882 375 469 810 891 896 196 935 251 665 158 424 561 939 946 254 263 947 3 138 280 607 699 241 626 788 223 742 811 233 812 823 960 969 914 14 354 442 735 907 973 240 885 260 456 994 510 2 551 998 238 395 999 58 121 143 542 258 321 466 283 659 7 692 756 767 901 892 933 88 130 435 483 378 384 272 418 294 220 537 560 609 624 669 741 748 18 129 161 84 389 397 569 772 794 881 166 325 349 922 949 958 967 972 120 988 853 318 557 156 296 445 501 75 847 275 977 989 371 270 168 370 50 276 330 162 461 492 225 200 432 457 472 92 15 175 297 327 519 522 567 53 87 210 578 677 178 193 313 265 385 524 612 721 376 450 464 588 670 678 697 103 231 528 502 536 467 393 771 801 574 816 562 831 361 179 479 575 602 734 440 394 635 141 676 712 849 42 282 539 41 556 434 590 657 765 834 862 81 281 616 723 916 383 631 926 409 413 591 76 119 459 277 730 754 921 934 943 917 956 961 353 453 391 340 527 817 858 302 416 133 403 597 875 804 404 965 273 334 708 845 928 963 717 137 235 909 924 67 982 266 405 228 489 981 986 485 414 604 227 751 800 773 821 328 52 790 836 990 30 369 34 28 446 144 255 151 380 540 581 584 4 171 66 267 177 544 619 106 438 714 722 118 651 799 839 876 417 592 992', '1000 chủ đề, gần 10^4 điều kiện.'],
        [() => {
          const e = Array.from({ length: 999 }, (_, i) => `${i + 1} ${i + 2}`);
          e.push('1000 500');
          return `1000 1000\n${e.join('\n')}`;
        }, '-1', 'Vòng lặp dài.'], [() => `1000 10000\n${lines(10000, (i) => {
            const a = i % 999;
            const b = a + 1 + ((i * 31) % (999 - a));
            return `${((a * 7) % 1000) + 1} ${((b * 7) % 1000) + 1}`;
          })}`, '1 2 8 15 22 23 29 30 36 43 50 51 57 58 64 71 72 73 78 85 92 99 106 113 120 127 134 135 141 143 148 155 94 162 169 176 177 178 183 156 190 191 197 198 204 211 218 225 232 239 115 246 253 260 267 274 281 288 289 290 295 302 309 310 316 317 323 330 337 344 351 358 365 372 379 386 387 393 400 407 414 415 421 428 275 380 429 435 114 122 436 442 449 93 450 456 128 463 464 470 477 484 491 492 498 254 501 505 506 512 212 396 417 513 514 519 526 533 534 540 338 542 547 554 561 416 568 575 149 582 589 596 9 597 603 604 610 617 624 458 631 632 638 324 645 403 569 639 652 247 130 659 660 381 666 65 478 668 673 121 674 680 687 694 695 241 701 702 708 438 715 37 352 718 722 325 388 723 729 17 736 737 743 750 757 764 766 771 778 785 681 745 592 786 789 792 794 799 806 219 808 813 164 268 820 827 834 841 822 848 401 842 46 849 855 395 856 837 862 226 730 863 869 765 870 876 100 240 394 535 541 688 758 883 884 890 79 26 255 261 625 897 904 905 871 911 527 918 142 185 408 570 576 646 543 709 10 772 59 199 451 277 814 912 919 925 163 206 898 311 926 932 205 366 3 227 471 499 520 583 590 653 297 605 793 800 809 907 939 16 86 283 345 373 521 667 584 752 829 940 689 942 404 946 331 953 457 304 487 807 836 954 24 150 213 486 619 955 960 967 968 269 465 974 44 107 170 184 4 233 282 296 80 359 422 276 443 38 479 485 66 353 548 598 611 81 87 437 675 194 703 118 716 108 493 235 731 738 744 633 751 192 409 550 760 773 779 423 507 123 697 802 828 844 850 877 864 891 920 970 975 976 978 981 248 303 360 402 500 549 563 618 815 835 52 11 157 18 207 47 262 346 367 445 472 556 571 577 591 682 753 787 39 291 774 851 878 892 913 249 933 941 947 961 60 332 982 45 101 109 136 220 305 444 165 61 724 759 319 983 179 988 129 298 318 12 480 696 710 717 214 780 843 354 368 781 927 424 662 795 5 969 989 661 67 466 914 934 690 900 962 473 990 529 564 606 995 193 208 374 555 339 562 31 234 53 88 95 116 144 172 200 228 187 312 326 75 375 412 430 431 528 613 626 284 382 578 640 102 250 333 647 648 173 698 711 453 801 821 137 171 242 89 256 340 654 669 726 823 124 857 858 885 25 158 263 361 410 425 419 452 459 341 494 557 320 572 585 816 886 899 906 32 74 151 40 270 299 313 347 389 138 454 508 522 536 278 537 620 488 523 627 152 272 641 655 683 739 865 754 768 866 879 362 467 915 921 201 474 943 948 186 599 13 516 956 977 984 54 117 495 558 996 221 612 180 621 634 19 257 676 684 704 145 725 215 243 411 432 579 628 746 251 761 767 348 775 788 82 96 166 551 69 830 33 327 872 68 334 593 893 705 928 963 103 236 264 285 369 376 446 62 481 509 635 991 992 997 515 244 383 20 460 530 607 732 110 131 229 271 306 390 397 586 34 160 600 614 677 719 740 146 880 83 887 97 307 894 908 935 159 565 153 174 202 391 733 949 544 950 314 971 998 222 292 125 335 355 418 439 41 502 642 649 656 663 670 608 691 712 747 782 796 803 810 817 167 824 831 342 838 55 76 90 181 328 475 496 524 727 845 852 363 859 27 132 370 545 601 769 873 48 405 440 881 895 901 279 538 713 922 929 936 6 104 286 468 957 195 209 216 223 230 964 188 258 265 293 321 384 398 447 482 510 517 531 587 720 734 797 985 111 139 237 300 349 356 377 426 433 461 489 503 552 559 566 573 580 594 622 629 650 671 678 685 692 699 706 21 748 755 783 811 825 972 999 615 636 643 63 657 664 741 762 776 790 49 112 804 217 818 832 839 846 853 860 867 84 874 7 392 888 902 77 105 126 909 916 28 923 930 154 937 944 951 196 958 965 14 35 91 224 238 427 979 42 147 315 986 56 70 119 140 168 175 182 203 210 231 273 287 294 301 308 322 336 385 406 525 993 133 161 245 259 266 329 357 364 399 532 1000 98 189 252 280 343 350 371 378 413 420 434 441 448 455 462 469 476 483 490 497 504 511 518 539 546 553 560 567 574 581 588 595 602 609 616 623 630 637 644 651 658 665 672 679 686 693 700 707 714 721 728 735 742 749 756 763 770 777 784 791 798 805 812 819 826 833 840 847 854 861 868 875 882 889 896 903 910 917 924 931 938 945 952 959 966 973 980 987 994', 'Đủ 1000 chủ đề và 10000 điều kiện.'],
      ],
      sol: `import heapq

with open("LICHHOC.INP") as f:
    data = list(map(int, f.read().split()))
n, m = data[0], data[1]
ke = [[] for _ in range(n + 1)]
vao = [0] * (n + 1)
for i in range(m):
    u, v = data[2 + 2 * i], data[3 + 2 * i]
    ke[u].append(v)
    vao[v] += 1
hang_doi = [i for i in range(1, n + 1) if vao[i] == 0]
heapq.heapify(hang_doi)
thu_tu = []
while hang_doi:
    u = heapq.heappop(hang_doi)
    thu_tu.append(u)
    for v in ke[u]:
        vao[v] -= 1
        if vao[v] == 0:
            heapq.heappush(hang_doi, v)
with open("LICHHOC.OUT", "w") as f:
    print(" ".join(map(str, thu_tu)) if len(thu_tu) == n else -1, file=f)`,
      hints: [
        'vao[v] là số điều kiện "u trước v" chưa được thỏa. Chủ đề có vao bằng 0 thì học được.',
        'Dùng heapq để lấy chủ đề nhỏ nhất. Nếu cuối cùng học chưa đủ N chủ đề thì các điều kiện tạo thành vòng lặp: in -1.',
      ],
    }),

  // ===== Đề tự luyện số 9 =====
  bai('dt-tl09-a', 'DONGHO', 'Đồng hồ', 2, 'Đổi thời gian ra giây và định dạng xâu',
    'Đồng hồ điện tử hiển thị thời điểm dạng hh:mm:ss, từ 00:00:00 tới 23:59:59. Đồng hồ đang chỉ một thời điểm cho trước.\n\nYêu cầu: Cho biết đồng hồ chỉ thời điểm nào sau S giây nữa.',
    'Đổi thời điểm ra số giây kể từ 00:00:00, cộng S rồi lấy dư cho 86400 (số giây của một ngày). In mỗi phần đủ hai chữ số bằng định dạng :02d.',
    {
      format: [
        'Dữ liệu vào (DONGHO.INP): dòng một là thời điểm dạng hh:mm:ss; dòng hai là S (0 ≤ S ≤ 10^18).',
        'Kết quả (DONGHO.OUT): thời điểm mới dạng hh:mm:ss, mỗi phần đủ hai chữ số.',
      ],
      io: [
        ['23:59:30\n45', '00:00:15'],
        ['09:05:03\n0', '09:05:03'],
        ['00:00:00\n86400', '00:00:00', 'Đúng một ngày.'],
        ['12:00:00\n3599', '12:59:59', 'Chưa sang giờ mới.'],
        ['00:00:59\n1', '00:01:00', 'Sang phút mới.'],
        ['07:08:09\n3661', '08:09:10', 'Giờ, phút, giây đều tăng một.'],
        ['23:59:59\n1000000000000000000', '01:46:39', 'S rất lớn: không cộng từng giây.'],
        ['23:00:00\n5', '23:00:05', 'Đồng hồ đang ở 23 giờ.'],
        ['00:00:00\n0', '00:00:00', 'Đầu ngày và S bằng 0.'],
        ['10:00:00\n86399', '09:59:59', 'Kém một giây là tròn một ngày.'],
        ['00:59:59\n1', '01:00:00', 'Cả giây và phút đều quay về 0.'],
      ],
      sol: `with open("DONGHO.INP") as f:
    h, m, s = map(int, f.readline().strip().split(":"))
    t = int(f.readline())
x = (h * 3600 + m * 60 + s + t) % 86400
with open("DONGHO.OUT", "w") as f:
    print(f"{x // 3600:02d}:{x % 3600 // 60:02d}:{x % 60:02d}", file=f)`,
      hints: [
        'Tách giờ, phút, giây bằng split(":"). Đổi ra giây: h * 3600 + m * 60 + s.',
        'Cộng S, lấy dư cho 86400 rồi đổi ngược lại. f"{x:02d}" in số có đủ hai chữ số, ví dụ 5 thành 05.',
      ],
    }),
  bai('dt-tl09-b', 'GANNHAT', 'Hai số gần nhau', 3, 'Sắp xếp rồi so các phần tử liền kề',
    'Cho dãy gồm N số nguyên a_1, a_2, ..., a_N.\n\nYêu cầu: Tìm giá trị nhỏ nhất của |a_i - a_j| với hai vị trí khác nhau i ≠ j.',
    'Sau khi sắp xếp, hai số gần nhau nhất luôn đứng cạnh nhau. Chỉ cần so N - 1 cặp liền kề thay vì mọi cặp.',
    {
      format: [
        'Dữ liệu vào (GANNHAT.INP): dòng một là N (2 ≤ N ≤ 10^5); dòng hai gồm N số nguyên (|a_i| ≤ 10^9).',
        'Kết quả (GANNHAT.OUT): hiệu nhỏ nhất.',
      ],
      io: [
        ['5\n8 1 14 3 20', '2'],
        ['3\n5 -5 5', '0'],
        ['2\n-1000000000 1000000000', '2000000000', 'Hai số ở hai đầu giới hạn.'],
        ['4\n10 20 30 40', '10', 'Các số cách đều.'],
        ['6\n100 3 50 4 99 51', '1', 'Cặp gần nhất không đứng cạnh nhau trong dãy.'],
        ['4\n-7 -3 -12 -1', '2', 'Toàn số âm.'],
        ['2\n5 5', '0', 'Hai số bằng nhau.'],
        ['3\n-1 1 100', '2', 'Một số âm và một số dương gần nhau nhất.'],
        ['3\n10 9 100', '1', 'Phải so theo giá trị số.'],
      ],
      large: [
        [() => {
          const r = rng(829);
          return `100000\n${seq(100000, () => r(2000000001) - 1000000000)}`;
        }, '1', 'N = 10^5: so mọi cặp sẽ quá chậm.'],
        [() => `100000\n${seq(100000, (i) => (i * 37) % 100000 * 20000 - 1000000000)}`, '20000', 'Mọi số khác nhau, cách nhau khá xa.'], [() => `2000\n${seq(2000, (i) => ((i * 7919) % 2000) * 1000 - 1000000 + (i === 1500 ? 300 : 0))}`, '700', 'Dãy đủ 2000 số.'], [() => `100000\n${seq(100000, (i) => (i % 50000) * 40000 - 1000000000)}`, '0', 'Có các số bằng nhau nhưng đứng xa nhau.'],
      ],
      partial: { percent: 50, when: 'N ≤ 2000', has: ([n]) => n <= 2000 },
      sol: `with open("GANNHAT.INP") as f:
    data = list(map(int, f.read().split()))
n = data[0]
a = sorted(data[1:1 + n])
with open("GANNHAT.OUT", "w") as f:
    print(min(a[i + 1] - a[i] for i in range(n - 1)), file=f)`,
      hints: [
        'Sắp xếp dãy tăng dần.',
        'Đáp án là hiệu nhỏ nhất giữa hai phần tử liền kề a[i + 1] - a[i].',
      ],
    }),
  bai('dt-tl09-c', 'BIENDOI', 'Biến đổi xâu', 4, 'Quy hoạch động khoảng cách chỉnh sửa',
    'Từ xâu A, mỗi thao tác được làm một trong ba việc: chèn một ký tự vào vị trí bất kỳ, xóa một ký tự, hoặc thay một ký tự bằng ký tự khác.\n\nYêu cầu: Tính số thao tác ít nhất để biến xâu A thành xâu B.',
    'f[i][j] là số thao tác ít nhất để biến i ký tự đầu của A thành j ký tự đầu của B. Ký tự cuối giống nhau thì không tốn thao tác; khác nhau thì thử thay, xóa, chèn.',
    {
      format: [
        'Dữ liệu vào (BIENDOI.INP): dòng một là xâu A; dòng hai là xâu B. Hai xâu gồm chữ cái thường, dài từ 1 tới 500.',
        'Kết quả (BIENDOI.OUT): số thao tác ít nhất.',
      ],
      io: [
        ['kitten\nsitting', '3'],
        ['abc\nabc', '0'],
        ['a\nb', '1', 'Thay một ký tự.'],
        ['abc\nab', '1', 'Xóa ký tự cuối.'],
        ['ab\nba', '2', 'Đổi chỗ hai ký tự cần hai thao tác.'],
        ['a\naaaaa', '4', 'Chèn nhiều ký tự.'],
        ['intention\nexecution', '5', 'Hai xâu dài như nhau nhưng khác nhiều chỗ.'],
        ['ab\nabc', '1', 'Chỉ cần chèn một chữ cái.'],
        ['abc\nbc', '1', 'Chỉ cần xóa chữ cái đầu.'],
        ['abcd\nefgh', '4', 'Hai xâu không có chữ cái chung.'],
        ['a\na', '0', 'Hai xâu giống nhau, mỗi xâu một chữ cái.'],
        ['aabc\nc\n', '3', 'Chỉ cần xóa ba chữ cái.'],
        ['abcdefgh\nhgfedcba', '8', 'Hai xâu cùng dài 8 ký tự.'],
      ],
      large: [
        [() => {
          const r = rng(839);
          const s = (n: number) => Array.from({ length: n }, () => 'abcd'[r(4)]).join('');
          return `${s(500)}\n${s(480)}`;
        }, '264', 'Hai xâu dài khoảng 500.'],
        [() => `${'a'.repeat(500)}\n${'b'.repeat(500)}`, '500', 'Không có ký tự chung.'], [() => `${'ab'.repeat(250)}\n${'ba'.repeat(250)}`, '2', 'Hai xâu dài lệch nhau một vị trí.'],
      ],
      partial: { percent: 30, when: 'hai xâu dài không quá 8', has: (_, s) => s.trim().split('\n').every((x) => x.length <= 8) },
      sol: `with open("BIENDOI.INP") as f:
    a = f.readline().strip()
    b = f.readline().strip()
truoc = list(range(len(b) + 1))
for i in range(1, len(a) + 1):
    hien = [i] + [0] * len(b)
    for j in range(1, len(b) + 1):
        if a[i - 1] == b[j - 1]:
            hien[j] = truoc[j - 1]
        else:
            hien[j] = 1 + min(truoc[j - 1], truoc[j], hien[j - 1])
    truoc = hien
with open("BIENDOI.OUT", "w") as f:
    print(truoc[len(b)], file=f)`,
      hints: [
        'f[i][0] = i (xóa hết), f[0][j] = j (chèn hết). Nếu A[i] = B[j] thì f[i][j] = f[i-1][j-1].',
        'Ngược lại f[i][j] = 1 + min(f[i-1][j-1] (thay), f[i-1][j] (xóa), f[i][j-1] (chèn)). Chỉ cần giữ hai dòng của bảng.',
      ],
    }),
  bai('dt-tl09-d', 'GOPSOI', 'Gộp sỏi', 5, 'Tham lam với hàng đợi ưu tiên (heapq)',
    'Có N đống sỏi, đống thứ i có a_i viên. Mỗi lần được gộp hai đống bất kỳ thành một đống, chi phí bằng tổng số viên của hai đống đó. Gộp mãi cho tới khi chỉ còn một đống.\n\nYêu cầu: Tính tổng chi phí nhỏ nhất.',
    'Đống nào được gộp sớm sẽ bị cộng vào chi phí nhiều lần, nên luôn gộp hai đống nhỏ nhất hiện có. heapq lấy ra hai đống nhỏ nhất trong O(log N).',
    {
      format: [
        'Dữ liệu vào (GOPSOI.INP): dòng một là N (1 ≤ N ≤ 10^5); dòng hai gồm N số a_i (1 ≤ a_i ≤ 10^9).',
        'Kết quả (GOPSOI.OUT): tổng chi phí nhỏ nhất.',
      ],
      io: [
        ['3\n1 2 3', '9'],
        ['4\n4 4 4 4', '32'],
        ['1\n5', '0', 'Chỉ có một đống: không cần gộp.'],
        ['2\n1000000000 1000000000', '2000000000', 'Hai đống rất lớn.'],
        ['5\n1 1 1 1 100', '112', 'Gộp các đống nhỏ trước.'],
        ['6\n5 2 4 7 1 9', '66', 'Đống mới gộp có thể nhỏ hơn đống cũ.'],
        ['3\n9 10 100', '138', 'Phải so theo giá trị số.'],
        ['3\n3 3 3', '15', 'Các đống bằng nhau.'],
        ['1\n1000000000', '0', 'Chỉ có một đống.'],
        ['2\n6 1\n', '7', 'Chỉ có hai đống, đống lớn đứng trước.'],
        ['8\n5 3 8 1 9 2 7 4', '109', 'Có 8 đống sỏi.'],
        ['3\n1000000000 1000000000 1000000000', '5000000000', 'Các đống đều có số viên lớn nhất.'],
      ],
      large: [
        [() => {
          const r = rng(853);
          return `100000\n${seq(100000, () => 1 + r(1000000000))}`;
        }, '766483025514228', 'N = 10^5: sắp xếp lại sau mỗi lần gộp sẽ quá chậm.'],
        [() => `100000\n${seq(100000, () => 1)}`, '1668928', 'Mọi đống đều có một viên.'], [() => `100000\n${seq(100000, (i) => 1000000000 - i)}`, '1668843483569056', 'Các đống xếp theo thứ tự giảm dần.'],
      ],
      partial: { percent: 30, when: 'N ≤ 8', has: ([n]) => n <= 8 },
      sol: `import heapq

with open("GOPSOI.INP") as f:
    data = list(map(int, f.read().split()))
n = data[0]
dong = data[1:1 + n]
heapq.heapify(dong)
tong = 0
while len(dong) > 1:
    x = heapq.heappop(dong)
    y = heapq.heappop(dong)
    tong += x + y
    heapq.heappush(dong, x + y)
with open("GOPSOI.OUT", "w") as f:
    print(tong, file=f)`,
      hints: [
        'Luôn gộp hai đống nhỏ nhất đang có.',
        'heapq.heapify biến danh sách thành hàng đợi ưu tiên; heappop lấy số nhỏ nhất, heappush thêm đống mới gộp.',
      ],
    }),

  // ===== Đề tự luyện số 10 =====
  bai('dt-tl10-a', 'FIBO', 'Số Fibonacci', 4, 'Nhân đôi chỉ số với số dư',
    'Dãy Fibonacci: F(0) = 0, F(1) = 1, F(n) = F(n - 1) + F(n - 2) với n ≥ 2.\n\nYêu cầu: Tính F(N) chia lấy dư cho 1 000 000 007.',
    'Với N tới 10^18 không thể tính lần lượt. Công thức F(2k) = F(k)(2F(k+1) - F(k)) và F(2k+1) = F(k)^2 + F(k+1)^2 cho phép đi theo từng bit của N, chỉ khoảng 60 bước.',
    {
      format: [
        'Dữ liệu vào (FIBO.INP): một số nguyên N (0 ≤ N ≤ 10^18).',
        'Kết quả (FIBO.OUT): F(N) chia dư cho 10^9 + 7.',
      ],
      io: [
        ['10', '55'],
        ['0', '0'],
        ['1', '1', 'F(1).'],
        ['2', '1', 'F(2).'],
        ['50', '586268941', 'F(50) vượt 10^9 + 7: nhớ chia dư.'],
        ['1000000', '918091266', 'N = 10^6.'],
        ['123456789012345678', '731267660', 'N lớn.'],
        ['1000000000000000000', '209783453', 'N = 10^18: phải dùng nhân đôi chỉ số hoặc lũy thừa ma trận.'],
        ['3', '2', 'Số Fibonacci nhỏ.'],
        ['44', '701408733', 'Số lớn nhất chưa cần lấy dư.'],
        ['45', '134903163', 'Số đầu tiên phải lấy dư.'],
        ['999999999999999999', '470273943', 'N lẻ và rất lớn.'],
        ['1000000007', '1000000006', 'N bằng đúng số dùng để lấy dư.'],
      ],
      partial: { percent: 40, when: 'N ≤ 10^6', has: ([n]) => n <= 10 ** 6 },
      sol: `MOD = 10 ** 9 + 7
with open("FIBO.INP") as f:
    n = int(f.read())
a, b = 0, 1  # F(k), F(k + 1), với k là các bit đầu của n đã xét
for bit in bin(n)[2:]:
    c = a * (2 * b - a) % MOD
    d = (a * a + b * b) % MOD
    if bit == "1":
        a, b = d, (c + d) % MOD
    else:
        a, b = c, d
with open("FIBO.OUT", "w") as f:
    print(a, file=f)`,
      hints: [
        'Giữ cặp (F(k), F(k + 1)). Từ cặp này tính được F(2k) và F(2k + 1).',
        'Duyệt các bit của N từ trái sang: bit 0 thì k thành 2k, bit 1 thì k thành 2k + 1. Chia dư sau mỗi phép nhân.',
      ],
    }),
  bai('dt-tl10-b', 'HOANVI', 'Hoán vị kế tiếp', 4, 'Thuật toán sinh hoán vị kế tiếp',
    'Cho dãy gồm N số nguyên dương. Xét mọi cách sắp xếp lại các số của dãy (các số bằng nhau coi như giống nhau), xếp theo thứ tự từ điển tăng dần.\n\nYêu cầu: In ra cách sắp xếp đứng ngay sau dãy đã cho. Nếu dãy đã cho là cách sắp xếp cuối cùng thì ghi -1.',
    'Tìm vị trí i cuối cùng có a[i] < a[i+1]; đổi a[i] với số nhỏ nhất lớn hơn nó ở phía sau rồi đảo ngược phần đuôi. Phần đuôi luôn giảm dần nên làm vậy được dãy kế tiếp.',
    {
      format: [
        'Dữ liệu vào (HOANVI.INP): dòng một là N (1 ≤ N ≤ 1000); dòng hai gồm N số (1 ≤ a_i ≤ 1000).',
        'Kết quả (HOANVI.OUT): dãy kế tiếp, các số cách nhau một dấu cách, hoặc -1.',
      ],
      io: [
        ['3\n1 2 3', '1 3 2'],
        ['3\n3 2 1', '-1'],
        ['1\n7', '-1', 'Một số.'],
        ['3\n1 1 2', '1 2 1', 'Có số bằng nhau.'],
        ['4\n2 2 1 1', '-1', 'Đã là cách cuối cùng dù có số bằng nhau.'],
        ['5\n1 5 4 3 2', '2 1 3 4 5', 'Đổi chỗ rồi đảo phần đuôi.'],
        ['4\n1 3 3 2', '2 1 3 3', 'Số đổi chỗ phải là số nhỏ nhất lớn hơn hẳn.'],
        ['4\n5 5 5 5', '-1', 'Mọi số bằng nhau.'],
        ['4\n1 2 3 2', '1 3 2 2', 'Phần đuôi có số bằng số cần đổi chỗ: phải chọn số lớn hơn hẳn.'],
        ['2\n1 2', '2 1', 'Chỉ có hai số.'],
        ['3\n9 10 11', '9 11 10', 'Phải so theo giá trị số.'],
        ['3\n2 3 1', '3 1 2', 'Phải đổi từ số đầu tiên.'],
      ],
      large: [
        [() => {
          const r = rng(857);
          const a = Array.from({ length: 1000 }, () => 1 + r(1000));
          const tail = a.slice(600).sort((x, y) => y - x);
          return `1000\n${[...a.slice(0, 600), ...tail].join(' ')}`;
        }, '248 875 98 602 775 518 651 159 613 29 776 840 974 323 413 138 537 215 878 700 467 391 871 887 926 69 584 916 157 983 848 680 652 232 467 148 3 936 111 426 801 145 469 22 278 238 281 469 501 825 33 928 150 532 58 653 997 581 382 800 741 894 430 822 467 183 817 861 612 236 429 829 79 401 430 530 357 255 547 644 727 270 121 149 206 261 600 591 188 69 336 983 569 563 580 561 451 433 852 426 815 989 392 611 573 289 620 501 612 600 444 496 886 757 570 151 745 36 842 61 654 919 166 868 222 427 214 522 278 350 258 818 710 325 682 410 171 563 708 111 686 484 367 96 191 232 286 550 195 607 560 148 427 654 810 7 214 552 100 60 718 140 625 922 169 111 349 459 867 654 593 69 24 462 902 880 435 752 125 794 458 824 104 994 150 205 523 233 463 115 254 569 104 347 726 767 755 88 266 438 633 837 394 561 326 8 21 445 632 352 51 768 703 896 713 652 503 748 506 175 922 523 42 739 878 461 584 997 12 779 456 921 629 915 419 910 591 555 317 626 121 273 753 274 719 286 911 371 605 513 882 250 210 869 134 770 387 136 196 774 452 637 506 530 532 346 324 718 151 762 501 817 667 421 783 832 327 745 941 979 332 755 207 973 630 735 75 543 215 138 851 17 272 124 349 465 34 205 419 640 75 910 779 792 15 851 224 600 741 542 596 45 486 902 275 326 102 827 360 548 797 635 164 980 764 601 35 368 442 996 222 663 636 41 229 493 852 288 827 122 329 593 316 838 821 783 109 897 300 829 60 736 796 725 269 666 252 447 554 861 1 427 920 772 476 663 722 628 699 40 415 236 161 166 601 661 537 565 477 215 320 561 930 783 891 809 245 628 652 215 480 53 83 33 276 84 682 196 974 144 974 35 577 259 945 594 626 629 954 305 438 161 948 457 303 468 908 60 666 177 415 971 173 547 596 753 773 344 494 980 757 856 42 564 347 564 459 56 3 702 982 784 527 334 809 838 470 407 868 875 874 676 513 761 521 233 136 465 633 78 192 587 891 643 846 17 511 591 833 238 530 353 444 462 711 551 935 250 784 544 578 997 71 296 658 138 700 776 473 293 141 894 425 826 633 393 875 429 386 432 209 634 832 802 196 813 708 289 32 360 731 822 93 560 207 497 455 888 943 298 187 144 801 910 498 900 565 19 676 946 261 258 44 21 212 433 476 809 663 185 430 801 150 400 764 809 136 493 154 549 187 386 9 984 16 715 847 724 671 554 557 454 172 675 543 472 537 653 968 254 202 239 693 291 81 835 849 983 669 66 516 252 1000 52 657 690 967 221 524 974 792 157 561 408 277 436 303 887 573 430 2 2 14 15 22 24 26 30 35 35 36 44 45 46 46 51 54 57 58 60 63 66 73 74 75 77 78 83 94 95 98 100 102 103 105 107 108 111 116 120 121 124 125 126 128 129 130 130 132 133 133 134 138 139 146 147 149 150 151 154 155 157 164 165 166 176 176 181 182 182 188 195 199 201 202 203 204 206 207 209 210 212 214 219 227 227 230 236 245 245 246 254 255 257 261 262 263 271 274 275 276 277 278 282 285 285 290 291 297 299 299 304 304 305 305 307 307 311 311 313 316 319 321 322 327 328 335 341 341 343 344 344 345 349 352 353 355 355 355 355 358 360 361 364 365 366 366 369 370 373 377 378 392 396 397 398 406 419 422 422 425 425 427 429 430 432 432 433 434 434 435 437 438 445 447 447 449 449 455 456 458 463 468 470 471 473 475 478 478 479 480 480 488 491 492 499 504 506 506 512 514 515 519 521 522 522 522 523 524 527 531 531 533 533 534 535 535 535 536 536 537 537 539 543 545 549 554 556 560 566 572 573 579 582 582 587 589 590 592 597 598 599 603 604 609 611 611 616 616 616 616 617 618 622 627 628 633 636 636 639 640 641 643 648 650 652 655 655 658 661 663 664 666 667 668 670 672 675 675 676 676 676 678 689 694 694 696 697 705 706 708 713 715 716 718 721 723 724 728 728 735 753 760 773 776 779 786 790 790 794 794 796 803 805 807 809 809 810 815 819 819 820 821 823 824 828 829 829 829 831 831 832 835 836 839 843 844 850 850 854 854 854 854 855 856 858 861 862 871 871 872 882 883 885 885 887 887 887 890 895 898 899 902 907 907 908 910 918 918 919 921 923 923 928 931 931 939 940 941 946 946 946 950 950 951 952 955 955 957 960 962 968 968 978 978 981 988 989 990 991', 'Dãy 1000 số, phần đuôi dài đang giảm dần.'],
      ],
      sol: `with open("HOANVI.INP") as f:
    data = list(map(int, f.read().split()))
n = data[0]
a = data[1:1 + n]
i = n - 2
while i >= 0 and a[i] >= a[i + 1]:
    i -= 1
if i < 0:
    kq = "-1"
else:
    j = n - 1
    while a[j] <= a[i]:
        j -= 1
    a[i], a[j] = a[j], a[i]
    a[i + 1:] = a[i + 1:][::-1]
    kq = " ".join(map(str, a))
with open("HOANVI.OUT", "w") as f:
    print(kq, file=f)`,
      hints: [
        'Từ cuối dãy đi ngược tìm i đầu tiên có a[i] < a[i + 1]. Không có i nào thì dãy đang giảm dần: in -1.',
        'Tìm j cuối cùng có a[j] > a[i], đổi chỗ a[i] và a[j], rồi đảo ngược đoạn từ i + 1 tới cuối.',
      ],
    }),
  bai('dt-tl10-c', 'DUONGKINH', 'Đường kính cây', 5, 'Hai lần duyệt cây để tìm đường đi dài nhất',
    'Vương quốc có N thành phố nối với nhau bằng N - 1 con đường hai chiều, sao cho giữa hai thành phố bất kỳ có đúng một đường đi. Con đường thứ i nối thành phố u_i với v_i và dài w_i.\n\nYêu cầu: Tìm độ dài của đường đi dài nhất giữa hai thành phố.',
    'Thành phố xa nhất tính từ một thành phố bất kỳ luôn là một đầu của đường đi dài nhất. Duyệt lần nữa từ thành phố đó là được đáp án, mỗi lần O(N).',
    {
      format: [
        'Dữ liệu vào (DUONGKINH.INP): dòng một là N (1 ≤ N ≤ 5 x 10^4); N - 1 dòng sau, mỗi dòng u_i, v_i, w_i (1 ≤ w_i ≤ 10^4).',
        'Kết quả (DUONGKINH.OUT): độ dài đường đi dài nhất.',
      ],
      io: [
        ['5\n1 2 3\n2 3 4\n2 4 2\n4 5 6', '12'],
        ['2\n1 2 7', '7'],
        ['1\n', '0', 'Chỉ có một thành phố.'],
        ['4\n1 2 1\n1 3 1\n1 4 1', '2', 'Hình ngôi sao.'],
        ['5\n1 2 5\n2 3 5\n3 4 5\n4 5 5', '20', 'Các thành phố nằm trên một đường thẳng.'],
        ['6\n1 2 1\n1 3 10\n3 4 10\n1 5 9\n5 6 9', '38', 'Đường dài nhất đi qua thành phố 1.'],
        ['4\n2 1 100\n3 2 1\n4 2 1', '101', 'Một cạnh rất dài.'],
        ['3\n1 2 5\n1 3 7', '12', 'Đường dài nhất đi qua thành phố 1.'],
        ['4\n2 3 1\n3 4 10\n1 2 10', '21', 'Đường dài nhất đi qua mọi thành phố.'],
        ['3\n1 2 9\n2 3 10', '19', 'Phải cộng theo giá trị số.'],
      ],
      large: [
        [() => randomTree(859, 50000, 10000), '234654', 'Cây ngẫu nhiên 5 x 10^4 thành phố.'],
        [() => `50000\n${lines(49999, (i) => `${i + 1} ${i + 2} ${1 + ((i * 7919) % 10000)}`)}`, '250022918', 'Cây là một đường dài 5 x 10^4: đệ quy sâu sẽ lỗi.'], [() => `2000\n${lines(1999, (i) => `${i + 2} ${Math.floor(i / 2) + 1} ${10000 - ((i * 37) % 9999)}`)}`, '170738', 'Đủ 2000 thành phố, đường dài nhất không đi qua thành phố 1 thì vẫn phải tìm ra.'], [() => `50000\n${lines(49999, (i) => `1 ${i + 2} ${(i % 10000) + 1}`)}`, '20000', 'Mọi con đường đều nối với thành phố 1.'],
      ],
      partial: { percent: 40, when: 'N ≤ 2000', has: ([n]) => n <= 2000 },
      sol: `with open("DUONGKINH.INP") as f:
    data = list(map(int, f.read().split()))
n = data[0]
ke = [[] for _ in range(n + 1)]
for i in range(n - 1):
    u, v, w = data[1 + 3 * i], data[2 + 3 * i], data[3 + 3 * i]
    ke[u].append((v, w))
    ke[v].append((u, w))


def xa_nhat(goc):
    dist = [-1] * (n + 1)
    dist[goc] = 0
    ngan_xep = [goc]
    while ngan_xep:
        u = ngan_xep.pop()
        for v, w in ke[u]:
            if dist[v] < 0:
                dist[v] = dist[u] + w
                ngan_xep.append(v)
    xa = dist.index(max(dist))
    return xa, dist[xa]


dau, _ = xa_nhat(1)
_, kq = xa_nhat(dau)
with open("DUONGKINH.OUT", "w") as f:
    print(kq, file=f)`,
      hints: [
        'Duyệt từ thành phố 1, tìm thành phố A xa nhất. Duyệt lần nữa từ A, khoảng cách xa nhất chính là đáp án.',
        'Dùng ngăn xếp (list) thay cho đệ quy: cây có thể là một đường dài 5 x 10^4 đỉnh.',
      ],
    }),
  bai('dt-tl10-d', 'CHIANHOM', 'Chia nhóm kéo co', 5, 'Quy hoạch động tổng tập con bằng phép dịch bit',
    'Lớp có N bạn, bạn thứ i nặng a_i kg. Cô giáo chia cả lớp thành hai nhóm kéo co (mỗi bạn vào đúng một nhóm, một nhóm có thể không có ai) sao cho tổng khối lượng hai nhóm chênh nhau ít nhất.\n\nYêu cầu: Tính độ chênh lệch nhỏ nhất.',
    'Biết mọi tổng có thể của một nhóm là đủ. Số nguyên Python dùng làm dãy bit: bit s bằng 1 khi tạo được tổng s, thêm bạn nặng x là phép bit | (bit << x).',
    {
      format: [
        'Dữ liệu vào (CHIANHOM.INP): dòng một là N (1 ≤ N ≤ 100); dòng hai gồm N số a_i (1 ≤ a_i ≤ 1000).',
        'Kết quả (CHIANHOM.OUT): độ chênh lệch nhỏ nhất.',
      ],
      io: [
        ['4\n3 1 4 2', '0'],
        ['3\n10 1 2', '7'],
        ['1\n7', '7', 'Một bạn: nhóm kia không có ai.'],
        ['2\n5 5', '0', 'Hai bạn nặng bằng nhau.'],
        ['5\n1 1 1 1 1', '1', 'Tổng lẻ thì chênh ít nhất 1.'],
        ['5\n3 3 2 2 2', '0', 'Xếp lần lượt người nặng vào nhóm nhẹ hơn sẽ lệch 2.'],
        ['6\n8 7 6 5 4 3', '1', 'Sáu bạn.'],
        ['2\n1 1000', '999', 'Hai bạn nặng khác nhau.'],
        ['4\n8 7 6 5', '0', 'Các số khác nhau vẫn chia đều được.'],
        ['3\n5 5 1', '1', 'Hai bạn nặng bằng nhau và một bạn nhẹ.'],
        ['18\n1000 993 972 937 888 825 748 988 883 764 962 815 985 810 952 749 863 963', '1', 'Có 18 bạn.'],
        ['19\n1000 1000 1000 1000 1000 1000 1000 1000 1000 1000 1000 1000 1000 1000 1000 1000 1000 1000 1000', '1000', 'Số bạn lẻ, ai cũng nặng nhất.'],
      ],
      large: [
        [() => {
          const r = rng(863);
          return `100\n${seq(100, () => 1 + r(1000))}`;
        }, '1', 'N = 100: thử mọi cách chia là không thể.'],
        [() => `100\n${seq(100, (i) => (i < 99 ? 1000 : 1))}`, '999', 'Một bạn rất nhẹ, các bạn khác nặng như nhau.'], [() => `100\n${seq(100, (i) => i * 2 + 1)}`, '0', 'Mọi cân nặng đều là số lẻ, khác nhau.'],
      ],
      partial: { percent: 30, when: 'N ≤ 18', has: ([n]) => n <= 18 },
      sol: `with open("CHIANHOM.INP") as f:
    data = list(map(int, f.read().split()))
n = data[0]
a = data[1:1 + n]
tong = sum(a)
bit = 1
for x in a:
    bit |= bit << x
co = bin(bit)[2:][::-1]
s = tong // 2
while co[s] != "1":
    s -= 1
with open("CHIANHOM.OUT", "w") as f:
    print(tong - 2 * s, file=f)`,
      hints: [
        'Nếu một nhóm có tổng s thì nhóm kia có tổng - s, chênh lệch |tong - 2s|. Cần biết các tổng s tạo được.',
        'bit = 1; với mỗi x: bit |= bit << x. Rồi tìm s lớn nhất không vượt tong // 2 mà bit thứ s bằng 1.',
      ],
    }),
  bai('dt-tl10-e', 'LICHLAM', 'Lịch làm việc', 5, 'Quy hoạch động trên các đoạn thời gian',
    'Thợ sửa máy nhận được N lời mời; việc thứ i làm từ thời điểm s_i tới thời điểm e_i và được trả p_i đồng. Thợ chỉ làm được một việc mỗi lúc; việc sau có thể bắt đầu đúng lúc việc trước kết thúc.\n\nYêu cầu: Tính tổng tiền công lớn nhất.',
    'Khác bài Lịch họp, mỗi việc có tiền công riêng nên tham lam không còn đúng. Sắp xếp theo thời điểm kết thúc; f[i] = max(bỏ việc i, p_i + f[số việc kết thúc trước s_i]), tìm số đó bằng bisect.',
    {
      format: [
        'Dữ liệu vào (LICHLAM.INP): dòng một là N; N dòng sau, mỗi dòng s_i, e_i, p_i (0 ≤ s_i < e_i ≤ 10^9; 1 ≤ p_i ≤ 10^6).',
        'Kết quả (LICHLAM.OUT): tổng tiền công lớn nhất.',
        'Giới hạn: N ≤ 10^5.',
      ],
      io: [
        ['3\n1 3 5\n2 5 6\n4 6 5', '10'],
        ['2\n0 10 100\n1 2 30', '100'],
        ['1\n0 1 7', '7', 'Một việc.'],
        ['2\n1 5 3\n5 9 4', '7', 'Việc sau bắt đầu đúng lúc việc trước kết thúc.'],
        ['3\n1 10 10\n1 5 6\n5 10 6', '12', 'Hai việc ngắn lợi hơn một việc dài.'],
        ['4\n1 2 1\n1 2 5\n2 3 1\n2 3 5', '10', 'Các việc trùng giờ: chọn việc trả nhiều hơn.'],
        ['4\n1 4 4\n2 6 6\n5 8 3\n7 9 5', '11', 'Chọn nhiều việc nhất không cho tiền nhiều nhất.'],
        ['2\n3 5 4\n1 3 5', '9', 'Danh sách chưa sắp xếp, hai việc chạm nhau.'],
        ['3\n1 100 50\n2 3 20\n4 5 20', '50', 'Một việc dài trả cao hơn hai việc ngắn.'],
        ['3\n9 10 1\n10 11 1\n100 101 1', '3', 'Phải so theo giá trị số.'],
        ['2\n2 5 13\n4 5 2\n', '13', 'Hai việc chồng giờ và kết thúc cùng lúc.'],
        ['1\n0 1000000000 1000000', '1000000', 'Một việc kéo dài hết cỡ, tiền công lớn nhất.'],
        ['15\n0 4 10\n3 8 81\n6 12 62\n9 13 43\n12 17 24\n15 21 95\n18 22 76\n21 26 57\n24 30 38\n27 31 19\n30 35 90\n33 39 71\n36 40 52\n39 44 33\n42 48 14', '432', 'Có 15 lời mời.'],
      ],
      large: [[() => {
        const r = rng(877);
        return `100000\n${lines(100000, () => {
          const s = r(1000000000);
          return `${s} ${Math.min(1000000000, s + 1 + r(30000))} ${1 + r(1000000)}`;
        })}`;
      }, '26862357568', 'N = 10^5.'], [() => `100000\n${lines(100000, (i) => `${i} ${i + 1} ${(i % 7) + 1}`)}`, '399995', 'Việc nào cũng bắt đầu đúng lúc việc trước kết thúc.'], [() => `100000\n${lines(100000, (i) => `${i} ${1000000000 - i} ${((i * 7919) % 1000000) + 1}`)}`, '999950', 'Các việc lồng vào nhau nên chỉ nhận được một.']],
      partial: { percent: 30, when: 'N ≤ 15', has: ([n]) => n <= 15 },
      sol: `from bisect import bisect_right

with open("LICHLAM.INP") as f:
    data = list(map(int, f.read().split()))
n = data[0]
viec = sorted((data[2 + 3 * i], data[1 + 3 * i], data[3 + 3 * i]) for i in range(n))
ket_thuc = [e for e, _, _ in viec]
f_ = [0] * (n + 1)
for i, (e, s, p) in enumerate(viec, 1):
    j = bisect_right(ket_thuc, s, 0, i - 1)
    f_[i] = max(f_[i - 1], f_[j] + p)
with open("LICHLAM.OUT", "w") as f:
    print(f_[n], file=f)`,
      hints: [
        'Sắp xếp các việc theo thời điểm kết thúc. f[i] là tiền công lớn nhất khi chỉ xét i việc kết thúc sớm nhất.',
        'Bỏ việc i: f[i - 1]. Nhận việc i: p_i + f[j], với j là số việc kết thúc không muộn hơn s_i (bisect_right trên danh sách thời điểm kết thúc).',
      ],
    }),
];
