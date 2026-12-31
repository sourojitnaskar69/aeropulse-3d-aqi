import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CalendarClock, Sparkles } from 'lucide-react';
import { POLLUTANTS } from '../data/pollutants.js';
import { calculateAQI, getCategory } from '../utils/aqi.js';
import { formatDayLabel, formatHourLabel } from '../utils/weather.js';

const COMPARE_OPTIONS = POLLUTANTS.filter((p) => p.key !== 'carbon_monoxide');

export default function ForecastSection({
  hourly,
  observationTime,
  standard,
  darkMode,
}) {
  const [tab, setTab] = useState('hourly');
  const [selectedCompare, setSelectedCompare] = useState(['pm2_5', 'pm10', 'ozone', 'nitrogen_dioxide']);

  const { next24, daily, cleanestWindow } = useMemo(() => {
    if (!hourly?.length) return { next24: [], daily: [], cleanestWindow: null };

    // Locate index closest to observationTime (fallback to index 24 if past_days=1)
    const obsPrefix = (observationTime || '').slice(0, 13);
    let startIdx = hourly.findIndex((row) => row.time.startsWith(obsPrefix));
    if (startIdx < 0) {
      startIdx = Math.min(24, Math.max(0, hourly.length - 25));
    }

    const slice24 = hourly.slice(startIdx, startIdx + 24).map((row, idx) => {
      const aqiObj = calculateAQI(row, standard);
      const hourNum = parseInt((row.time.split('T')[1] || '0').split(':')[0], 10);
      return {
        ...row,
        idx,
        hourNum,
        label: idx === 0 ? 'Now' : formatHourLabel(row.time),
        aqi: aqiObj.value,
        category: aqiObj.category,
      };
    });

    // Find cleanest 3-hour window between 6 AM and 9 PM in next 24h
    let best = null;
    for (let i = 0; i <= slice24.length - 3; i += 1) {
      const w = [slice24[i], slice24[i + 1], slice24[i + 2]];
      const midHour = w[1].hourNum;
      if (midHour < 6 || midHour > 21) continue;
      const avg = Math.round((w[0].aqi + w[1].aqi + w[2].aqi) / 3);
      if (!best || avg < best.avg) {
        best = {
          avg,
          startLabel: formatHourLabel(w[0].time),
          endLabel: formatHourLabel(w[2].time),
          category: getCategory(avg, standard),
        };
      }
    }

    // Group remaining hours from today onward into daily buckets (up to 5 days)
    const dayMap = new Map();
    hourly.slice(startIdx).forEach((row) => {
      const dayKey = row.time.split('T')[0];
      if (!dayMap.has(dayKey)) dayMap.set(dayKey, []);
      dayMap.get(dayKey).push(row);
    });

    const dailyList = Array.from(dayMap.entries())
      .slice(0, 5)
      .map(([dayKey, rows], index) => {
        const scores = rows.map((r) => calculateAQI(r, standard).value);
        const avg = Math.round(scores.reduce((s, n) => s + n, 0) / scores.length);
        const min = Math.min(...scores);
        const max = Math.max(...scores);
        const pm25Avg = Math.round(
          rows.reduce((s, r) => s + (r.pm2_5 ?? 0), 0) / Math.max(1, rows.length)
        );
        return {
          dayKey,
          label: formatDayLabel(dayKey, index),
          avg,
          min,
          max,
          pm25Avg,
          category: getCategory(avg, standard),
        };
      });

    return { next24: slice24, daily: dailyList, cleanestWindow: best };
  }, [hourly, observationTime, standard]);

  const toggleCompare = (key) => {
    setSelectedCompare((prev) => {
      if (prev.includes(key)) {
        return prev.length === 1 ? prev : prev.filter((k) => k !== key);
      }
      return [...prev, key];
    });
  };

  const currentColor = next24[0]?.category?.color || '#0ea5e9';
  const gridColor = darkMode ? '#1e293b' : '#e2e8f0';
  const tickColor = darkMode ? '#94a3b8' : '#64748b';
  const tooltipStyle = {
    borderRadius: '14px',
    border: darkMode ? '1px solid #334155' : '1px solid #e2e8f0',
    backgroundColor: darkMode ? '#0f172a' : '#ffffff',
    boxShadow: '0 10px 30px -10px rgba(0,0,0,0.2)',
    fontSize: '12px',
  };

  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white/95 p-5 shadow-soft backdrop-blur-md dark:border-cyan-500/20 dark:bg-[#051a2a]/80 dark:shadow-soft-dark sm:p-6">
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
            Air Quality Forecast & Trends
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Hourly atmospheric model projection under the {standard === 'in' ? 'India CPCB NAQI' : 'US EPA'} scale.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {cleanestWindow && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-800 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>
                Best window: <strong>{cleanestWindow.startLabel}–{cleanestWindow.endLabel}</strong> (AQI ~{cleanestWindow.avg})
              </span>
            </div>
          )}

          <div
            role="tablist"
            aria-label="Forecast view"
            className="inline-flex rounded-xl border border-slate-200/90 bg-slate-100/90 p-1 dark:border-slate-700/80 dark:bg-slate-900"
          >
            {[
              { id: 'hourly', label: '24-Hour' },
              { id: 'daily', label: '5-Day' },
              { id: 'compare', label: 'Pollutants' },
            ].map((item) => (
              <button
                key={item.id}
                role="tab"
                aria-selected={tab === item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`rounded-lg px-3 py-1 text-[11px] font-bold transition ${
                  tab === item.id
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Pollutant filter pills for compare mode */}
      {tab === 'compare' && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {COMPARE_OPTIONS.map((p) => {
            const active = selectedCompare.includes(p.key);
            return (
              <button
                key={p.key}
                type="button"
                onClick={() => toggleCompare(p.key)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold transition ${
                  active
                    ? 'border-slate-300 bg-slate-900 text-white dark:border-slate-600 dark:bg-white dark:text-slate-900'
                    : 'border-slate-200 bg-white text-slate-500 hover:text-slate-800 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400'
                }`}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.color }} />
                {p.symbol}
              </button>
            );
          })}
          <span className="ml-auto text-[11px] text-slate-400">Concentrations in µg/m³</span>
        </div>
      )}

      {/* Chart Container */}
      <div className="mt-5 h-72 w-full">
        {tab === 'hourly' && (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={next24} margin={{ top: 12, right: 14, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="hourlyAqiFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={currentColor} stopOpacity={0.35} />
                  <stop offset="95%" stopColor={currentColor} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: tickColor }}
                tickLine={false}
                axisLine={false}
                interval={2}
              />
              <YAxis
                tick={{ fontSize: 11, fill: tickColor }}
                tickLine={false}
                axisLine={false}
                domain={[0, (dataMax) => Math.max(120, Math.ceil((dataMax + 25) / 25) * 25)]}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(val, _name, item) => [
                  `${val} (${item.payload.category.label})`,
                  standard === 'in' ? 'IN NAQI' : 'US AQI',
                ]}
              />
              <ReferenceLine
                y={standard === 'in' ? 100 : 100}
                stroke="#eab308"
                strokeDasharray="4 4"
                label={{
                  value: standard === 'in' ? 'Satisfactory cap (100)' : 'Moderate cap (100)',
                  position: 'insideTopRight',
                  fontSize: 10,
                  fill: tickColor,
                }}
              />
              <Area
                type="monotone"
                dataKey="aqi"
                stroke={currentColor}
                strokeWidth={3}
                fill="url(#hourlyAqiFill)"
                animationDuration={300}
                activeDot={{ r: 5, strokeWidth: 2, stroke: '#ffffff' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}

        {tab === 'daily' && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={daily} margin={{ top: 14, right: 14, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: tickColor }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: tickColor }}
                tickLine={false}
                axisLine={false}
                domain={[0, (dataMax) => Math.max(120, Math.ceil((dataMax + 30) / 25) * 25)]}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                cursor={{ fill: darkMode ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.04)' }}
                formatter={(val, _name, item) => [
                  `${val} avg (${item.payload.min}–${item.payload.max}) • ${item.payload.category.label}`,
                  standard === 'in' ? 'IN NAQI' : 'US AQI',
                ]}
              />
              <Bar dataKey="avg" radius={[12, 12, 4, 4]} maxBarSize={64} animationDuration={300}>
                {daily.map((d) => (
                  <Cell key={d.dayKey} fill={d.category.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}

        {tab === 'compare' && (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={next24} margin={{ top: 12, right: 14, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: tickColor }}
                tickLine={false}
                axisLine={false}
                interval={2}
              />
              <YAxis
                tick={{ fontSize: 11, fill: tickColor }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(val, name) => {
                  const meta = COMPARE_OPTIONS.find((p) => p.key === name);
                  return [`${val} µg/m³`, meta ? meta.symbol : name];
                }}
              />
              {COMPARE_OPTIONS.filter((p) => selectedCompare.includes(p.key)).map((p) => (
                <Line
                  key={p.key}
                  type="monotone"
                  dataKey={p.key}
                  stroke={p.color}
                  strokeWidth={2.3}
                  dot={false}
                  animationDuration={300}
                  activeDot={{ r: 4 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Daily quick cards */}
      {daily.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {daily.map((d) => (
            <div
              key={d.dayKey}
              className="rounded-2xl border border-slate-200/70 bg-slate-50/75 p-3 dark:border-slate-800/80 dark:bg-slate-900/55"
            >
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <span className="truncate">{d.label}</span>
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: d.category.color }}
                />
              </div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                  {d.avg}
                </span>
                <span className="font-mono text-[10px] text-slate-400">
                  {d.min}–{d.max}
                </span>
              </div>
              <div className="mt-0.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                {d.category.short}
              </div>
              <div className="font-mono text-[10px] text-slate-400 dark:text-slate-500">
                PM2.5 ~{d.pm25Avg} µg/m³
              </div>
            </div>
          ))}
        </div>
      )}

      {!hourly?.length && (
        <div className="flex items-center gap-2 py-8 text-sm text-slate-500">
          <CalendarClock className="h-4 w-4" />
          Forecast data is currently unavailable.
        </div>
      )}
    </section>
  );
}
