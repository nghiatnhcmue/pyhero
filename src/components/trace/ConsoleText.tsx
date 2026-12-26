import React from 'react';
import { screenParts, type TraceState } from '../../lib/trace.ts';

/** Nội dung màn hình, phần được gõ vào có màu riêng để không lẫn với phần in ra */
export const ConsoleText: React.FC<{ state: TraceState }> = ({ state }) =>
  screenParts(state).map(({ text, typed }, i) =>
    typed ? (
      <span key={i} className="text-sky-300">
        {text}
      </span>
    ) : (
      text
    ),
  );
