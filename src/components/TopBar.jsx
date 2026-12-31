import { useEffect, useRef, useState } from 'react';
import {
  LocateFixed,
  Loader2,
  MapPin,
  Search,
  Settings,
  Wind,
  X,
} from 'lucide-react';
import VoiceSearchButton from './VoiceSearchButton.jsx';
import { IMPORTANT_PLACES } from '../data/localVibes.js';
import { searchCities } from '../services/airQualityApi.js';

export default function TopBar({
  standard,
  onStandardChange,
  onSelectCity,
  onUseLocation,
  onScrollTop,
  onOpenSettings,
  locating,
}) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [searchError, setSearchError] = useState(false);
  const [voiceNote, setVoiceNote] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);
  const boxRef = useRef(null);
  const listboxId = 'aeropulse-city-listbox';

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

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

  const displayedList = query.trim().length >= 2 ? results : IMPORTANT_PLACES.slice(0, 6);

  useEffect(() => {
    setActiveIndex(-1);
  }, [query, open, results.length]);

  const handlePick = (city) => {
    onSelectCity(city);
    setQuery('');
    setVoiceNote('');
    setActiveIndex(-1);
    setOpen(false);
  };

  const handleSearchKeyDown = (e) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setOpen(true);
      return;
    }
    if (e.key === 'ArrowDown' && displayedList.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % displayedList.length);
    } else if (e.key === 'ArrowUp' && displayedList.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? displayedList.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && open && displayedList.length > 0) {
      e.preventDefault();
      const target = activeIndex >= 0 ? displayedList[activeIndex] : displayedList[0];
      if (target) handlePick(target);
    }
  };

  const handleStandardKeyDown = (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      const next = standard === 'us' ? 'in' : 'us';
      onStandardChange(next);
      const nextBtn = e.currentTarget.querySelector(`[data-std="${next}"]`);
      if (nextBtn) nextBtn.focus();
    }
  };

  const handleSearchContainerBlur = (e) => {
    if (boxRef.current && !boxRef.current.contains(e.relatedTarget)) {
      setOpen(false);
    }
  };

  const handleVoice = (spoken) => {
    setQuery(spoken);
    setOpen(true);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 pt-[env(safe-area-inset-top)] backdrop-blur-xl dark:border-cyan-500/15 dark:bg-[#021220]/85">
      <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-2.5 px-3 py-2.5 sm:flex-nowrap sm:gap-3 sm:px-6">
        {/* Brand mark (clicks smoothly back to spinning Earth top) */}
        <button
          type="button"
          onClick={onScrollTop}
          className="flex shrink-0 items-center gap-2 rounded-xl px-1 py-0.5 text-left transition hover:opacity-90"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-teal-500 text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.28)]">
            <Wind className="h-5 w-5" strokeWidth={2.5} />
          </div>
          <div className="leading-none">
            <div className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-[15px]">
              AeroPulse
            </div>
            <div className="mt-0.5 hidden font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-cyan-700/80 dark:text-cyan-300/75 sm:block">
              3D Live AQI Earth
            </div>
          </div>
        </button>

        {/* Search + Voice + GPS */}
        <div ref={boxRef} onBlur={handleSearchContainerBlur} className="relative order-3 w-full sm:order-2 sm:w-auto sm:min-w-[160px] sm:flex-1 sm:max-w-lg">
          <div className="flex items-center gap-2 rounded-full border border-slate-200/90 bg-slate-50/90 px-3 py-1.5 transition focus-within:border-cyan-500/60 focus-within:bg-white focus-within:ring-4 focus-within:ring-cyan-500/10 dark:border-cyan-500/25 dark:bg-[#051a2a]/85 dark:focus-within:border-cyan-400/60">
            <Search className="h-4 w-4 shrink-0 text-cyan-600/80 dark:text-cyan-400/80" />
            <input
              type="text"
              role="combobox"
              aria-expanded={open}
              aria-autocomplete="list"
              aria-controls={open ? listboxId : undefined}
              aria-activedescendant={open && activeIndex >= 0 && displayedList[activeIndex] ? `city-opt-${displayedList[activeIndex].id}` : undefined}
              value={query}
              onFocus={() => setOpen(true)}
              onKeyDown={handleSearchKeyDown}
              onChange={(e) => {
                setQuery(e.target.value);
                if (voiceNote) setVoiceNote('');
                setOpen(true);
              }}
              placeholder="Search city, state or speak..."
              aria-label="Search city for air quality"
              className="w-full bg-transparent text-base font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none dark:text-white dark:placeholder:text-cyan-200/45 sm:text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="rounded-full p-0.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-cyan-500/20 dark:hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <VoiceSearchButton
              variant="inline"
              onTranscript={handleVoice}
              onStatusChange={setVoiceNote}
            />
            <button
              type="button"
              onClick={onUseLocation}
              disabled={locating}
              title="Use my current location"
              aria-label="Use my current location"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-slate-600 shadow-sm ring-1 ring-slate-200/80 transition hover:text-cyan-600 disabled:opacity-60 dark:bg-[#082438] dark:text-cyan-300 dark:ring-cyan-500/25 dark:hover:text-cyan-200"
            >
              {locating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <LocateFixed className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          {(open || voiceNote) && (
            <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-1.5 shadow-elevated backdrop-blur-xl dark:border-cyan-500/25 dark:bg-[#051a2a]/95">
              {voiceNote && (
                <div className="mb-1 rounded-xl bg-cyan-500/10 px-2.5 py-1.5 font-mono text-[11px] text-cyan-700 dark:text-cyan-300">
                  {voiceNote}
                </div>
              )}

              {open && (
                <>
                  <div className="px-2.5 pb-1.5 pt-1 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400 dark:text-cyan-300/60">
                    {query.trim().length >= 2 ? 'Search Results' : 'Featured Cities'}
                  </div>

                  {loading && (
                    <div className="flex items-center gap-2 px-3 py-3 text-xs text-slate-500 dark:text-cyan-200/70">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-400" />
                      Searching global stations...
                    </div>
                  )}

                  {!loading && searchError && (
                    <div className="px-3 py-3 text-xs text-amber-600 dark:text-amber-400">
                      Live search is temporarily unavailable. Pick a featured city below.
                    </div>
                  )}

                  {!loading && !searchError && displayedList.length === 0 && (
                    <div className="px-3 py-3 text-xs text-slate-500 dark:text-cyan-200/70">
                      No matching cities found for &ldquo;{query}&rdquo;.
                    </div>
                  )}

                  {!loading && (
                    <div id={listboxId} role="listbox" aria-label={query.trim().length >= 2 ? 'Search Results' : 'Featured Cities'}>
                      {displayedList.map((city, idx) => {
                        const isActive = idx === activeIndex;
                        return (
                          <button
                            key={city.id}
                            id={`city-opt-${city.id}`}
                            role="option"
                            aria-selected={isActive}
                            type="button"
                            onMouseEnter={() => setActiveIndex(idx)}
                            onClick={() => handlePick(city)}
                            className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left transition ${
                              isActive
                                ? 'bg-cyan-500/15 dark:bg-cyan-500/20'
                                : 'hover:bg-slate-100 dark:hover:bg-cyan-500/10'
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <MapPin className="h-3.5 w-3.5 shrink-0 text-cyan-500 dark:text-cyan-400" />
                              <div className="min-w-0">
                                <div className="truncate text-sm font-semibold text-slate-800 dark:text-white">
                                  {city.name}
                                </div>
                                <div className="truncate text-[11px] text-slate-500 dark:text-cyan-100/60">
                                  {[city.region, city.country].filter(Boolean).join(', ')}
                                </div>
                              </div>
                            </div>
                            {city.countryCode && (
                              <span className="ml-2 shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-500 dark:bg-cyan-500/15 dark:text-cyan-300">
                                {city.countryCode}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* Standard toggle + Settings Gear */}
        <div className="order-2 flex shrink-0 items-center gap-2 sm:order-3">
          <div
            role="tablist"
            aria-label="AQI Standard"
            onKeyDown={handleStandardKeyDown}
            className="flex items-center rounded-xl border border-slate-200/90 bg-slate-100/90 p-1 dark:border-cyan-500/20 dark:bg-[#061c2c]/80"
          >
            {[
              { id: 'us', label: 'US EPA' },
              { id: 'in', label: 'IN NAQI' },
            ].map((opt) => {
              const active = standard === opt.id;
              return (
                <button
                  key={opt.id}
                  data-std={opt.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => onStandardChange(opt.id)}
                  className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold tracking-wide transition ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-cyan-400 dark:text-slate-950'
                      : 'text-slate-500 hover:text-slate-800 dark:text-cyan-200/70 dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open settings"
            title="Settings (Units, Display, Theme)"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/90 bg-white text-slate-600 transition hover:border-cyan-500/40 hover:text-cyan-600 dark:border-cyan-500/25 dark:bg-[#061c2c]/80 dark:text-cyan-100 dark:hover:border-cyan-400/50 dark:hover:bg-[#0a273c]"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
