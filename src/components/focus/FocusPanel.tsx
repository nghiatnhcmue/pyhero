import React from 'react';
import { Pause, Play } from 'lucide-react';
import { dayOf } from '../../lib/engine/activity.ts';
import { clockText, FOCUS_CHOICES, REST_MINUTES, secondsLeft, startFocus, startRest } from '../../lib/engine/focus.ts';
import { toDateStr } from '../../lib/engine/progress.ts';
import { focusTimer, useFocusTimer } from '../../lib/focusTimer.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { MeterBar } from '../games/GameFrame.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';

const stop = () => focusTimer.set({ phase: 'off' });

const NOTE = 'text-sm font-semibold leading-relaxed text-slate-600 dark:text-slate-300';

/** Các nút chọn số phút, bấm là đồng hồ chạy */
export const FocusStart: React.FC<{ onStart?: () => void }> = ({ onStart }) => (
  <div className="grid grid-cols-3 sm:flex gap-2.5">
    {FOCUS_CHOICES.map((minutes) => (
      <DuoButton
        key={minutes}
        type="button"
        size="sm"
        variant="outline"
        onClick={() => {
          focusTimer.set(startFocus(minutes));
          onStart?.();
        }}
      >
        <Play className="hidden sm:block h-3.5 w-3.5 fill-current" /> {minutes} phút
      </DuoButton>
    ))}
  </div>
);

const TimeLeft: React.FC<{ seconds: number; share: number; label: string; color: string }> = ({ seconds, share, label, color }) => (
  <div className="space-y-2.5">
    <div role="timer" aria-label={label} className="text-5xl font-black tabular-nums">
      {clockText(seconds)}
    </div>
    <MeterBar value={share} label={label} color={color} className="h-3" smooth={false} />
  </div>
);

/** Đồng hồ và các nút đúng với giai đoạn đang ở: chưa bấm giờ, đang học, học xong, đang nghỉ, nghỉ xong */
export const FocusPanel: React.FC<{ onStart?: () => void }> = ({ onStart }) => {
  const timer = useFocusTimer();
  const { state } = useAppStore();
  const now = Date.now();
  const seconds = secondsLeft(timer, now);

  switch (timer.phase) {
    case 'off': {
      const today = dayOf(state.activity, toDateStr(new Date())).focus;
      return (
        <div className="space-y-3">
          <p className={NOTE}>
            Chọn số phút rồi học tới khi chuông báo. Bạn chuyển sang thẻ hay ứng dụng khác thì đồng hồ tự dừng.
            {today > 0 && ` Hôm nay bạn đã tập trung ${today} phút.`}
          </p>
          <FocusStart onStart={onStart} />
        </div>
      );
    }
    case 'focus':
      return (
        <div className="space-y-4">
          <TimeLeft
            seconds={seconds}
            share={timer.spentMs / (timer.minutes * 60_000)}
            label={`Còn ${clockText(seconds)} của lượt ${timer.minutes} phút`}
            color="bg-sky-500"
          />
          {timer.idle && timer.running && (
            <p className={NOTE}>Lâu rồi bạn chưa gõ hay bấm gì nên đồng hồ đang chờ. Bạn học tiếp là nó chạy lại.</p>
          )}
          <div className="flex flex-wrap gap-2.5">
            <DuoButton
              type="button"
              variant={timer.running ? 'outline' : 'green'}
              onClick={() => focusTimer.set({ ...timer, running: !timer.running, idle: false })}
            >
              {timer.running ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
              {timer.running ? 'Tạm dừng' : 'Tiếp tục'}
            </DuoButton>
            <DuoButton type="button" variant="outline" onClick={stop}>
              Kết thúc
            </DuoButton>
          </div>
        </div>
      );
    case 'rest':
      return (
        <div className="space-y-4">
          <TimeLeft
            seconds={seconds}
            share={1 - seconds / (REST_MINUTES * 60)}
            label={`Còn ${clockText(seconds)} giờ nghỉ`}
            color="bg-emerald-500"
          />
          <p className={NOTE}>Đứng dậy, nhìn ra xa và uống một ngụm nước nhé.</p>
          <div className="flex flex-wrap gap-2.5">
            <DuoButton type="button" variant="outline" onClick={() => focusTimer.set(startFocus(timer.minutes))}>
              Học tiếp ngay
            </DuoButton>
            <DuoButton type="button" variant="outline" onClick={stop}>
              Kết thúc
            </DuoButton>
          </div>
        </div>
      );
    default: {
      const done = timer.phase === 'done';
      return (
        <div className="space-y-3">
          <div>
            <p className="font-black">{done ? `Bạn đã tập trung đủ ${timer.minutes} phút!` : 'Hết giờ nghỉ rồi'}</p>
            <p className={NOTE}>
              {done
                ? `Nghỉ mắt ${REST_MINUTES} phút rồi học tiếp sẽ nhớ lâu hơn.`
                : 'Đầu óc tỉnh táo rồi thì mình học tiếp nhé.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {done && (
              <DuoButton type="button" size="sm" variant="green" onClick={() => focusTimer.set(startRest(timer.minutes, now))}>
                Nghỉ {REST_MINUTES} phút
              </DuoButton>
            )}
            <DuoButton
              type="button"
              size="sm"
              variant={done ? 'outline' : 'green'}
              onClick={() => focusTimer.set(startFocus(timer.minutes))}
            >
              Học {done ? 'thêm' : 'tiếp'} {timer.minutes} phút
            </DuoButton>
            <DuoButton type="button" size="sm" variant="outline" onClick={stop}>
              Để sau
            </DuoButton>
          </div>
        </div>
      );
    }
  }
};
