import React from 'react';
import { cellKey, type RobotColor, type RobotFrame, type RobotMap } from '../../lib/games/robot.ts';

const CELL = 48;
const COLOR_FILL: Record<RobotColor, string> = { đỏ: '#FCA5A5', xanh: '#7DD3FC' };
const COLOR_EDGE: Record<RobotColor, string> = { đỏ: '#DC2626', xanh: '#0284C7' };

const xy = (key: string): [number, number] => {
  const [row, col] = key.split(',').map(Number);
  return [col * CELL, row * CELL];
};

/** Bibi nhìn từ trên xuống, mũi nhọn chỉ hướng đang nhìn (góc 0 là sang phải) */
const RobotBody: React.FC = () => (
  <>
    <rect x="-13" y="-20" width="24" height="7" rx="3.5" fill="#334155" />
    <rect x="-13" y="13" width="24" height="7" rx="3.5" fill="#334155" />
    <path d="M14 -8l9 8-9 8Z" fill="#FACC15" stroke="#A16207" strokeWidth="2" strokeLinejoin="round" />
    <rect x="-17" y="-16" width="33" height="32" rx="10" fill="#58CC02" stroke="#2F6B00" strokeWidth="2.5" />
    <rect x="1" y="-11" width="11" height="22" rx="5" fill="#0F172A" />
    <circle cx="6.5" cy="-5" r="2.6" fill="#A7F3D0" />
    <circle cx="6.5" cy="5" r="2.6" fill="#A7F3D0" />
    <path d="M-11 -8v16" stroke="#BEF264" strokeWidth="3" strokeLinecap="round" />
  </>
);

const Star: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <path
    d="M0 -14l4.3 8.7 9.6 1.4-7 6.7 1.7 9.5L0 7.8l-8.6 4.5 1.7-9.5-7-6.7 9.6-1.4Z"
    transform={`translate(${x + CELL / 2} ${y + CELL / 2 + 1})`}
    fill="#FACC15"
    stroke="#B45309"
    strokeWidth="2"
    strokeLinejoin="round"
  />
);

const Flag: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x + CELL / 2} ${y + CELL / 2})`}>
    <ellipse cx="-4" cy="17" rx="11" ry="3.5" fill="#0F172A" opacity="0.18" />
    <path d="M-7 17V-17" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M-6 -17L16 -9L-6 -1Z" fill="#F43F5E" stroke="#9F1239" strokeWidth="2" strokeLinejoin="round" />
  </g>
);

interface RobotStageProps {
  map: RobotMap;
  frame: RobotFrame;
  /** Thời gian chạy hiệu ứng giữa hai bước, 0 là nhảy thẳng tới */
  stepMs: number;
}

export const RobotStage: React.FC<RobotStageProps> = ({ map, frame, stepMs }) => {
  const width = map.cols * CELL;
  const height = map.rows * CELL;
  const cells = Array.from({ length: map.rows * map.cols }, (_, i) => cellKey(Math.floor(i / map.cols), i % map.cols));
  const x = frame.col * CELL + CELL / 2;
  const y = frame.row * CELL + CELL / 2;
  return (
    <svg
      viewBox={`-4 -4 ${width + 8} ${height + 8}`}
      style={{ maxWidth: Math.min(640, map.cols * 76) }}
      className="mx-auto block w-full"
      role="img"
      aria-label={`Sân ${map.rows} hàng ${map.cols} cột, Bibi ở hàng ${frame.row + 1}, cột ${frame.col + 1}`}
    >
      <rect x="-4" y="-4" width={width + 8} height={height + 8} rx="12" className="fill-slate-300 dark:fill-slate-700" />
      {cells.map((key) => {
        const [cx, cy] = xy(key);
        const color = map.colors.get(key);
        if (map.walls.has(key)) {
          return (
            <g key={key}>
              <rect x={cx + 1.5} y={cy + 1.5} width={CELL - 3} height={CELL - 3} rx="8" className="fill-slate-600 dark:fill-slate-900" />
              <rect x={cx + 1.5} y={cy + 1.5} width={CELL - 3} height={CELL - 10} rx="8" className="fill-slate-500 dark:fill-slate-800" />
              <path
                d={`M${cx + 9} ${cy + 13}h12M${cx + 27} ${cy + 13}h11M${cx + 9} ${cy + 25}h7M${cx + 22} ${cy + 25}h16`}
                strokeWidth="2.5"
                strokeLinecap="round"
                className="stroke-slate-400 dark:stroke-slate-700"
              />
            </g>
          );
        }
        return (
          <g key={key}>
            <rect
              x={cx + 1.5}
              y={cy + 1.5}
              width={CELL - 3}
              height={CELL - 3}
              rx="8"
              fill={color ? COLOR_FILL[color] : undefined}
              stroke={color ? COLOR_EDGE[color] : undefined}
              strokeWidth={color ? 2.5 : 0}
              className={color ? undefined : 'fill-white dark:fill-[#1B2A3D]'}
            />
            {map.numbers.has(key) && (
              <text
                x={cx + CELL / 2}
                y={cy + CELL / 2 + 8}
                textAnchor="middle"
                fontSize="23"
                fontWeight="900"
                className="fill-sky-700 dark:fill-sky-300"
              >
                {map.numbers.get(key)}
              </text>
            )}
            {map.flag === key && <Flag x={cx} y={cy} />}
            {frame.stars.has(key) && <Star x={cx} y={cy} />}
          </g>
        );
      })}
      <g
        style={{
          transform: `translate(${x}px, ${y}px) rotate(${frame.angle}deg)`,
          transition: stepMs > 0 ? `transform ${stepMs}ms ease-in-out` : 'none',
        }}
      >
        <g className={frame.kind === 'bump' ? 'animate-shake' : ''}>
          <RobotBody />
        </g>
      </g>
    </svg>
  );
};
