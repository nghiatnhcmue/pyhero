export function encodeSharePayload(payload: object): string {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Địa chỉ mở sẵn một đoạn code trong trang Viết code. Code người học đang viết dở được cất đi, không mất. */
export function playgroundLink(code: string, stdin = '', ioFile?: string): string {
  const payload = {
    files: [{ name: 'main.py', content: `${code.trimEnd()}\n` }],
    activeFile: 'main.py',
    stdin,
    ioFile: ioFile ?? 'BAI1',
    useFileMode: ioFile !== undefined,
  };
  return `/playground#share=${encodeSharePayload(payload)}`;
}
