import { useMemo, useState } from 'react';
import { calculateAQI, getCategory, getLevelColor, getSeverityLevel } from '../utils/aqi.js';
import { formatHourLabel, formatShortWeekday } from '../utils/weather.js';

/**
 * Video-inspired horizontal Hourly + clickable 5-Day dot-and-number timeline strips.
 * Selecting any day filters the hourly timeline strip above to show that day's forecast.
 */
export default function ForecastDotStrip({
  hourly,
  observationTime,
  standard,
  displayMode,
}) {
  const days = useMemo(() => {
    if (!hourly?.length) return [];
    const obsPrefix = (observationTime || '').slice(0, 13);
    let startIdx = hourly.findIndex((r) => r.time.startsWith(obsPrefix));
    if (startIdx < 0) startIdx = Math.min(24, Math.max(0, hourly.length - 25));

    const map = new Map();
    hourly.slice(startIdx).forEach((row) => {
      const key = row.time.split('T')[0];
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(row);
    });

    return Array.from(map.entries())
      .slice(0, 5)
      .map(([dayKey, rows], index) => {
        const hourlyItems = rows.map((r) => {
          const res = calculateAQI(r, standard);
          const lvl = getSeverityLevel(res.value, standard);
          return {
            time: r.time,
            label: formatHourLabel(r.time),
            aqi: res.value,
            level: lvl,
            color: getLevelColor(lvl),
            category: res.category,
          };
        });
        const avg = Math.round(
          hourlyItems.reduce((sum, item) => sum + item.aqi, 0) / Math.max(1, hourlyItems.length)
        );
        const avgLevel = getSeverityLevel(avg, standard);
        return {
          dayKey,
          label: formatShortWeekday(dayKey, index),
          avg,
          level: avgLevel,
          color: getLevelColor(avgLevel),
          category: getCategory(avg, standard),
          hours: hourlyItems,
        };
      });
  }, [hourly, observationTime, standard]);

  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const activeDay = days[selectedDayIdx] || days[0];

  if (!days.length || !activeDay) return null;

  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white/90 p-5 shadow-soft backdrop-blur-md dark:border-cyan-500/20 dark:bg-[#051a2a]/80 dark:shadow-soft-dark sm:p-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-cyan-300/80">
          Hourly Timeline — {activeDay.label}
        </div>
        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Showing {displayMode === 'level' ? '1–5 level scale' : `${standard === 'in' ? 'IN NAQI' : 'US EPA'} score`} • Tap any day below
        </span>
      </div>

      {/* Hourly dots & values strip */}
      <div className="relative">
        <div className="flex gap-2 overflow-x-auto pb-2 pr-6 scrollbar-none">
          {activeDay.hours.map((h) => (
            <div
              key={h.time}
              title={`${h.label}: AQI ${h.aqi} (${h.category.label})`}
              className="flex min-w-[66px] shrink-0 flex-col items-center rounded-2xl border border-slate-200/70 bg-slate-50/75 px-2.5 py-2.5 dark:border-cyan-500/15 dark:bg-[#082438]/55"
            >
              <span className="font-mono text-[10px] font-medium text-slate-500 dark:text-cyan-100/65">
                {h.label}
              </span>
              <span
                className="my-2 h-2.5 w-2.5 rounded-full"
                style={{
                  backgroundColor: h.color,
                  boxShadow: `0 0 10px ${h.color}`,
                }}
              />
              <span className="font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                {displayMode === 'level' ? h.level : h.aqi}
              </span>
            </div>
          ))}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white/95 to-transparent dark:from-[#051a2a]"
        />
      </div>

      {/* Divider */}
      <div className="my-4 h-px bg-slate-200/80 dark:bg-cyan-500/15" />

      {/* 5-day selector strip (scrolls cleanly on narrow cover screens — no orphan 5th card) */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none sm:grid sm:grid-cols-5 sm:overflow-visible">
        {days.map((d, idx) => {
          const active = idx === selectedDayIdx;
          return (
            <button
              key={d.dayKey}
              type="button"
              onClick={() => setSelectedDayIdx(idx)}
              className={`relative flex min-w-[116px] shrink-0 flex-col items-center rounded-2xl border px-3 py-3 text-center transition sm:min-w-0 sm:shrink ${
                active
                  ? 'border-cyan-500/60 bg-cyan-500/10 dark:border-cyan-400/60 dark:bg-cyan-400/10'
                  : 'border-slate-200/70 bg-slate-50/50 hover:border-slate-300 dark:border-cyan-500/15 dark:bg-[#082438]/35 dark:hover:border-cyan-400/30'
              }`}
            >
              <span className={`text-xs font-bold ${active ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-cyan-100/65'}`}>
                {d.label}
              </span>
              <div className="mt-2 flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{
                    backgroundColor: d.color,
                    boxShadow: active ? `0 0 12px ${d.color}` : 'none',
                  }}
                />
                <span className="font-mono text-base font-extrabold tabular-nums text-slate-900 dark:text-white">
                  {displayMode === 'level' ? d.level : d.avg}
                </span>
              </div>
              <span className="mt-0.5 text-[10px] font-semibold text-slate-500 dark:text-cyan-200/55">
                {d.category.short}
              </span>
              {active && (
                <span
                  className="absolute bottom-0 left-4 right-4 h-0.5 rounded-full"
                  style={{ backgroundColor: d.color }}
                />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
