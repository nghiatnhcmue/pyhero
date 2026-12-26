export interface ProjectTest {
  in?: string;
  out?: string;
  /** Lời gọi hàm và giá trị phải trả về, viết theo cú pháp Python */
  call?: string;
  returns?: string;
  /** Có lời nhắc thì là test ẩn, học sinh chỉ thấy lời nhắc */
  hint?: string;
}

export interface ProjectStep {
  title: string;
  task: string;
  hints: string[];
  /** Vì sao làm như vậy, hiện cùng lời giải */
  why: string;
  /** Cả chương trình sau khi làm xong bước này */
  code: string;
  tests: ProjectTest[];
}

/** Một chương trình trọn vẹn, học sinh viết dần qua từng bước. Bước sau làm tiếp trên code của bước trước. */
export interface Project {
  id: string;
  /** Dùng kiến thức tới Unit này */
  unit: number;
  title: string;
  /** Làm xong thì chương trình biết làm gì */
  about: string;
  steps: ProjectStep[];
  /** Ý tưởng tự làm thêm */
  ideas: string[];
}
