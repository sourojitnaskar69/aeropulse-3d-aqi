import { Info } from 'lucide-react';
import { getCategory, STANDARDS } from '../utils/aqi.js';

const PM25_RANGES = {
  us: ['0–9.0', '9.0–35.4', '35.4–55.4', '55.4–125.4', '125.4–225.4', '225.4–325.4+'],
  in: ['0–30', '30–60', '60–90', '90–120', '120–250', '250–380+'],
};

export default function ScaleReference({ aqiValue, standard }) {
  const std = STANDARDS[standard] || STANDARDS.us;
  const pmRanges = PM25_RANGES[standard] || PM25_RANGES.us;
  const activeCat = getCategory(aqiValue, standard);
  const pointerPct = Math.min(99, Math.max(1, (aqiValue / 500) * 100));

  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white/95 p-5 shadow-soft backdrop-blur-md dark:border-cyan-500/20 dark:bg-[#051a2a]/80 dark:shadow-soft-dark sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
            {std.fullLabel} Scale Reference
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">{std.description}</p>
        </div>
        <span className="font-mono text-xs font-bold text-slate-600 dark:text-slate-300">
          Current marker: {aqiValue} ({activeCat.short})
        </span>
      </div>

      {/* Continuous Scale Bar */}
      <div className="relative mt-6 pt-3">
        <div
          className="absolute -top-1 z-10 -translate-x-1/2 transition-all duration-500"
          style={{ left: `${pointerPct}%` }}
        >
          <div className="h-3 w-3 rotate-45 rounded-[2px] border-2 border-white bg-slate-900 shadow dark:border-slate-900 dark:bg-white" />
        </div>
        <div className="flex h-3 w-full overflow-hidden rounded-full">
          {std.categories.map((cat) => {
            const width = ((cat.max - cat.min + (cat.min === 0 ? 0 : 1)) / 500) * 100;
            return (
              <div
                key={cat.label}
                style={{ width: `${width}%`, backgroundColor: cat.color }}
                title={`${cat.label}: ${cat.min}–${cat.max}`}
              />
            );
          })}
        </div>
      </div>

      {/* Category cards */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {std.categories.map((cat, idx) => {
          const isCurrent = cat.label === activeCat.label;
          return (
            <div
              key={cat.label}
              className={`rounded-2xl border p-3 transition ${
                isCurrent
                  ? `${cat.accentBg} ${cat.accentBorder} ring-1 ring-current/15`
                  : 'border-slate-200/70 bg-slate-50/70 dark:border-slate-800/80 dark:bg-slate-900/50'
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: cat.color }}
                />
                <span className="font-mono text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  {cat.min}–{cat.max}
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-1 text-xs font-bold text-slate-900 dark:text-white">
                <span>{cat.label}</span>
                {isCurrent && (
                  <span className="rounded-full bg-slate-900 px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-white dark:bg-white dark:text-slate-950">
                    Now
                  </span>
                )}
              </div>
              {pmRanges[idx] && (
                <div className="mt-1 font-mono text-[10px] text-slate-500 dark:text-slate-400">
                  PM2.5 {pmRanges[idx]} µg/m³
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Methodology footer note */}
      <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-slate-200/70 bg-slate-50/70 px-4 py-3 text-[11px] leading-relaxed text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-500" />
        <p>
          <strong>Data & Methodology:</strong> Live pollutant concentrations and forecasts are sourced from the{' '}
          <a
            href="https://open-meteo.com/en/docs/air-quality-api"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-sky-600 underline decoration-sky-500/40 underline-offset-2 hover:text-sky-500 dark:text-sky-400"
          >
            Open-Meteo Air Quality API
          </a>{' '}
          (Copernicus CAMS atmospheric modeling). Displayed US EPA (2024 PM2.5 revision) and India CPCB NAQI scores use piecewise-linear interpolation between category breakpoints (overall AQI = max pollutant sub-index, gases converted at 25 °C / 1 atm reference). Hourly and 5-day cards compare instantaneous readings so both standards align across every chart.
        </p>
      </div>
    </section>
  );
}
