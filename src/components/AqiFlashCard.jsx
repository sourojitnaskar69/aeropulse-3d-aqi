import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  CloudSun,
  Compass,
  Droplets,
  Gauge,
  LocateFixed,
  RefreshCw,
  Share2,
  Sparkles,
  Sun,
  Wind,
} from 'lucide-react';
import AnimatedSceneOverlay from './AnimatedSceneOverlay.jsx';
import CulturalSkyline from './CulturalSkyline.jsx';
import { ANIMATED_SCENES, selectAnimatedScene } from '../data/animatedScenes.js';
import { resolveLocalVibe } from '../data/localVibes.js';
import {
  getLevelColor,
  getSeverityLevel,
  STANDARDS,
} from '../utils/aqi.js';
import {
  describeWeatherCode,
  formatCoordinates,
  formatFullTimestamp,
  formatTemperature,
  windDirectionLabel,
} from '../utils/weather.js';

export default function AqiFlashCard({
  city,
  data,
  aqiResult,
  standard,
  tempUnit = 'c',
  isPinned,
  onTogglePin,
  onLocateMe,
  locating,
  onRefresh,
  refreshing,
  onShare,
}) {
  const [activeTab, setActiveTab] = useState('aqi');
  // null = auto-select best scene for live conditions; number = user previewing any of the 19 scenes!
  const [manualSceneIdx, setManualSceneIdx] = useState(null);

  useEffect(() => {
    setManualSceneIdx(null);
  }, [city?.id]);

  const vibe = useMemo(() => resolveLocalVibe(city), [city]);
  const level = getSeverityLevel(aqiResult.value, standard);
  const accentColor = level === 5 ? getLevelColor(5) : aqiResult.category.color;
  const stdConfig = STANDARDS[standard] || STANDARDS.us;
  const wx = data?.weather;

  const autoScene = useMemo(
    () =>
      selectAnimatedScene({
        aqiValue: aqiResult.value,
        standard,
        weather: wx,
        current: data?.current,
        city: { ...city, landmark: vibe.landmark },
      }),
    [aqiResult.value, standard, wx, data?.current, city, vibe.landmark]
  );

  const activeScene =
    manualSceneIdx !== null ? ANIMATED_SCENES[manualSceneIdx] : autoScene;
  const activeSceneIndex =
    manualSceneIdx !== null
      ? manualSceneIdx
      : Math.max(0, ANIMATED_SCENES.findIndex((s) => s.id === autoScene.id));

  const prevScene = () =>
    setManualSceneIdx((activeSceneIndex - 1 + ANIMATED_SCENES.length) % ANIMATED_SCENES.length);
  const nextScene = () =>
    setManualSceneIdx((activeSceneIndex + 1) % ANIMATED_SCENES.length);

  // Position of white dot marker along the 6-segment scale bar
  const markerPct = Math.min(98.5, Math.max(1.5, (aqiResult.value / 500) * 100));

  return (
    <section className="relative z-20 mx-auto -mt-16 w-full max-w-[1160px] px-3 sm:-mt-24 sm:px-6 lg:-mt-28">
      {/* aqi.in-style Folder Tabs protruding cleanly over the bottom edge of the 3D Earth */}
      <div
        role="tablist"
        aria-label="Primary reading view"
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault();
            setActiveTab((prev) => (prev === 'aqi' ? 'weather' : 'aqi'));
          }
        }}
        className="flex items-end gap-1.5 pl-4 sm:pl-6"
      >
        {[
          { id: 'aqi', label: 'AQI', icon: Wind },
          { id: 'weather', label: 'Weather', icon: CloudSun },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-t-2xl px-5 py-2.5 text-sm font-extrabold transition sm:text-[15px] ${
                active
                  ? 'border-t-[3px] border-cyan-400 bg-[#15202b] text-white shadow-lg dark:bg-[#0d1c2b]'
                  : 'bg-slate-800/70 text-slate-300 backdrop-blur-md hover:bg-slate-800/90 hover:text-white'
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? 'text-cyan-400' : 'text-amber-300'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}

        {/* Local cultural vibe pill tucked neatly beside folder tabs on tablet/desktop */}
        <div className="ml-auto hidden items-center gap-2 rounded-t-2xl border border-b-0 border-white/15 bg-slate-950/65 px-3.5 py-2 text-xs font-semibold text-cyan-100 backdrop-blur-md md:inline-flex">
          <span className="rounded bg-white/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-cyan-200">
            {city.countryCode || vibe.countryCode || 'GL'}
          </span>
          <span className="truncate">{vibe.vibe}</span>
        </div>
      </div>

      {/* Main Middle Card Container (inspired directly by aqi.in/in) */}
      <div className="overflow-hidden rounded-[2rem] rounded-tl-none border border-cyan-500/25 bg-[#15202b] shadow-[0_24px_70px_-18px_rgba(0,0,0,0.65)] dark:bg-[#0d1c2b] sm:rounded-[2.75rem] sm:rounded-tl-none">
        {/* Upper Card Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 px-5 pb-4 pt-5 sm:px-8 sm:pt-6">
          <div className="min-w-0">
            <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl 2xl:text-3xl">
              Air Quality
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm font-bold text-cyan-300 sm:text-base">
              <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-cyan-200">
                {city.countryCode || vibe.countryCode || 'GL'}
              </span>
              <span>
                {[city.name, city.region, city.country].filter(Boolean).join(', ')}
              </span>
            </div>
            <p className="mt-1 font-mono text-[11px] text-slate-300/75">
              Last Updated: {formatFullTimestamp(data?.observationTime)}
              <span className="mx-2 text-slate-500">|</span>
              {formatCoordinates(city.latitude, city.longitude)}
              <span className="mx-2 text-slate-500">|</span>
              <span className="text-cyan-200/80">{vibe.cultureTag}</span>
            </p>
          </div>

          {/* Right action buttons (touch & TV friendly) */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onLocateMe}
              disabled={locating}
              className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/50 bg-cyan-500/10 px-3.5 py-2 text-xs font-bold text-cyan-200 transition hover:bg-cyan-500/20 disabled:opacity-60"
            >
              <LocateFixed className={`h-3.5 w-3.5 ${locating ? 'animate-spin' : ''}`} />
              Locate me
            </button>
            <button
              type="button"
              onClick={onTogglePin}
              aria-label={isPinned ? 'Unpin city' : 'Pin city'}
              title={isPinned ? 'Pinned to favorites' : 'Pin to favorites'}
              className={`flex h-10 w-10 items-center justify-center rounded-full border transition ${
                isPinned
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-300'
                  : 'border-white/20 bg-white/5 text-slate-200 hover:bg-white/15'
              }`}
            >
              {isPinned ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onShare}
              aria-label="Share current city AQI link"
              title="Copy direct link to this city's AQI"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/5 text-slate-200 transition hover:bg-white/15"
            >
              <Share2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              aria-label="Refresh live data"
              title="Refresh live data"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/5 text-slate-200 transition hover:bg-white/15 disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Lower Animated Hero Panel (aqi.in layout + 19 animated scenes + cultural skyline + 3D Pixar mascot!) */}
        <div
          className="relative overflow-hidden px-5 pb-6 pt-6 transition-all duration-700 sm:px-8 sm:pb-8 sm:pt-7"
          style={{ background: activeScene.gradient }}
        >
          {/* Layer 1: Luminous contrast scrim preserving vibrant scene sky washes */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0b1623]/55 via-[#0b1623]/15 to-[#0b1623]/55"
          />

          {/* Layer 2: Feathered Cultural Landmark Skyline Silhouette anchored at bottom */}
          <CulturalSkyline
            landmark={vibe.landmark}
            className="absolute bottom-0 left-0 h-28 w-full text-black/25 [mask-image:linear-gradient(to_right,black_55%,transparent)] sm:h-36 lg:w-4/5"
          />

          {/* Layer 3: One of 19 Unique Animated CSS/SVG Situation Scenes */}
          <AnimatedSceneOverlay effect={activeScene.effect} />

          {/* Scene Switcher Bar (top-right inside panel — lets user playfully explore ALL 19 styles!) */}
          <div className="relative z-20 mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/35 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-md">
              <span
                className="h-2 w-2 animate-pulse rounded-full"
                style={{ backgroundColor: data?.isFallback ? '#f59e0b' : '#ef4444' }}
              />
              <span>{data?.isFallback ? 'Offline Demo Mode' : 'Live AQI'}</span>
              <span className="text-white/40">•</span>
              <span className="text-cyan-200">{stdConfig.shortLabel}</span>
            </div>

            <div className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/40 p-1 text-[11px] font-semibold text-white backdrop-blur-md">
              <button
                type="button"
                onClick={prevScene}
                aria-label="Previous animated scene"
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/20"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="px-2 font-mono text-[11px] font-bold">
                <Sparkles className="mr-1 inline h-3 w-3 text-yellow-300" />
                {activeScene.name} ({activeSceneIndex + 1}/{ANIMATED_SCENES.length})
              </span>
              <button
                type="button"
                onClick={nextScene}
                aria-label="Next animated scene"
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/20"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              {manualSceneIdx !== null && (
                <button
                  type="button"
                  onClick={() => setManualSceneIdx(null)}
                  className="ml-0.5 rounded-full bg-cyan-400 px-2 py-0.5 text-[10px] font-extrabold text-slate-950"
                >
                  Auto
                </button>
              )}
            </div>
          </div>

          {activeTab === 'aqi' ? (
            <div className="relative z-10 grid grid-cols-1 items-center gap-6 md:grid-cols-12">
              {/* Left Block: Score, Status Badge, PM2.5/PM10, 6-Segment Scale Bar */}
              <div className="flex flex-col gap-3 md:col-span-12 lg:col-span-5">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="leading-none">
                    <div
                      className="font-mono text-7xl font-extrabold tracking-tight tabular-nums drop-shadow-[0_6px_22px_rgba(0,0,0,0.45)] sm:text-[88px] 2xl:text-[104px]"
                      style={{ color: '#ffffff' }}
                    >
                      {aqiResult.value}
                    </div>
                    <div className="mt-1 font-mono text-xs font-bold uppercase tracking-[0.14em] text-white/80">
                      {stdConfig.fullLabel} • Level {level}/5
                    </div>
                  </div>

                  <div className="flex flex-col items-start">
                    <span className="text-xs font-semibold text-white/85">Air Quality is</span>
                    <span
                      className="mt-1 inline-flex items-center rounded-2xl border border-white/25 border-l-4 bg-black/45 px-4 py-2 text-lg font-extrabold text-white backdrop-blur-md sm:text-xl"
                      style={{ borderLeftColor: activeScene.accent }}
                    >
                      {aqiResult.category.label}
                    </span>
                    <span className="mt-1.5 text-xs font-medium text-white/90">
                      {activeScene.tagline}
                    </span>
                  </div>
                </div>

                {/* PM2.5 & PM10 pill row */}
                <div className="mt-1 flex flex-wrap items-center gap-3 text-sm font-semibold text-white">
                  <span className="rounded-xl border border-white/15 bg-black/25 px-3 py-1 backdrop-blur-sm">
                    PM2.5 :{' '}
                    <strong className="font-mono">
                      {data?.current?.pm2_5 != null ? `${data.current.pm2_5.toFixed(1)} µg/m³` : '—'}
                    </strong>
                  </span>
                  <span className="rounded-xl border border-white/15 bg-black/25 px-3 py-1 backdrop-blur-sm">
                    PM10 :{' '}
                    <strong className="font-mono">
                      {data?.current?.pm10 != null ? `${data.current.pm10.toFixed(1)} µg/m³` : '—'}
                    </strong>
                  </span>
                </div>

                {/* aqi.in-style 6-Segment Scale Bar with proportional labels & glowing marker dot */}
                <div className="mt-2 max-w-md">
                  <div className="mb-1 flex w-full text-[10px] font-bold text-white/90">
                    {stdConfig.categories.map((cat) => {
                      const w = ((cat.max - cat.min + (cat.min === 0 ? 0 : 1)) / 500) * 100;
                      return (
                        <span
                          key={cat.label}
                          style={{ width: `${w}%` }}
                          className="truncate px-0.5 text-center"
                        >
                          {cat.short === 'Satisfactory' ? 'Satis.' : cat.short}
                        </span>
                      );
                    })}
                  </div>
                  <div className="relative h-2.5 w-full rounded-full bg-black/30 p-0.5">
                    <div className="flex h-full w-full overflow-hidden rounded-full">
                      {stdConfig.categories.map((cat) => {
                        const w = ((cat.max - cat.min + (cat.min === 0 ? 0 : 1)) / 500) * 100;
                        return (
                          <div
                            key={cat.label}
                            style={{ width: `${w}%`, backgroundColor: cat.color }}
                          />
                        );
                      })}
                    </div>
                    <div
                      title={`AQI ${aqiResult.value} — ${aqiResult.category.label}`}
                      className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_0_14px_rgba(255,255,255,0.95)] transition-all duration-500"
                      style={{ left: `${markerPct}%`, backgroundColor: accentColor }}
                    />
                  </div>
                  <div className="relative mt-1 h-3.5 w-full font-mono text-[10px] font-semibold text-white/80">
                    {(standard === 'in'
                      ? [0, 50, 100, 200, 300, 400, 500]
                      : [0, 50, 100, 150, 200, 300, 500]
                    ).map((tick) => (
                      <span
                        key={tick}
                        className={`absolute top-0 ${
                          tick === 0
                            ? 'left-0'
                            : tick === 500
                            ? 'right-0'
                            : '-translate-x-1/2'
                        }`}
                        style={tick === 0 || tick === 500 ? undefined : { left: `${(tick / 500) * 100}%` }}
                      >
                        {tick}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Center Block: 3D Pixar-Style Cartoon Mascot */}
              <div className="flex flex-col items-center justify-center md:col-span-5 lg:col-span-3">
                <div className="scene-mascot-bob relative h-48 w-48 overflow-hidden rounded-[2rem] border border-white/20 bg-black/20 shadow-[0_22px_52px_-12px_rgba(0,0,0,0.65)] sm:h-52 sm:w-52">
                  <img
                    src={activeScene.mascot}
                    alt={`${activeScene.name} 3D cartoon mascot`}
                    className="h-full w-full object-cover"
                    fetchPriority="high"
                    decoding="async"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent px-2.5 pb-2 pt-6 text-center text-[11px] font-bold text-white">
                    {activeScene.name}
                  </div>
                </div>
              </div>

              {/* Right Block: Frosted Glass Weather Sub-Card (matching aqi.in) */}
              <button
                type="button"
                onClick={() => setActiveTab('weather')}
                aria-label={`View full weather details for ${city.name}`}
                className="group relative flex flex-col justify-between rounded-3xl border border-white/30 bg-slate-950/35 p-5 text-left backdrop-blur-xl transition hover:border-white/50 hover:bg-slate-950/45 md:col-span-7 lg:col-span-4"
              >
                <span className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white transition group-hover:scale-105 group-hover:bg-white/25">
                  <ArrowUpRight className="h-4 w-4" />
                </span>

                <div className="flex items-center gap-4 pr-10">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-white shadow-inner">
                    <CloudSun className="h-8 w-8" />
                  </div>
                  <div>
                    <div className="font-mono text-4xl font-extrabold tabular-nums text-white sm:text-[42px]">
                      {formatTemperature(wx?.temperature_2m, tempUnit)}
                    </div>
                    <div className="text-sm font-semibold text-white/90">
                      {wx ? describeWeatherCode(wx.weather_code) : 'Loading weather'}
                    </div>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-3 divide-x divide-white/20 rounded-2xl bg-black/20 p-3 text-center">
                  <div className="px-1">
                    <Droplets className="mx-auto h-3.5 w-3.5 text-cyan-200" />
                    <div className="mt-1 text-[10px] text-white/75">Humidity</div>
                    <div className="font-mono text-sm font-bold text-white">
                      {wx?.relative_humidity_2m != null ? `${wx.relative_humidity_2m}%` : '—'}
                    </div>
                  </div>
                  <div className="px-1">
                    <Wind className="mx-auto h-3.5 w-3.5 text-cyan-200" />
                    <div className="mt-1 text-[10px] text-white/75">Wind</div>
                    <div className="font-mono text-sm font-bold text-white">
                      {wx?.wind_speed_10m != null ? `${wx.wind_speed_10m.toFixed(1)}` : '—'}{' '}
                      <span className="text-[10px] font-medium">km/h</span>
                    </div>
                  </div>
                  <div className="px-1">
                    <Sun className="mx-auto h-3.5 w-3.5 text-amber-200" />
                    <div className="mt-1 text-[10px] text-white/75">UV Index</div>
                    <div className="font-mono text-sm font-bold text-white">
                      {data?.current?.uv_index != null ? data.current.uv_index.toFixed(1) : '—'}
                    </div>
                  </div>
                </div>
              </button>
            </div>
          ) : (
            /* Weather Folder Tab View inside the exact same card */
            <div className="relative z-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {[
                { label: 'Temperature', val: formatTemperature(wx?.temperature_2m, tempUnit), sub: wx ? describeWeatherCode(wx.weather_code) : '—', icon: CloudSun },
                { label: 'Feels Like', val: formatTemperature(wx?.apparent_temperature, tempUnit), sub: 'Apparent temp', icon: Sun },
                { label: 'Humidity', val: wx?.relative_humidity_2m != null ? `${wx.relative_humidity_2m}%` : '—', sub: 'Relative moisture', icon: Droplets },
                { label: 'Wind Speed', val: wx?.wind_speed_10m != null ? `${wx.wind_speed_10m.toFixed(1)} km/h` : '—', sub: wx?.wind_direction_10m != null ? `${windDirectionLabel(wx.wind_direction_10m)} (${wx.wind_direction_10m}°)` : '—', icon: Compass },
                { label: 'Pressure', val: wx?.pressure_msl != null ? `${Math.round(wx.pressure_msl)} hPa` : '—', sub: 'Sea-level mean', icon: Gauge },
                { label: 'UV & Dust', val: data?.current?.uv_index != null ? `UV ${data.current.uv_index.toFixed(1)}` : '—', sub: data?.current?.dust != null ? `Dust ${Math.round(data.current.dust)} µg/m³` : '—', icon: Sparkles },
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <div
                    key={m.label}
                    className="rounded-2xl border border-white/20 bg-black/30 p-4 text-white backdrop-blur-md"
                  >
                    <Icon className="h-5 w-5 text-cyan-200" />
                    <div className="mt-2 text-[11px] font-semibold text-white/75">{m.label}</div>
                    <div className="mt-0.5 font-mono text-xl font-extrabold tabular-nums">{m.val}</div>
                    <div className="mt-0.5 truncate text-[10px] text-white/70">{m.sub}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
