/** Sinh mã PIN và mật khẩu ngẫu nhiên để thầy cô, Admin cấp cho người khác */

/** 6 chữ số, không bắt đầu bằng 0 vì Excel bỏ mất số 0 ở đầu khi mở tệp CSV */
export function randomPin(): string {
  return String(100_000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900_000));
}

/** Bỏ các ký tự dễ đọc nhầm như 0/O, 1/l/I */
const PASSWORD_CHARS = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789';

export function randomPassword(length = 12): string {
  return Array.from(crypto.getRandomValues(new Uint32Array(length)), (n) => PASSWORD_CHARS[n % PASSWORD_CHARS.length]).join('');
}
