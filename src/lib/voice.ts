import { useEffect, useId, useMemo, useRef, useSyncExternalStore } from 'react';

/** Cách đọc phép tính khi đứng giữa hai vế */
const OPERATORS: Record<string, string> = {
  '==': 'so sánh bằng',
  '!=': 'khác',
  '<=': 'nhỏ hơn hoặc bằng',
  '>=': 'lớn hơn hoặc bằng',
  '<': 'nhỏ hơn',
  '>': 'lớn hơn',
  '+=': 'cộng thêm',
  '-=': 'trừ đi',
  '*=': 'nhân với',
  '//=': 'chia lấy nguyên cho',
  '//': 'chia lấy nguyên',
  '**': 'mũ',
  '%': 'chia lấy dư',
  '+': 'cộng',
  '-': 'trừ',
  '*': 'nhân',
  '×': 'nhân',
  '/': 'chia',
  '=': 'bằng',
  '<<': 'dịch trái',
  '>>': 'dịch phải',
  '&': 'và',
  '|': 'hoặc',
};
/** So sánh thì câu nào cũng đọc như phép tính, ví dụ "phải kiểm tra >= 8 trước" */
const COMPARE = /^(!=|[<>]=?)$/;

/** Tên của ký hiệu khi được nhắc tới một mình, dài đứng trước để không bị cắt đôi */
const SIGN_NAMES: Array<[sign: string, name: string]> = [
  ['//=', 'hai dấu gạch chéo bằng'],
  ['==', 'hai dấu bằng'],
  ['!=', 'khác'],
  ['<=', 'nhỏ hơn hoặc bằng'],
  ['>=', 'lớn hơn hoặc bằng'],
  ['+=', 'cộng bằng'],
  ['-=', 'trừ bằng'],
  ['*=', 'nhân bằng'],
  ['//', 'hai dấu gạch chéo'],
  ['**', 'hai dấu sao'],
  ['&&', 'hai dấu và'],
  ['||', 'hai dấu gạch đứng'],
  ['≤', 'nhỏ hơn hoặc bằng'],
  ['≥', 'lớn hơn hoặc bằng'],
  ['≠', 'khác'],
  ['√', 'căn'],
  ['=', 'dấu bằng'],
  ['+', 'dấu cộng'],
  ['*', 'dấu sao'],
  ['/', 'dấu gạch chéo'],
  ['%', 'dấu phần trăm'],
  ['^', 'dấu mũ'],
  ['#', 'dấu thăng'],
  ['@', 'a còng'],
  ['&', 'dấu và'],
  ['|', 'dấu gạch đứng'],
  ['<', 'nhỏ hơn'],
  ['>', 'lớn hơn'],
];

const CODE_WORD = /^[\w.,:;()[\]!-]+$/;

/** Đổi ký hiệu code thành lời để giọng đọc không đọc sai hoặc bỏ sót */
export function spokenText(say: string): string {
  let text = say
    .replace(/\\n/g, ' xuống dòng ')
    .replace(/["']/g, '')
    .replace(/[[{(]\s*\.\.\.\s*[\]})]/g, ' ')
    .replace(/\[::-1\]/g, '')
    .replace(/\[(\w*):(\w*)\]/g, (_, from: string, to: string) => `${from && ` từ ${from}`}${to && ` tới ${to}`}`)
    .replace(/\s*→\s*/g, ', rồi tới ')
    .replace(/\s+[—–]\s+/g, ', ');

  // Ký hiệu có dấu cách hai bên: giữa hai vế của phép tính thì đọc là phép tính
  const words = text.split(' ');
  text = words
    .map((word, i) => {
      const spoken = OPERATORS[word];
      if (!spoken || i === 0 || i === words.length - 1) return word;
      return COMPARE.test(word) || (CODE_WORD.test(words[i - 1]) && CODE_WORD.test(words[i + 1])) ? spoken : word;
    })
    .join(' ')
    .replace(/(\w)\*\*(\w)/g, '$1 mũ $2')
    .replace(/(\w)=(\w)/g, '$1 bằng $2')
    .replace(/([a-z\d])-(\d)/gi, '$1 trừ $2')
    .replace(/(^|[\s([,])-(\w)/g, '$1âm $2')
    .replace(/(^|[\s([,])-(?=[\s),.;]|$)/g, '$1dấu trừ')
    .replace(/(\d)%/g, '$1 phần trăm');

  // Lời gọi hàm: ten(a, b) đọc là "ten a, b". Ngoặc trong câu văn thì để nguyên cho giọng đọc ngắt nhịp.
  for (let before = ''; before !== text; ) {
    before = text;
    text = text.replace(/(\w)\(([^()]*)\)/g, '$1 $2');
  }
  text = text.replace(/\(\s*\)/g, ' ').replace(/\(:\)/g, '(dấu hai chấm)').replace(/[[\]{}_\\]/g, ' ');
  text = text.replace(/(\p{L})\/(?=\p{L})/gu, '$1 ');
  for (const [sign, name] of SIGN_NAMES) text = text.split(sign).join(` ${name} `);

  return (
    text
      .replace(/(\w)\.([A-Za-z])/g, '$1 $2')
      .replace(/(^|[\s,(])\.(\w)/g, '$1$2')
      // Có máy đánh vần từng chữ của từ viết hoa toàn bộ
      .replace(/\p{Lu}{2,}/gu, (word) => (/[^A-Z]/.test(word) ? word.toLowerCase() : word))
      .replace(/\s+/g, ' ')
      .replace(/(^|\s)(?:hai )?dấu ((?:hai )?dấu )/gi, '$1$2')
      // "dấu (:)" hay "dấu bằng (=)" thì chỉ đọc một lần
      .replace(/(^|\s)dấu \( ?(dấu [^()]+?) ?\)/gi, '$1$2')
      .replace(/(dấu [\p{L} ]+?) \( ?\1 ?\)/gu, '$1')
      .replace(/ +([.,;:!?)])/g, '$1')
      .replace(/\( +/g, '(')
      .trim()
  );
}

/** Tách từng câu: có trình duyệt tự ngừng giữa chừng khi phải đọc một đoạn dài */
export const sentencesOf = (text: string): string[] =>
  text
    .replace(/([.!?;:])\s+/g, '$1\n')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

export type VoiceLang = 'vi' | 'en';

/** Giọng hợp nhất của máy cho một thứ tiếng, null nếu máy không có */
export function pickVoice(voices: readonly SpeechSynthesisVoice[], lang: VoiceLang): SpeechSynthesisVoice | null {
  const code = (v: SpeechSynthesisVoice) => v.lang.toLowerCase().replace('_', '-');
  const mine = voices.filter((v) => code(v).split('-')[0] === lang);
  // Phiên âm trong Sổ tay theo giọng Mỹ
  const best = lang === 'en' && mine.some((v) => code(v) === 'en-us') ? mine.filter((v) => code(v) === 'en-us') : mine;
  // Giọng "Natural" của Edge và giọng Google nghe tự nhiên hơn giọng cũ của Windows
  return best.find((v) => /natural|google/i.test(v.name)) ?? best[0] ?? null;
}

let voices: readonly SpeechSynthesisVoice[] = [];
const voiceWatchers = new Set<() => void>();

function loadVoices(): void {
  voices = window.speechSynthesis.getVoices();
  voiceWatchers.forEach((tell) => tell());
}

/** Danh sách giọng thường tới sau khi trang đã hiện, nên phải chờ báo */
function watchVoices(tell: () => void): () => void {
  if (!('speechSynthesis' in window)) return () => undefined;
  voiceWatchers.add(tell);
  if (voiceWatchers.size === 1) {
    // Safari cũ không báo khi có giọng mới, nhưng trả về đủ ngay lần hỏi đầu
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    voices = window.speechSynthesis.getVoices();
  }
  return () => {
    voiceWatchers.delete(tell);
    if (voiceWatchers.size === 0) window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
  };
}

/** Giọng đọc có sẵn trong trình duyệt hoặc hệ điều hành. Không phải máy nào cũng có giọng tiếng Việt. */
export function useVoice(lang: VoiceLang): SpeechSynthesisVoice | null {
  const all = useSyncExternalStore(watchVoices, () => voices);
  return useMemo(() => pickVoice(all, lang), [all, lang]);
}

function utterance(text: string, voice: SpeechSynthesisVoice, rate: number): SpeechSynthesisUtterance {
  const line = new SpeechSynthesisUtterance(voice.lang.toLowerCase().startsWith('vi') ? spokenText(text) : text);
  line.voice = voice;
  line.lang = voice.lang;
  line.rate = rate;
  return line;
}

export interface Voice {
  /** Máy có giọng đọc tiếng Việt không */
  available: boolean;
  speak: (text: string, rate: number) => void;
  stop: () => void;
  /** Đang đọc dở câu hiện tại */
  isSpeaking: () => boolean;
}

/** Đọc lời của video, mỗi lần một câu */
export function useVietnameseVoice(): Voice {
  const voice = useVoice('vi');
  /** Câu đang đọc. Câu cũ bị ngắt cũng báo onend, nên phải biết câu nào là câu mới nhất. */
  const current = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(
    () => () => {
      if (current.current) window.speechSynthesis.cancel();
    },
    [],
  );

  return useMemo(
    () => ({
      available: voice !== null,
      speak: (text, rate) => {
        if (!voice) return;
        window.speechSynthesis.cancel();
        const line = utterance(text, voice, rate);
        line.onend = line.onerror = () => {
          if (current.current === line) current.current = null;
        };
        current.current = line;
        window.speechSynthesis.speak(line);
      },
      stop: () => {
        current.current = null;
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      },
      isSpeaking: () => current.current !== null,
    }),
    [voice],
  );
}

/** Đoạn đang được đọc. Mỗi lúc chỉ đọc một đoạn, bấm đoạn khác thì đoạn cũ dừng. */
let reading: { key: string; lines: SpeechSynthesisUtterance[] } | null = null;
const readingWatchers = new Set<() => void>();

function setReading(next: typeof reading): void {
  reading = next;
  readingWatchers.forEach((tell) => tell());
}

const watchReading = (tell: () => void) => {
  readingWatchers.add(tell);
  return () => void readingWatchers.delete(tell);
};

export interface ReadAloud {
  available: boolean;
  isReading: boolean;
  toggle: () => void;
}

/** Bấm để nghe đọc một đoạn chữ, bấm lần nữa thì dừng */
export function useReadAloud(text: string, lang: VoiceLang = 'vi'): ReadAloud {
  const voice = useVoice(lang);
  const key = useId();
  const isReading = useSyncExternalStore(watchReading, () => reading?.key === key);

  const stop = () => {
    if (reading?.key !== key) return;
    setReading(null);
    window.speechSynthesis.cancel();
  };
  const latestStop = useRef(stop);
  latestStop.current = stop;
  // Đóng thẻ đang đọc thì thôi đọc
  useEffect(() => () => latestStop.current(), []);

  const start = () => {
    if (!voice) return;
    window.speechSynthesis.cancel();
    const lines = sentencesOf(text).map((line) => utterance(line, voice, 1));
    if (lines.length === 0) return;
    const run = { key, lines };
    const done = () => {
      if (reading === run) setReading(null);
    };
    lines[lines.length - 1].onend = done;
    lines.forEach((line) => (line.onerror = done));
    setReading(run);
    lines.forEach((line) => window.speechSynthesis.speak(line));
  };

  return { available: voice !== null, isReading, toggle: isReading ? stop : start };
}
