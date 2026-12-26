export type GameId = 'race' | 'boss' | 'bugs' | 'memory' | 'climb' | 'robot' | 'typing' | 'duel';

export interface GameInfo {
  id: GameId;
  title: string;
  tagline: string;
  rules: string[];
  /** Màu nền của biểu tượng */
  tile: string;
}

export const GAMES: GameInfo[] = [
  {
    id: 'robot',
    title: 'Robot Bibi',
    tagline: 'Viết code Python thật để đưa Bibi tới lá cờ',
    rules: [
      'Mỗi màn là một sân ô vuông. Bibi làm theo từng dòng code bạn viết.',
      'Tới cờ và nhặt đủ sao là qua màn.',
      'Chương trình càng gọn càng nhiều sao.',
    ],
    tile: 'from-teal-400 to-emerald-600',
  },
  {
    id: 'boss',
    title: 'Đấu trùm',
    tagline: 'Mỗi Unit một con trùm, ra đòn bằng câu trả lời đúng',
    rules: [
      'Trùm có 100 máu, bạn có 3 mạng.',
      'Trả lời nhanh, câu khó và đúng liên tiếp đều làm đòn mạnh hơn.',
      'Cứ 3 câu đúng liên tiếp thì được một vật phẩm.',
    ],
    tile: 'from-purple-500 to-indigo-700',
  },
  {
    id: 'race',
    title: 'Đua tốc độ',
    tagline: '60 giây, trả lời càng nhiều câu càng tốt',
    rules: [
      'Mỗi câu đúng được ít nhất 10 điểm, câu khó được nhiều hơn.',
      'Đúng liên tiếp thì mỗi câu được cộng thêm điểm.',
      'Trả lời sai bị trừ 4 giây.',
    ],
    tile: 'from-amber-400 to-orange-600',
  },
  {
    id: 'bugs',
    title: 'Săn bọ',
    tagline: 'Tìm dòng sai trong chương trình rồi chọn cách sửa',
    rules: [
      'Có 6 chương trình, mỗi chương trình có một dòng sai.',
      'Chạm vào dòng bạn nghi ngờ, tìm đúng rồi thì chọn cách sửa.',
      'Chỉ nhầm dòng, sửa nhầm hoặc nghĩ lâu đều bị trừ điểm.',
    ],
    tile: 'from-rose-400 to-red-600',
  },
  {
    id: 'climb',
    title: 'Leo đỉnh',
    tagline: '15 câu khó dần, từ chân núi lên tới đỉnh',
    rules: [
      'Mỗi câu đúng lên một tầng. Trả lời sai là dừng lượt leo.',
      'Qua trại ở tầng 5 và tầng 10 thì có sai cũng không tụt thấp hơn trại.',
      'Có 3 quyền trợ giúp, mỗi quyền dùng một lần.',
    ],
    tile: 'from-sky-400 to-blue-600',
  },
  {
    id: 'memory',
    title: 'Lật thẻ',
    tagline: 'Ghép mỗi biểu thức với giá trị của nó',
    rules: [
      'Mỗi lượt lật 2 thẻ. Khớp nhau thì cặp thẻ đó mở luôn.',
      'Càng ít lượt lật càng nhiều sao.',
    ],
    tile: 'from-fuchsia-400 to-purple-600',
  },
  {
    id: 'typing',
    title: 'Gõ code',
    tagline: 'Chép lại 3 đoạn code thật nhanh và thật đúng',
    rules: [
      'Xuống dòng thì thụt lề tự có sẵn.',
      'Gõ sai thì xóa lùi để sửa, đúng hết mới qua đoạn sau.',
      'Nhớ tắt bộ gõ tiếng Việt trước khi bắt đầu.',
    ],
    tile: 'from-slate-500 to-slate-700',
  },
  {
    id: 'duel',
    title: 'Đấu đôi',
    tagline: 'Hai người một máy, ai đúng trước thì được điểm',
    rules: [
      'Người bên trái bấm A S D F, người bên phải bấm H J K L. Dùng màn hình cảm ứng thì mỗi người chạm phần của mình.',
      'Trả lời sai thì phải chờ tới câu sau.',
      'Ai được 7 điểm trước là thắng.',
    ],
    tile: 'from-lime-500 to-green-700',
  },
];

export const gameInfo = (id: GameId): GameInfo => GAMES.find((g) => g.id === id)!;
