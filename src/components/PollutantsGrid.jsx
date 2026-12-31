import { ArrowUpRight } from 'lucide-react';
import { POLLUTANTS } from '../data/pollutants.js';
import { getCategory } from '../utils/aqi.js';
import { formatPollutantValue } from '../utils/weather.js';

function MiniSparkline({ values, color, label }) {
  const valid = values.filter((v) => v !== null && v !== undefined && !Number.isNaN(Number(v)));
  if (valid.length < 2) return null;
  const min = Math.min(...valid);
  const max = Math.max(...valid);
  const span = max - min || 1;
  const first = Number(valid[0]);
  const last = Number(valid[valid.length - 1]);
  const delta = last - first;
  const trendWord = Math.abs(delta) <= span * 0.12 ? 'steady' : delta > 0 ? 'rising' : 'falling';
  const w = 80;
  const h = 24;

  const pts = valid
    .map((v, i) => {
      const x = (i / (valid.length - 1)) * w;
      const y = h - 3 - ((v - min) / span) * (h - 6);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="h-6 w-[80px] shrink-0 overflow-visible"
      role="img"
      aria-label={`${label} 24-hour trend ${trendWord}, from ${first.toFixed(1)} to ${last.toFixed(1)}`}
    >
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={pts}
        opacity="0.9"
      />
    </svg>
  );
}

export default function PollutantsGrid({
  current,
  hourly24,
  aqiResult,
  standard,
  onSelectPollutant,
}) {
  return (
    <section>
      {/* Video-inspired centered uppercase section header */}
      <div className="mb-4 text-center">
        <h2 className="text-base font-extrabold uppercase tracking-[0.14em] text-slate-900 dark:text-white sm:text-lg">
          Today&apos;s Pollution Measurements
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-cyan-100/65">
          Click any card for sources, health effects, WHO guideline bars, and 24-hour trend • Sub-index:{' '}
          <strong className="text-slate-700 dark:text-cyan-300">
            {standard === 'in' ? 'IN NAQI' : 'US EPA'}
          </strong>
        </p>
      </div>

      {/* 2-column sleek video-inspired grid fused with sparklines & limit bars */}
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
        {POLLUTANTS.map((p) => {
          const val = current?.[p.key] ?? null;
          const subIdx = aqiResult?.subIndices?.[p.key] ?? null;
          const subCat = subIdx !== null ? getCategory(subIdx, standard) : null;
          const isDominant = aqiResult?.dominantKey === p.key;
          const limit = standard === 'in' ? p.inLimit : p.usLimit;
          const rawPct = val !== null ? Math.round((val / limit) * 100) : 0;
          const barPct = Math.min(100, rawPct);
          const whoRatio = val !== null && p.who24h ? (val / p.who24h).toFixed(1) : null;
          const sparkValues = (hourly24 || []).map((row) => row[p.key]);

          return (
            <button
              key={p.key}
              type="button"
              onClick={() => onSelectPollutant(p)}
              className={`group flex flex-col gap-3 rounded-2xl border bg-white/95 p-4 text-left shadow-soft backdrop-blur-md transition hover:-translate-y-0.5 hover:border-cyan-500/50 hover:shadow-[0_10px_28px_-12px_rgba(34,211,238,0.22)] dark:bg-[#051a2a]/85 dark:shadow-soft-dark sm:px-5 sm:py-4 ${
                isDominant
                  ? 'border-cyan-500/50 ring-1 ring-cyan-500/20 dark:border-cyan-400/50'
                  : 'border-slate-200/80 dark:border-cyan-500/20'
              }`}
            >
              {/* Main video-style split row: Symbol/Name left | Value/Unit right */}
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xl font-extrabold text-slate-900 dark:text-white">
                      {p.symbol}
                    </span>
                    {isDominant && (
                      <span className="rounded-full bg-cyan-500/15 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
                        Dominant
                      </span>
                    )}
                    {subIdx !== null && subCat && (
                      <span
                        className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums ${subCat.accentBg} ${subCat.accentText} ${subCat.accentBorder}`}
                      >
                        AQI {subIdx}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 truncate text-xs font-medium text-slate-500 dark:text-cyan-100/65">
                    {p.name}
                  </div>
                </div>

                <div className="flex shrink-0 items-baseline gap-1.5 text-right">
                  <span className="font-mono text-2xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white sm:text-3xl">
                    {formatPollutantValue(p.key, val)}
                  </span>
                  <span className="text-xs font-semibold text-slate-400 dark:text-cyan-200/55">
                    {p.unit}
                  </span>
                </div>
              </div>

              {/* Compact progress bar + sparkline + inspect cue */}
              <div className="flex items-center gap-4">
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
                    <span className="truncate font-medium text-slate-500 dark:text-cyan-100/60">
                      {rawPct}% of {standard === 'in' ? 'CPCB' : 'EPA'} limit ({limit} µg/m³)
                      {whoRatio ? ` • ${whoRatio}× WHO` : ''}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-slate-400 transition group-hover:text-cyan-500 dark:text-cyan-300/60 dark:group-hover:text-cyan-300">
                      Details
                      <ArrowUpRight className="h-3 w-3" />
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={`${p.name} compared to ${standard === 'in' ? 'CPCB' : 'EPA'} limit`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={barPct}
                    className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-cyan-950/80"
                  >
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(4, barPct)}%`,
                        backgroundColor: subCat?.color || p.color,
                      }}
                    />
                  </div>
                </div>

                <MiniSparkline values={sparkValues} color={subCat?.color || p.color} label={p.name} />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
