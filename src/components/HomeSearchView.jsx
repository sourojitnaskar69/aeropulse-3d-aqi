import { useEffect, useState } from 'react';
import {
  Bookmark,
  Crosshair,
  Loader2,
  LocateFixed,
  Search,
  Settings,
  Wind,
  X,
} from 'lucide-react';
import WireframeGlobe from './WireframeGlobe.jsx';
import VoiceSearchButton from './VoiceSearchButton.jsx';
import { DEFAULT_CITIES } from '../data/pollutants.js';
import { searchCities } from '../services/airQualityApi.js';
import { calculateAQI, getLevelColor, getSeverityLevel } from '../utils/aqi.js';

export default function HomeSearchView({
  standard,
  onStandardChange,
  displayMode,
  pinnedCities,
  snapshots,
  onSelectCity,
  onUseLocation,
  locating,
  onOpenSettings,
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [voiceNote, setVoiceNote] = useState('');

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setLoading(false);
      setSearchError(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setSearchError(false);

    const timer = setTimeout(async () => {
      try {
        const items = await searchCities(trimmed);
        if (!cancelled) {
          setResults(items);
          setLoading(false);
        }
      } catch {
        if (!cancelled) {
          setSearchError(true);
          setResults([]);
          setLoading(false);
        }
      }
    }, 260);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const handleVoiceTranscript = (spoken) => {
    setQuery(spoken);
  };

  // Show live search results when typing; otherwise show pinned + popular cities (deduped)
  const showingSearch = query.trim().length >= 2;
  const fallbackList = [
    ...pinnedCities,
    ...DEFAULT_CITIES.filter((c) => !pinnedCities.some((p) => p.id === c.id)),
  ].slice(0, 8);
  const listToRender = showingSearch ? results : fallbackList;

  const pinnedIds = new Set(pinnedCities.map((c) => c.id));

  return (
    <div className="flex min-h-screen flex-col">
      {/* Minimal top utility bar matching video */}
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 pb-2 pt-5 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-teal-500 text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.28)]">
            <Wind className="h-5 w-5" strokeWidth={2.4} />
          </div>
          <div className="leading-none">
            <div className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white">
              AeroPulse
            </div>
            <div className="mt-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-cyan-700/80 dark:text-cyan-300/75">
              Live AQI Atlas
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div
            role="tablist"
            aria-label="AQI Standard"
            className="hidden items-center rounded-xl border border-slate-200 bg-white/80 p-1 backdrop-blur-md dark:border-cyan-500/20 dark:bg-[#061c2c]/70 sm:flex"
          >
            {[
              { id: 'in', label: 'IN NAQI' },
              { id: 'us', label: 'US EPA' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={standard === opt.id}
                onClick={() => onStandardChange(opt.id)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold tracking-wide transition ${
                  standard === opt.id
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900 dark:text-cyan-200/70 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <VoiceSearchButton
            onTranscript={handleVoiceTranscript}
            onStatusChange={setVoiceNote}
          />
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open settings"
            title="Settings"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-cyan-500/40 hover:text-cyan-600 dark:border-cyan-500/25 dark:bg-[#061c2c]/80 dark:text-cyan-100 dark:hover:border-cyan-400/50 dark:hover:bg-[#0a273c]"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Centered Hero + Search + Stack */}
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center px-4 pb-16 pt-2 sm:px-6">
        {/* Hero with Wireframe Globe backdrop */}
        <div className="relative flex w-full flex-col items-center text-center">
          <div className="-mb-6 w-full max-w-[390px] sm:-mb-8">
            <WireframeGlobe />
          </div>

          <div className="relative z-10 px-2 pt-2">
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-cyan-500/25 bg-cyan-500/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-cyan-700 dark:border-cyan-400/30 dark:text-cyan-300">
              <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-cyan-400" />
              Real-Time • Free Global Feed
            </div>

            <h1 className="text-3xl font-extrabold uppercase tracking-[0.06em] text-slate-900 dark:text-white sm:text-[42px] sm:leading-[1.1]">
              World&apos;s Air Pollution
            </h1>
            <p className="mt-1 text-lg font-extrabold uppercase tracking-[0.14em] text-cyan-600 dark:text-cyan-400 sm:text-xl">
              Air Quality Index (AQI)
            </p>
            <p className="mx-auto mt-3 max-w-xl text-xs leading-relaxed text-slate-600 dark:text-slate-300/85 sm:text-sm">
              Track live air quality anywhere on Earth — covering{' '}
              <strong className="text-slate-800 dark:text-cyan-100">PM2.5</strong>,{' '}
              <strong className="text-slate-800 dark:text-cyan-100">PM10</strong>,{' '}
              <strong className="text-slate-800 dark:text-cyan-100">O₃</strong>,{' '}
              <strong className="text-slate-800 dark:text-cyan-100">NO₂</strong>,{' '}
              <strong className="text-slate-800 dark:text-cyan-100">SO₂</strong>, and{' '}
              <strong className="text-slate-800 dark:text-cyan-100">CO</strong> with dual{' '}
              <strong>US EPA</strong> &amp; <strong>India CPCB NAQI</strong> scoring, forecasts, and health advisories.
            </p>
          </div>
        </div>

        {/* Pill Search Bar */}
        <div className="mt-8 w-full max-w-xl">
          <div className="flex items-center gap-2 rounded-full border border-cyan-500/40 bg-white/90 px-4 py-2.5 shadow-[0_0_32px_rgba(34,211,238,0.12)] backdrop-blur-xl transition focus-within:border-cyan-400 focus-within:shadow-[0_0_36px_rgba(34,211,238,0.25)] dark:border-cyan-400/40 dark:bg-[#051b2b]/85">
            <Search className="h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (voiceNote) setVoiceNote('');
              }}
              placeholder="Search AQI by city name"
              aria-label="Search AQI by city name"
              className="w-full bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white dark:placeholder:text-cyan-200/45"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:text-cyan-200/60 dark:hover:bg-cyan-500/15 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <VoiceSearchButton
              variant="inline"
              onTranscript={handleVoiceTranscript}
              onStatusChange={setVoiceNote}
            />
            <button
              type="button"
              onClick={onUseLocation}
              disabled={locating}
              title="Use my current location"
              aria-label="Use my current location"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cyan-500/10 text-cyan-700 transition hover:bg-cyan-500/25 disabled:opacity-60 dark:bg-cyan-400/15 dark:text-cyan-300 dark:hover:bg-cyan-400/25"
            >
              {locating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LocateFixed className="h-4 w-4" />
              )}
            </button>
          </div>

          {voiceNote && (
            <div className="mt-2.5 text-center font-mono text-[11px] text-cyan-700 dark:text-cyan-300">
              {voiceNote}
            </div>
          )}
        </div>

        {/* City Cards Stack (matching video's vertical cards) */}
        <div className="mt-8 w-full max-w-xl">
          <div className="mb-3 flex items-center justify-between px-1">
            <h2 className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-cyan-300/75">
              {showingSearch ? `Matching Cities (${results.length})` : 'Pinned & Global Cities'}
            </h2>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              {standard === 'in' ? 'India NAQI' : 'US EPA'} • Click target to inspect
            </span>
          </div>

          {loading && (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-cyan-500/20 bg-white/70 py-8 text-sm text-slate-500 dark:bg-[#061c2c]/60 dark:text-cyan-200/70">
              <Loader2 className="h-4 w-4 animate-spin text-cyan-400" />
              Searching global locations...
            </div>
          )}

          {!loading && searchError && (
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-5 text-center text-xs text-amber-800 dark:text-amber-300">
              Live city search is temporarily unreachable. Select one of the popular cities below or retry.
            </div>
          )}

          {!loading && showingSearch && !searchError && listToRender.length === 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white/70 px-4 py-8 text-center text-xs text-slate-500 dark:border-cyan-500/15 dark:bg-[#061c2c]/60 dark:text-cyan-200/70">
              No cities found for &ldquo;{query}&rdquo;. Try checking the spelling or using voice search.
            </div>
          )}

          {!loading && (
            <div className="flex flex-col gap-2.5">
              {listToRender.map((city) => {
                const snap = snapshots?.[city.id];
                const aqi = snap ? calculateAQI(snap, standard) : null;
                const level = aqi ? getSeverityLevel(aqi.value, standard) : null;
                const accent = level ? getLevelColor(level) : '#22d3ee';
                const subtitle = [city.region, city.countryCode || city.country]
                  .filter(Boolean)
                  .join(', ');

                return (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => onSelectCity(city)}
                    className="group flex w-full items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white/85 px-4 py-3.5 text-left backdrop-blur-md transition hover:-translate-y-0.5 hover:border-cyan-500/50 hover:shadow-[0_8px_30px_-10px_rgba(34,211,238,0.22)] dark:border-cyan-500/20 dark:bg-[#051a2a]/75 dark:hover:border-cyan-400/55 dark:hover:bg-[#072338]/90"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-extrabold uppercase tracking-[0.06em] text-slate-900 dark:text-white">
                          {city.name}
                        </span>
                        {pinnedIds.has(city.id) && !showingSearch && (
                          <Bookmark className="h-3 w-3 shrink-0 fill-cyan-400 text-cyan-400" />
                        )}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-slate-500 dark:text-cyan-100/65">
                        {subtitle && <span className="truncate">{subtitle}</span>}
                        <span className="font-mono text-[11px] text-slate-400 dark:text-cyan-300/45">
                          Lat {city.latitude.toFixed(2)} • Lon {city.longitude.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      {aqi && (
                        <div className="flex items-center gap-2 rounded-full border border-slate-200/80 bg-slate-50/90 px-2.5 py-1 dark:border-white/10 dark:bg-black/25">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: accent, boxShadow: `0 0 8px ${accent}` }}
                          />
                          <span className="font-mono text-xs font-bold tabular-nums text-slate-900 dark:text-white">
                            {displayMode === 'level' ? `L${level}` : aqi.value}
                          </span>
                          <span className="hidden text-[10px] font-semibold text-slate-500 dark:text-cyan-100/70 sm:inline">
                            {aqi.category.short}
                          </span>
                        </div>
                      )}
                      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-600 transition group-hover:scale-105 group-hover:bg-cyan-500 group-hover:text-slate-950 dark:border-cyan-400/35 dark:text-cyan-300">
                        <Crosshair className="h-4 w-4" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <footer className="py-5 text-center text-[11px] text-slate-500 dark:text-cyan-200/45">
        AeroPulse — Live atmospheric data powered by Open-Meteo (Copernicus CAMS) • No API key required
      </footer>
    </div>
  );
}
