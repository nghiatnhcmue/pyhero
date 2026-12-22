/** Chép vào bộ nhớ tạm. Trả về false khi trình duyệt không cho, để giao diện không báo nhầm là đã chép */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Trang không chạy HTTPS hoặc bị chặn quyền: thử cách cũ
  }
  const box = document.createElement('textarea');
  box.value = text;
  box.setAttribute('readonly', '');
  box.style.position = 'fixed';
  box.style.opacity = '0';
  document.body.appendChild(box);
  box.select();
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    // Không có cách nào khác, báo là chưa chép được
  }
  box.remove();
  return copied;
}
