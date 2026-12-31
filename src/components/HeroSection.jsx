import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Cigarette,
  Clock,
  Compass,
  Droplets,
  Gauge,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Sun,
  Thermometer,
  Wind,
} from 'lucide-react';
import AqiGauge from './AqiGauge.jsx';
import { AirStatusFace, ThermometerScale } from './StatusVisuals.jsx';
import { POLLUTANT_MAP } from '../data/pollutants.js';
import {
  getLevelColor,
  getSeverityLevel,
  pm25ToCigarettes,
  STANDARDS,
  whoPm25Ratio,
} from '../utils/aqi.js';
import {
  describeWeatherCode,
  formatCoordinates,
  formatFullTimestamp,
  formatTemperature,
  windDirectionLabel,
} from '../utils/weather.js';

export default function HeroSection({
  city,
  data,
  aqiResult,
  standard,
  tempUnit = 'c',
  isPinned,
  onTogglePin,
  onRefresh,
  refreshing,
}) {
  const { value, category, dominantKey } = aqiResult;
  const level = getSeverityLevel(value, standard);
  const accentColor = level === 5 ? getLevelColor(5) : category.color;
  const dominant = POLLUTANT_MAP[dominantKey] || POLLUTANT_MAP.pm2_5;
  const pm25 = data?.current?.pm2_5 ?? 0;
  const whoRatio = whoPm25Ratio(pm25);
  const cigs = pm25ToCigarettes(pm25);
  const wx = data?.weather;
  const stdConfig = STANDARDS[standard] || STANDARDS.us;
  const severityGlow = `${accentColor}38`;

  const formattedTime = formatFullTimestamp(data?.observationTime);

  return (
    <section className="flex flex-col gap-5">
      {/* Main Fusion Hero Card — Video status header flanked by Thermometer & Face/Mask + Radial Gauge */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white/95 p-6 shadow-soft backdrop-blur-xl dark:border-cyan-500/20 dark:bg-[#051a2a]/85 dark:shadow-soft-dark sm:p-8">
        {/* Dynamic atmospheric glow tinted to severity (magenta-purple for level 5!) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 -top-28 h-80 w-[520px] -translate-x-1/2 rounded-full blur-3xl transition-all duration-700"
          style={{ backgroundColor: severityGlow }}
        />

        {/* Top bar inside hero: feed badge + Pin/Refresh */}
        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {data?.isFallback ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300">
                <AlertTriangle className="h-3 w-3" />
                Offline Demo Data
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-bold text-cyan-700 dark:text-cyan-300">
                <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-cyan-400" />
                Live Atmospheric Feed
              </span>
            )}
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500 dark:text-cyan-100/65">
              <Clock className="h-3 w-3" />
              {formattedTime}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onTogglePin}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                isPinned
                  ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-700 dark:border-cyan-400/40 dark:text-cyan-300'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-cyan-500/20 dark:bg-[#082438]/70 dark:text-cyan-100 dark:hover:bg-[#0b2f49]'
              }`}
            >
              {isPinned ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
              {isPinned ? 'Pinned' : 'Pin city'}
            </button>
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              title="Refresh live readings"
              aria-label="Refresh live readings"
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:opacity-60 dark:border-cyan-500/20 dark:bg-[#082438]/70 dark:text-cyan-100 dark:hover:bg-[#0b2f49]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Centered Video-Style Severity Banner + City */}
        <div className="relative mt-5 text-center">
          <div className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-slate-500 dark:text-cyan-300/75">
            {stdConfig.fullLabel} • Level {level} of 5
          </div>
          <h1
            className="mt-1 text-4xl font-extrabold uppercase tracking-[0.06em] sm:text-5xl"
            style={{ color: accentColor }}
          >
            {category.label}
          </h1>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-sm font-bold uppercase tracking-[0.08em] text-slate-900 dark:text-white">
            <span>{city.name}</span>
            {(city.region || city.country) && (
              <span className="font-medium normal-case tracking-normal text-slate-500 dark:text-cyan-100/70">
                {[city.region, city.country].filter(Boolean).join(', ')}
              </span>
            )}
          </div>
          <div className="mt-0.5 font-mono text-[11px] text-slate-400 dark:text-cyan-300/50">
            {formatCoordinates(city.latitude, city.longitude)}
          </div>
        </div>

        {/* 3-Part Visual Showcase: Thermometer (L) | Precision Radial Gauge (C) | Face/Mask (R) */}
        <div className="relative mt-6 grid grid-cols-2 items-center gap-4 sm:grid-cols-12">
          <div className="order-2 flex justify-center sm:order-1 sm:col-span-3">
            <ThermometerScale level={level} color={accentColor} />
          </div>

          <div className="order-1 col-span-2 flex justify-center sm:order-2 sm:col-span-6">
            <AqiGauge
              value={value}
              category={{ ...category, color: accentColor }}
              standard={standard}
            />
          </div>

          <div className="order-3 flex justify-center sm:col-span-3">
            <AirStatusFace level={level} color={accentColor} />
          </div>
        </div>

        {/* Assessment summary + metadata pills */}
        <div className="relative mx-auto mt-6 max-w-2xl text-center">
          <p className="text-sm font-semibold text-slate-800 dark:text-white sm:text-[15px]">
            {category.summary}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-cyan-100/70">
            {category.action}
          </p>
        </div>

        <div className="relative mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <MiniStat
            label="Primary Pollutant"
            value={dominant.symbol}
            sub={
              data?.current?.[dominantKey] != null
                ? `${Number(data.current[dominantKey]).toFixed(dominantKey === 'carbon_monoxide' ? 0 : 1)} µg/m³`
                : '—'
            }
          />
          <MiniStat
            label={standard === 'us' ? 'India NAQI Equiv.' : 'US EPA Equiv.'}
            value={aqiResult.altValue}
            sub={aqiResult.altCategory.short}
          />
          <MiniStat
            label="Open-Meteo US AQI"
            value={data?.current?.api_us_aqi ?? '—'}
            sub="Rolling model index"
          />
          <MiniStat
            label="EU EAQI"
            value={data?.current?.european_aqi ?? '—'}
            sub="European index"
          />
        </div>
      </div>

      {/* Weather Dispersion & Exposure Card */}
      <div className="grid grid-cols-1 gap-4 rounded-3xl border border-slate-200/80 bg-white/95 p-5 shadow-soft backdrop-blur-md dark:border-cyan-500/20 dark:bg-[#051a2a]/80 dark:shadow-soft-dark sm:p-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-extrabold uppercase tracking-[0.08em] text-slate-900 dark:text-white">
                Weather &amp; Dispersion
              </h2>
              <p className="text-xs text-slate-500 dark:text-cyan-100/65">
                {wx ? describeWeatherCode(wx.weather_code) : 'Atmospheric snapshot unavailable'}
              </p>
            </div>
            {wx && (
              <div className="flex items-center gap-1.5 rounded-2xl border border-cyan-500/20 bg-slate-100/90 px-3 py-1.5 dark:bg-[#082438]/80">
                <Thermometer className="h-4 w-4 text-cyan-500 dark:text-cyan-400" />
                <span className="font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {formatTemperature(wx.temperature_2m, tempUnit)}
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <MetricTile
              icon={Droplets}
              label="Humidity"
              value={wx?.relative_humidity_2m != null ? `${wx.relative_humidity_2m}%` : '—'}
              sub={wx?.apparent_temperature != null ? `Feels ${formatTemperature(wx.apparent_temperature, tempUnit)}` : 'Relative'}
            />
            <MetricTile
              icon={Wind}
              label="Wind"
              value={wx?.wind_speed_10m != null ? `${wx.wind_speed_10m.toFixed(1)} km/h` : '—'}
              sub={wx?.wind_direction_10m != null ? `${windDirectionLabel(wx.wind_direction_10m)} (${wx.wind_direction_10m}°)` : 'Surface 10m'}
            />
            <MetricTile
              icon={Gauge}
              label="Pressure"
              value={wx?.pressure_msl != null ? `${Math.round(wx.pressure_msl)} hPa` : '—'}
              sub={wx?.pressure_msl > 1018 ? 'Calm trap risk' : 'Sea-level mean'}
            />
            <MetricTile
              icon={Sun}
              label="UV Index"
              value={data?.current?.uv_index != null ? data.current.uv_index.toFixed(1) : '—'}
              sub={data?.current?.dust != null ? `Dust ${Math.round(data.current.dust)} µg/m³` : 'Clear index'}
            />
          </div>
        </div>

        {/* Exposure Insights */}
        <div className="flex flex-col justify-between gap-2.5 lg:col-span-5">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/85 p-3.5 dark:border-cyan-500/15 dark:bg-[#082438]/60">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-cyan-200/65">
                <span>WHO 24h PM2.5</span>
                {whoRatio <= 1 ? (
                  <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <ShieldAlert className="h-3.5 w-3.5 text-amber-500" />
                )}
              </div>
              <div className="mt-1.5 flex items-baseline gap-1.5">
                <span className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {whoRatio}×
                </span>
                <span className="text-[11px] font-medium text-slate-500 dark:text-cyan-100/65">
                  {whoRatio <= 1 ? 'within 15 µg/m³' : 'above 15 µg/m³'}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/85 p-3.5 dark:border-cyan-500/15 dark:bg-[#082438]/60">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-cyan-200/65">
                <span>Smoke Equiv.</span>
                <Cigarette className="h-3.5 w-3.5 text-slate-400 dark:text-cyan-300/60" />
              </div>
              <div className="mt-1.5 flex items-baseline gap-1.5">
                <span className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                  ~{cigs}
                </span>
                <span className="text-[11px] font-medium text-slate-500 dark:text-cyan-100/65">
                  cigs / 24h est.
                </span>
              </div>
            </div>
          </div>

          <p className="flex items-center gap-1.5 rounded-xl border border-slate-200/70 bg-slate-50/70 px-3 py-2 text-[10px] text-slate-500 dark:border-cyan-500/15 dark:bg-[#082438]/40 dark:text-cyan-100/55">
            <Compass className="h-3.5 w-3.5 shrink-0 text-cyan-500 dark:text-cyan-400" />
            Rough estimate from Berkeley Earth equivalence (22 µg/m³ PM2.5 ≈ 1 cigarette/day).
          </p>
        </div>
      </div>
    </section>
  );
}

function MiniStat({ label, value, sub }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2.5 text-center dark:border-cyan-500/15 dark:bg-[#082438]/55">
      <div className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-cyan-300/65">
        {label}
      </div>
      <div className="mt-0.5 font-mono text-lg font-extrabold tabular-nums text-slate-900 dark:text-white">
        {value}
      </div>
      <div className="truncate text-[10px] font-medium text-slate-500 dark:text-cyan-100/60">
        {sub}
      </div>
    </div>
  );
}

function MetricTile({ icon: Icon, label, value, sub }) {
  return (
    <div className="rounded-2xl border border-slate-200/70 bg-slate-50/75 p-3 transition dark:border-cyan-500/15 dark:bg-[#082438]/55">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-cyan-200/70">
        <Icon className="h-3.5 w-3.5 text-cyan-500 dark:text-cyan-400" />
        <span>{label}</span>
      </div>
      <div className="mt-1 font-mono text-base font-bold tabular-nums text-slate-900 dark:text-white">
        {value}
      </div>
      <div className="truncate text-[10px] text-slate-500 dark:text-cyan-100/55">{sub}</div>
    </div>
  );
}
