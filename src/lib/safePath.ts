/**
 * Chỉ nhận đường dẫn trong chính trang web này. Địa chỉ quay về nằm trên thanh địa chỉ nên ai gửi link cũng sửa được:
 * "//trang-khac" hay "/\trang-khac" sẽ bị trình duyệt hiểu là trang khác.
 */
export function safeInternalPath(value: string | null | undefined, fallback: string): string {
  return value && /^\/(?![/\\])/.test(value) ? value : fallback;
}
