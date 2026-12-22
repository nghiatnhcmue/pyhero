import React from 'react';
import { isMissingChunk } from '../../lib/chunks.ts';
import { BibiMascot } from '../ui/BibiMascot.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';

function explain(error: Error): { title: string; text: string; showDetail: boolean } {
  if (!isMissingChunk(error)) {
    return {
      title: 'Màn hình này gặp lỗi',
      text: 'Tiến độ đã lưu không bị mất. Bạn tải lại trang nhé. Nếu vẫn lỗi, hãy gửi dòng chữ dưới đây cho người quản trị.',
      showDetail: true,
    };
  }
  return navigator.onLine
    ? { title: 'PyHero vừa có bản mới', text: 'Bạn tải lại trang để dùng tiếp.', showDetail: false }
    : { title: 'Đang mất mạng', text: 'Trang này chưa được tải về máy. Có mạng lại thì bấm tải lại trang.', showDetail: false };
}

/** Một màn bị lỗi thì báo rõ và chỉ đường quay lại, không để người dùng trước trang trắng */
export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: unknown) {
    return { error: error instanceof Error ? error : new Error(String(error)) };
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    const { title, text, showDetail } = explain(error);
    return (
      <div className="flex items-center justify-center p-6">
        <div
          role="alert"
          className="max-w-md w-full rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-7 text-center space-y-4 text-slate-900 dark:text-slate-100"
        >
          <BibiMascot mood="encouraging" size={104} className="justify-center" />
          <h1 className="text-xl font-black">{title}</h1>
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">{text}</p>
          {showDetail && (
            <code className="block rounded-xl bg-slate-100 dark:bg-[#0B1220] p-3 text-left text-xs break-words">{error.message}</code>
          )}
          <div className="flex flex-wrap justify-center gap-2.5">
            <DuoButton variant="green" onClick={() => window.location.reload()}>
              Tải lại trang
            </DuoButton>
            <DuoButton variant="outline" onClick={() => window.location.assign('/')}>
              Về bản đồ học
            </DuoButton>
          </div>
        </div>
      </div>
    );
  }
}
