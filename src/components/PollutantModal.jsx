import { useEffect, useRef } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertCircle, Factory, ShieldCheck, X } from 'lucide-react';
import { getCategory } from '../utils/aqi.js';
import { formatHourLabel, formatPollutantValue } from '../utils/weather.js';

export default function PollutantModal({
  pollutant,
  value,
  subIndex,
  hourly24,
  standard,
  darkMode,
  onClose,
}) {
  const modalRef = useRef(null);

  useEffect(() => {
    if (!pollutant) return undefined;
    const prevFocus = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab') {
        const focusable = modalRef.current?.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable || focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    modalRef.current?.querySelector('button')?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
      if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
    };
  }, [pollutant, onClose]);

  if (!pollutant) return null;

  const subCat = subIndex !== null ? getCategory(subIndex, standard) : null;
  const chartData = (hourly24 || []).map((row) => ({
    label: formatHourLabel(row.time),
    value: row[pollutant.key] !== null ? Number(row[pollutant.key]) : null,
  }));

  const activeLimit = standard === 'in' ? pollutant.inLimit : pollutant.usLimit;
  const bars = [
    { label: 'WHO 24h Guideline', limit: pollutant.who24h, color: '#10b981' },
    { label: 'US EPA Standard', limit: pollutant.usLimit, color: '#0ea5e9' },
    { label: 'India CPCB Limit', limit: pollutant.inLimit, color: '#f59e0b' },
  ];
  const barMax = Math.max(value || 0, ...bars.map((b) => b.limit)) * 1.15;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pollutant-modal-title"
    >
      <div
        ref={modalRef}
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200/90 bg-white p-6 shadow-2xl dark:border-cyan-500/25 dark:bg-[#051a2a] sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close pollutant details"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-slate-900 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="pr-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              {pollutant.sizeLabel}
            </span>
            {subCat && (
              <span
                className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-bold ${subCat.accentBg} ${subCat.accentText} ${subCat.accentBorder}`}
              >
                {standard === 'in' ? 'NAQI' : 'EPA'} Sub-Index {subIndex} • {subCat.label}
              </span>
            )}
          </div>
          <h3
            id="pollutant-modal-title"
            className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white"
          >
            {pollutant.symbol}{' '}
            <span className="font-semibold text-slate-500 dark:text-slate-400">
              — {pollutant.name}
            </span>
          </h3>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-4xl font-bold tabular-nums text-slate-900 dark:text-white">
              {formatPollutantValue(pollutant.key, value)}
            </span>
            <span className="text-sm font-semibold text-slate-400">{pollutant.unit}</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {pollutant.description}
          </p>
        </div>

        {/* 24h Chart */}
        <div className="mt-5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="mb-2 flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
            <span>24-Hour Concentration Trend</span>
            <span className="font-mono text-[11px] font-medium text-slate-400">
              Dashed line: {activeLimit} µg/m³ limit
            </span>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 10, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="modalPollutantFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={subCat?.color || pollutant.color} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={subCat?.color || pollutant.color} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={darkMode ? '#1e293b' : '#e2e8f0'}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 10, fill: darkMode ? '#94a3b8' : '#64748b' }}
                  tickLine={false}
                  axisLine={false}
                  interval={3}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: darkMode ? '#94a3b8' : '#64748b' }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: darkMode ? '1px solid #334155' : '1px solid #e2e8f0',
                    backgroundColor: darkMode ? '#0f172a' : '#ffffff',
                    fontSize: '12px',
                  }}
                  formatter={(v) => [`${v} ${pollutant.unit}`, pollutant.symbol]}
                />
                <ReferenceLine y={activeLimit} stroke="#f59e0b" strokeDasharray="4 4" />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={subCat?.color || pollutant.color}
                  strokeWidth={2.5}
                  fill="url(#modalPollutantFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Standard comparison bars */}
        <div className="mt-5 space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Current Reading vs. Global Guidelines
          </div>
          {bars.map((b) => {
            const limitPos = Math.min(100, (b.limit / barMax) * 100);
            const valPos = Math.min(100, ((value || 0) / barMax) * 100);
            const exceeded = (value || 0) > b.limit;
            return (
              <div key={b.label}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">{b.label}</span>
                  <span className={`font-mono text-[11px] font-bold ${exceeded ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                    Limit {b.limit} µg/m³ ({exceeded ? 'Exceeded' : 'Within limit'})
                  </span>
                </div>
                <div className="relative h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.max(3, valPos)}%`,
                      backgroundColor: exceeded ? '#ef4444' : b.color,
                    }}
                  />
                  <div
                    title={`Limit: ${b.limit}`}
                    className="absolute -top-0.5 h-3 w-0.5 rounded bg-slate-900 dark:bg-white"
                    style={{ left: `${limitPos}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Sources, Health, Protection */}
        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
              <Factory className="h-4 w-4 text-amber-500" />
              Common Sources
            </div>
            <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-400">
              {pollutant.sources.map((src) => (
                <li key={src} className="flex items-start gap-1.5">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-400" />
                  <span>{src}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-3">
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
                <AlertCircle className="h-4 w-4 text-rose-500" />
                Health Impact
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {pollutant.healthEffects}
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-3.5 dark:border-emerald-400/20 dark:bg-emerald-400/10">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                <ShieldCheck className="h-4 w-4" />
                How to Reduce Exposure
              </div>
              <p className="mt-1 text-xs leading-relaxed text-emerald-900/80 dark:text-emerald-200/90">
                {pollutant.protection}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
