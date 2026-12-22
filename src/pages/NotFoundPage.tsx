import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { BibiMascot } from '../components/ui/BibiMascot.tsx';
import { DuoButton } from '../components/ui/DuoButton.tsx';

export const NotFoundPage: React.FC = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  return (
    <div className="max-w-md mx-auto rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-7 text-center space-y-4">
      <BibiMascot mood="thinking" size={104} className="justify-center" />
      <h1 className="text-xl font-black">Không có trang này</h1>
      <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 break-words">
        PyHero không có trang ở địa chỉ <strong className="font-mono">{pathname}</strong>. Bạn kiểm tra lại đường dẫn, hoặc
        quay về bản đồ học.
      </p>
      <DuoButton variant="green" onClick={() => navigate('/')}>
        Về bản đồ học
      </DuoButton>
    </div>
  );
};
