import { useId } from 'react';
import type { Drive } from '@/lib/dyno';

const polar = (fraction: number, radius: number) => {
  const a = ((fraction * 210 - 105) * Math.PI) / 180;
  return { x: 140 + radius * Math.sin(a), y: 111 - radius * Math.cos(a) };
};
const arc = (start: number, end: number, r: number) => {
  const a = polar(start, r),
    b = polar(end, r);
  return `M${a.x} ${a.y} A${r} ${r} 0 ${end - start > 180 / 210 ? 1 : 0} 1 ${b.x} ${b.y}`;
};
const marks = Array.from({ length: 41 }, (_, i) => {
  const a = polar(i / 40, 97),
    b = polar(i / 40, i % 5 === 0 ? 86 : 92),
    c = polar(i / 40, 74);
  const color = i >= 33 ? '#ff593f' : i % 5 === 0 ? '#eff1f2' : '#7d8991';
  return (
    <g key={i}>
      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={color} strokeWidth={i % 5 === 0 ? 2 : 1} />
      {i % 5 === 0 && (
        <text fill={color} x={c.x} y={c.y + 4}>
          {i / 5}
        </text>
      )}
    </g>
  );
});
export function Tachometer({ drive, playing }: { drive: Drive; playing: boolean }) {
  const id = useId();
  const rpm = Math.round(drive.rpm);
  const tip = polar(rpm / 8000, 93);
  return (
    <div
      className="tach"
      role="img"
      aria-label={`${rpm} RPM, ${drive.mode === 'off' ? 'off' : !playing ? 'paused' : drive.mode}`}
    >
      <svg viewBox="0 0 280 153" fill="none" textAnchor="middle" aria-hidden>
        <defs>
          <linearGradient id={id}>
            <stop stopColor="#ffbe78" />
            <stop offset="1" stopColor="#ff5c32" />
          </linearGradient>
        </defs>
        <path d={arc(0, 1, 103)} stroke="#36414a" strokeWidth="5" />
        <path d={arc(0.8125, 1, 103)} stroke="#912e25" strokeWidth="5" />
        <path d={arc(0, rpm / 8000, 103)} stroke={`url(#${id})`} strokeWidth="5" />
        {marks}
        <path d={arc(0, 1, 61)} stroke="#35404a" strokeWidth="1" />
        <line
          x1="140"
          y1="111"
          x2={tip.x}
          y2={tip.y}
          stroke="#ff723e"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="140" cy="111" r="7" fill="#1e252b" stroke="#8c9499" strokeWidth="2" />
        <circle cx="140" cy="111" r="2.8" fill="#ff7b4b" />
        <text x="140" y="143" fill="#9caab4" fontSize="9" letterSpacing="1.6">
          RPM × 1000
        </text>
      </svg>
      <span className="tach-value">
        {rpm.toLocaleString('en-US')} <small>RPM</small>
      </span>
    </div>
  );
}
