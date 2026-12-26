export interface D1Meta {
  changes?: number;
}

export interface D1RunResult {
  success: boolean;
  meta?: D1Meta;
}

export interface D1AllResult<T = Record<string, unknown>> {
  results: T[];
}

export interface D1PreparedStatementLike {
  bind(...values: unknown[]): D1PreparedStatementLike;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<D1AllResult<T>>;
  run(): Promise<D1RunResult>;
}

export interface D1DatabaseLike {
  prepare(sql: string): D1PreparedStatementLike;
  batch(statements: D1PreparedStatementLike[]): Promise<unknown[]>;
}

export interface Env {
  DB?: D1DatabaseLike;
  TEACHER_INVITE_CODE?: string;
  GOOGLE_CLIENT_ID?: string;
  FIREBASE_API_KEY?: string;
  FIREBASE_PROJECT_ID?: string;
  FIREBASE_AUTH_DOMAIN?: string;
  ADMIN_EMAILS?: string;
  /** '1': có tài khoản mẫu với mật khẩu công khai. Chỉ máy chủ chạy thử (vite.config.ts) đặt, không đặt trên Cloudflare. */
  DEMO_ACCOUNTS?: string;
  ASSETS?: {
    fetch(request: Request): Promise<Response>;
  };
}
