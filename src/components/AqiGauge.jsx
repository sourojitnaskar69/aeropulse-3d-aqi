import { useEffect, useState } from 'react';
import { STANDARDS } from '../utils/aqi.js';

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
}

export default function AqiGauge({ value, category, standard }) {
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    const start = displayValue;
    const end = value;
    if (start === end) return undefined;
    const duration = 550;
    const startTime = performance.now();
    let frame;

    const tick = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(start + (end - start) * eased));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  const cx = 130;
  const cy = 128;
  const r = 98;
  const startAngle = -125;
  const endAngle = 125;
  const totalSpan = endAngle - startAngle; // 250 deg

  const categories = (STANDARDS[standard] || STANDARDS.us).categories;
  const clamped = Math.min(500, Math.max(0, displayValue));
  const valueAngle = startAngle + (clamped / 500) * totalSpan;
  const marker = polarToCartesian(cx, cy, r, valueAngle);

  return (
    <div className="relative mx-auto flex w-full max-w-[260px] flex-col items-center">
      <svg viewBox="0 -10 260 230" className="h-auto w-full overflow-visible" role="img" aria-label={`AQI gauge showing ${value}, ${category.label}`}>
        <defs>
          <filter id="aqiDotGlow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Background full track */}
        <path
          d={describeArc(cx, cy, r, startAngle, endAngle)}
          fill="none"
          stroke="currentColor"
          strokeWidth="18"
          strokeLinecap="round"
          className="text-slate-200/70 dark:text-slate-800/90"
        />

        {/* Thin outer segmented standard band */}
        {categories.map((cat) => {
          const segStart = startAngle + (cat.min / 500) * totalSpan + 1.2;
          const segEnd = startAngle + (cat.max / 500) * totalSpan - 1.2;
          return (
            <path
              key={cat.label}
              d={describeArc(cx, cy, r + 15, segStart, Math.max(segStart + 1, segEnd))}
              fill="none"
              stroke={cat.color}
              strokeWidth="4"
              strokeLinecap="round"
              opacity={cat.label === category.label ? 0.95 : 0.35}
            />
          );
        })}

        {/* Active progress arc */}
        <path
          d={describeArc(cx, cy, r, startAngle, Math.max(startAngle + 2, valueAngle))}
          fill="none"
          stroke={category.color}
          strokeWidth="18"
          strokeLinecap="round"
          style={{ transition: 'stroke 0.35s ease' }}
        />

        {/* Marker knob */}
        <circle
          cx={marker.x}
          cy={marker.y}
          r="9"
          fill="#ffffff"
          stroke={category.color}
          strokeWidth="4.5"
          filter="url(#aqiDotGlow)"
        />

        {/* Scale labels */}
        <text
          x="36"
          y="206"
          className="fill-slate-400 font-mono text-[10px] font-medium dark:fill-slate-500"
        >
          0
        </text>
        <text
          x="130"
          y="4"
          textAnchor="middle"
          className="fill-slate-400 font-mono text-[10px] font-medium dark:fill-slate-500"
        >
          250
        </text>
        <text
          x="224"
          y="206"
          textAnchor="end"
          className="fill-slate-400 font-mono text-[10px] font-medium dark:fill-slate-500"
        >
          500
        </text>
      </svg>

      {/* Center Readout */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pt-5">
        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
          {standard === 'in' ? 'IN NAQI' : 'US AQI'}
        </span>
        <div
          className="mt-0.5 font-mono text-[56px] font-bold leading-none tracking-tight tabular-nums text-slate-900 dark:text-white"
        >
          {displayValue}
        </div>
        <span
          className={`mt-2.5 inline-flex items-center rounded-full border px-3 py-0.5 text-[11px] font-bold ${category.accentBg} ${category.accentText} ${category.accentBorder}`}
        >
          {category.fullLabel || category.label}
        </span>
      </div>
    </div>
  );
}
