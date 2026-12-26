// Nút vào nhanh bằng tài khoản mẫu, chỉ có khi chạy thử trên máy (npm run dev).
// AuthGatePage chỉ nạp tệp này trong chế độ dev, nên bản đưa lên web không chứa mật khẩu mẫu.
import React from 'react';
import { apiClient } from '../../lib/apiClient.ts';
import { DuoButton } from '../ui/DuoButton.tsx';

type StudentLogin = Awaited<ReturnType<typeof apiClient.studentLogin>>;
type StaffLogin = Awaited<ReturnType<typeof apiClient.teacherLogin>>;

const STYLE = {
  student: 'border-emerald-200 dark:border-emerald-800/80 bg-emerald-50/70 dark:bg-emerald-950/30',
  teacher: 'border-purple-200 dark:border-purple-800 bg-purple-50/70 dark:bg-purple-950/30',
  admin: 'border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30',
};

const DemoLogin: React.FC<{
  role: keyof typeof STYLE;
  busy: boolean;
  /** Bật trạng thái bận, chạy việc đăng nhập và báo lỗi nếu hỏng */
  run: (login: () => Promise<void>) => void;
  onStudent: (res: StudentLogin) => void;
  onStaff: (res: StaffLogin, to: '/teacher' | '/admin') => void;
}> = ({ role, busy, run, onStudent, onStaff }) => {
  const student = (username: string) =>
    run(async () => onStudent(await apiClient.studentLogin({ classCode: 'DEMO10', username, pin: '1234' })));
  const teacher = () => run(async () => onStaff(await apiClient.teacherLogin({ username: 'gv', password: 'gv123456' }), '/teacher'));
  const admin = () => run(async () => onStaff(await apiClient.adminLogin({ username: 'admin', password: 'admin12345' }), '/admin'));

  return (
    <div className={`rounded-2xl border-2 p-3 flex flex-wrap items-center justify-between gap-2 text-xs ${STYLE[role]}`}>
      <span className="font-bold text-slate-600 dark:text-slate-300">Chạy thử trên máy:</span>
      <div className="flex flex-wrap items-center gap-1.5">
        {role === 'student' &&
          ['hs', 'hs2', 'hs3'].map((name) => (
            <DuoButton key={name} type="button" size="sm" variant={name === 'hs' ? 'green' : 'outline'} disabled={busy} onClick={() => student(name)}>
              {name === 'hs' ? 'Vào HS mẫu' : name}
            </DuoButton>
          ))}
        {role === 'teacher' && (
          <DuoButton type="button" size="sm" variant="blue" disabled={busy} onClick={teacher}>
            Vào GV mẫu
          </DuoButton>
        )}
        {role === 'admin' && (
          <DuoButton type="button" size="sm" variant="amber" disabled={busy} onClick={admin}>
            Vào Admin mẫu
          </DuoButton>
        )}
      </div>
    </div>
  );
};

export default DemoLogin;
