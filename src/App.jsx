import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import useGamepadNav from './utils/useGamepadNav.js';
import TopBar from './components/TopBar.jsx';
import EarthGlobe from './components/EarthGlobe.jsx';
import AqiFlashCard from './components/AqiFlashCard.jsx';
import AskAiBar from './components/AskAiBar.jsx';
import ImportantPlacesStrip from './components/ImportantPlacesStrip.jsx';
import ForecastDotStrip from './components/ForecastDotStrip.jsx';
import PollutantsGrid from './components/PollutantsGrid.jsx';
import AdvisoryStrip from './components/AdvisoryStrip.jsx';
import HealthGuidance from './components/HealthGuidance.jsx';
import ScaleReference from './components/ScaleReference.jsx';
const PollutantModal = lazy(() => import('./components/PollutantModal.jsx'));
const ForecastSection = lazy(() => import('./components/ForecastSection.jsx'));
const SettingsDrawer = lazy(() => import('./components/SettingsDrawer.jsx'));
import { IMPORTANT_PLACES } from './data/localVibes.js';
import {
  fetchCityAirQuality,
  fetchQuickAqiSnapshot,
  reverseGeocode,
} from './services/airQualityApi.js';
import { calculateAQI, getLevelColor, getSeverityLevel } from './utils/aqi.js';

const STORAGE_KEYS = {
  standard: 'aeropulse_standard',
  theme: 'aeropulse_theme_v2',
  displayMode: 'aeropulse_display_mode',
  tempUnit: 'aeropulse_temp_unit',
  pinned: 'aeropulse_pinned_ids',
  lastCity: 'aeropulse_last_city',
};

function safeJsonParse(raw) {
  return JSON.parse(raw, (key, value) =>
    key === '__proto__' || key === 'constructor' || key === 'prototype' ? undefined : value
  );
}

function isValidCity(c) {
  return (
    c !== null &&
    typeof c === 'object' &&
    !Array.isArray(c) &&
    typeof c.id === 'string' &&
    c.id.length > 0 &&
    c.id !== '__proto__' &&
    c.id !== 'constructor' &&
    c.id !== 'prototype' &&
    typeof c.name === 'string' &&
    Number.isFinite(c.latitude) &&
    c.latitude >= -90 &&
    c.latitude <= 90 &&
    Number.isFinite(c.longitude) &&
    c.longitude >= -180 &&
    c.longitude <= 180
  );
}

function readStorage(key, fallback, validator) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = safeJsonParse(raw);
    return validator ? (validator(parsed) ? parsed : fallback) : parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or restricted-mode errors
  }
}

export default function App() {
  const [standard, setStandard] = useState(() =>
    readStorage(STORAGE_KEYS.standard, 'in', (v) => v === 'us' || v === 'in')
  );
  const [darkMode, setDarkMode] = useState(() =>
    readStorage(STORAGE_KEYS.theme, true, (v) => typeof v === 'boolean')
  );
  const [displayMode, setDisplayMode] = useState(() =>
    readStorage(STORAGE_KEYS.displayMode, 'score', (v) => v === 'score' || v === 'level')
  );
  const [tempUnit, setTempUnit] = useState(() =>
    readStorage(STORAGE_KEYS.tempUnit, 'c', (v) => v === 'c' || v === 'f')
  );
  const [pinnedIds, setPinnedIds] = useState(() =>
    readStorage(
      STORAGE_KEYS.pinned,
      ['kolkata-in', 'delhi-in', 'mumbai-in', 'london-gb', 'tokyo-jp'],
      (v) =>
        Array.isArray(v) &&
        v.length > 0 &&
        v.every(
          (id) =>
            typeof id === 'string' &&
            id.length > 0 &&
            id !== '__proto__' &&
            id !== 'constructor' &&
            id !== 'prototype'
        )
    )
  );
  const [activeCity, setActiveCity] = useState(() => {
    try {
      const cityParam = new URLSearchParams(window.location.search).get('city');
      if (cityParam) {
        const matched = IMPORTANT_PLACES.find((p) => p.id === cityParam);
        if (matched) return matched;
      }
    } catch {
      // ignore invalid URL
    }
    return readStorage(STORAGE_KEYS.lastCity, IMPORTANT_PLACES[0], isValidCity);
  });
  const flashCardRef = useRef(null);
  const loadSeqRef = useRef(0);
  const pickSeqRef = useRef(0);
  useGamepadNav();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [locating, setLocating] = useState(false);
  const [toast, setToast] = useState(null); // { type: 'info'|'success'|'warn', text }
  const [snapshots, setSnapshots] = useState({});
  const [selectedPollutant, setSelectedPollutant] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Persist user preferences
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    writeStorage(STORAGE_KEYS.theme, darkMode);
  }, [darkMode]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.standard, standard);
  }, [standard]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.displayMode, displayMode);
  }, [displayMode]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.tempUnit, tempUnit);
  }, [tempUnit]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.pinned, pinnedIds);
  }, [pinnedIds]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.lastCity, activeCity);
    try {
      const url = new URL(window.location.href);
      const isFeatured = IMPORTANT_PLACES.some((p) => p.id === activeCity.id);
      if (isFeatured) url.searchParams.set('city', activeCity.id);
      else url.searchParams.delete('city');
      window.history.replaceState({}, '', url.pathname + url.search);
    } catch {
      // ignore history errors
    }
  }, [activeCity]);

  const showToast = useCallback((type, text) => {
    setToast({ type, text });
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => setToast(null), 4000);
  }, []);

  const loadCity = useCallback(async (city, isRefresh = false) => {
    const seq = ++loadSeqRef.current;
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const payload = await fetchCityAirQuality(city);
      if (seq !== loadSeqRef.current) return; // ignore stale responses from rapid city switching
      setData(payload);
      setSnapshots((prev) => ({ ...prev, [city.id]: payload.current }));
    } catch {
      if (seq === loadSeqRef.current) {
        showToast('warn', 'Could not refresh live readings right now.');
      }
    } finally {
      if (seq === loadSeqRef.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    loadCity(activeCity, false);
  }, [activeCity, loadCity]);

  // Batch-load live AQI snapshots for ALL 15 Important Places
  useEffect(() => {
    let active = true;
    fetchQuickAqiSnapshot(IMPORTANT_PLACES).then((snap) => {
      if (active) {
        setSnapshots((prev) => ({ ...prev, ...snap }));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSelectCity = useCallback((city) => {
    setActiveCity(city);
    if (flashCardRef.current) {
      flashCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);

  // Clicking ANY point on the real-time spinning 3D Earth!
  const handlePickEarthLocation = useCallback(
    async (lat, lon) => {
      const seq = ++pickSeqRef.current;
      showToast('info', `Fetching live air quality at ${lat.toFixed(2)}°, ${lon.toFixed(2)}°...`);
      const resolved = await reverseGeocode(lat, lon);
      if (seq !== pickSeqRef.current) return;
      setActiveCity(resolved);
      if (flashCardRef.current) {
        flashCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      showToast('success', `Locked on ${resolved.name}${resolved.country ? `, ${resolved.country}` : ''}`);
    },
    [showToast]
  );

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      showToast('warn', 'Geolocation is not supported in this browser. Click the Earth or search a city.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const detected = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
          handleSelectCity(detected);
          showToast('success', `Located ${detected.name}`);
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
        showToast('warn', 'Location permission denied. Click anywhere on the 3D Earth or search above.');
      },
      { timeout: 8000 }
    );
  };

  const isPinned = pinnedIds.includes(activeCity.id);
  const handleTogglePin = () => {
    setPinnedIds((prev) =>
      prev.includes(activeCity.id)
        ? prev.filter((id) => id !== activeCity.id)
        : [activeCity.id, ...prev]
    );
    showToast('success', isPinned ? `Removed ${activeCity.name} from favorites` : `Pinned ${activeCity.name}!`);
  };

  const handleShare = async () => {
    const shareText = `${activeCity.name} AQI: ${aqiResult.value} (${aqiResult.category.label}) — AeroPulse Live 3D AQI`;
    try {
      const isKnown = IMPORTANT_PLACES.some((p) => p.id === activeCity.id);
      const shareUrl = isKnown
        ? `${window.location.origin}${window.location.pathname}?city=${encodeURIComponent(activeCity.id)}`
        : `${window.location.origin}${window.location.pathname}`;
      await navigator.clipboard.writeText(`${shareText} — ${shareUrl}`);
      showToast(
        'success',
        isKnown
          ? 'Copied live AQI summary & direct city link!'
          : 'Copied AQI summary & app link (featured cities link directly).'
      );
    } catch {
      showToast('info', shareText);
    }
  };

  const aqiResult = useMemo(() => {
    const readings = data?.current || {};
    const primary = calculateAQI(readings, standard);
    const altStd = standard === 'us' ? 'in' : 'us';
    const alt = calculateAQI(readings, altStd);
    return {
      ...primary,
      altValue: alt.value,
      altCategory: alt.category,
    };
  }, [data, standard]);

  const markerColor = useMemo(() => {
    const lvl = getSeverityLevel(aqiResult.value, standard);
    return lvl === 5 ? getLevelColor(5) : aqiResult.category.color;
  }, [aqiResult, standard]);

  const hourly24 = useMemo(() => {
    const list = data?.hourly || [];
    if (!list.length) return [];
    const prefix = (data?.observationTime || '').slice(0, 13);
    let idx = list.findIndex((r) => r.time.startsWith(prefix));
    if (idx < 0) idx = Math.min(24, Math.max(0, list.length - 25));
    return list.slice(idx, idx + 24);
  }, [data]);

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar
        standard={standard}
        onStandardChange={setStandard}
        onSelectCity={handleSelectCity}
        onUseLocation={handleUseLocation}
        onScrollTop={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        onOpenSettings={() => setSettingsOpen(true)}
        locating={locating}
      />

      {/* Toast feedback */}
      {toast && (
        <div className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-50 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-full border border-cyan-400/40 bg-slate-950/90 px-4 py-2 text-xs font-bold text-white shadow-2xl backdrop-blur-xl">
          {toast.type === 'warn' ? (
            <AlertCircle className="h-4 w-4 text-amber-400" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-cyan-400" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* TOP HERO: Full 3D Relief Terrain Earth with Country Borders & Clickable City Labels */}
      <EarthGlobe
        activeCity={activeCity}
        aqiColor={markerColor}
        snapshots={snapshots}
        standard={standard}
        onPickLocation={handlePickEarthLocation}
        onSelectCity={handleSelectCity}
        onLocateMe={handleUseLocation}
        locating={locating}
      />

      <main className="flex flex-1 flex-col gap-6 pb-16">
        {/* Offline fallback banner if Open-Meteo is unreachable */}
        {data?.isFallback && (
          <div className="mx-auto mt-2 flex w-full max-w-[1160px] flex-wrap items-center justify-between gap-2 px-3 sm:px-6">
            <div className="flex w-full items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs font-medium text-amber-800 dark:text-amber-300">
              <span>Showing offline demo readings because Open-Meteo could not be reached.</span>
              <button
                type="button"
                onClick={() => loadCity(activeCity, true)}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-amber-500/20 px-2.5 py-1 font-bold hover:bg-amber-500/30"
              >
                <RefreshCw className="h-3 w-3" />
                Retry
              </button>
            </div>
          </div>
        )}

        {/* MIDDLE OVERLAPPING aqi.in-STYLE FLASH CARD with 19 Animated Scenes + 3D Mascot + Local Cultural Skyline */}
        <div ref={flashCardRef}>
          {loading && !data ? (
            <div className="relative z-20 mx-auto -mt-20 h-[360px] w-full max-w-[1160px] animate-pulse rounded-[2.5rem] bg-slate-800/70 px-6 sm:-mt-28" />
          ) : (
            <AqiFlashCard
              city={activeCity}
              data={data}
              aqiResult={aqiResult}
              standard={standard}
              tempUnit={tempUnit}
              isPinned={isPinned}
              onTogglePin={handleTogglePin}
              onLocateMe={handleUseLocation}
              locating={locating}
              onRefresh={() => loadCity(activeCity, true)}
              refreshing={refreshing}
              onShare={handleShare}
            />
          )}
        </div>

        {/* HORIZONTAL "ASK AI" BAR right below the Earth + Flash Card */}
        <AskAiBar
          city={activeCity}
          data={data}
          aqiResult={aqiResult}
          standard={standard}
        />

        {/* HORIZONTAL IMPORTANT PLACES STRIP with Mini Animated Cartoon Scenes */}
        <ImportantPlacesStrip
          activeCityId={activeCity.id}
          snapshots={snapshots}
          standard={standard}
          onSelectCity={handleSelectCity}
        />

        {/* Deep Air Quality Analytics & Forecasts (TV/Desktop/Tablet/Mobile responsive!) */}
        <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-6 px-3 sm:px-6">
          <ForecastDotStrip
            hourly={data?.hourly}
            observationTime={data?.observationTime}
            standard={standard}
            displayMode={displayMode}
          />

          <PollutantsGrid
            current={data?.current}
            hourly24={hourly24}
            aqiResult={aqiResult}
            standard={standard}
            onSelectPollutant={setSelectedPollutant}
          />

          <AdvisoryStrip aqiValue={aqiResult.value} standard={standard} />

          <Suspense
            fallback={<div className="h-72 animate-pulse rounded-3xl bg-white/60 dark:bg-[#051a2a]/60" />}
          >
            <ForecastSection
              hourly={data?.hourly}
              observationTime={data?.observationTime}
              standard={standard}
              darkMode={darkMode}
            />
          </Suspense>

          <HealthGuidance aqiValue={aqiResult.value} standard={standard} />

          <ScaleReference aqiValue={aqiResult.value} standard={standard} />
        </div>
      </main>

      <footer className="border-t border-slate-200/70 bg-white/50 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5 dark:border-cyan-500/15 dark:bg-[#01111d]/70">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-2 px-4 text-xs text-slate-500 dark:text-cyan-200/55 sm:px-6">
          <span>
            <strong className="font-bold text-slate-700 dark:text-white">AeroPulse</strong> — Interactive 3D Real-Time Air Quality Earth
          </span>
          <span>Live data via Open-Meteo (Copernicus CAMS) • AI Safety Advisor</span>
        </div>
      </footer>

      {selectedPollutant && (
        <Suspense fallback={null}>
          <PollutantModal
            pollutant={selectedPollutant}
            value={selectedPollutant ? data?.current?.[selectedPollutant.key] : null}
            subIndex={selectedPollutant ? aqiResult.subIndices?.[selectedPollutant.key] : null}
            hourly24={hourly24}
            standard={standard}
            darkMode={darkMode}
            onClose={() => setSelectedPollutant(null)}
          />
        </Suspense>
      )}

      {settingsOpen && (
        <Suspense fallback={null}>
          <SettingsDrawer
            open={settingsOpen}
            onClose={() => setSettingsOpen(false)}
            standard={standard}
            onStandardChange={setStandard}
            displayMode={displayMode}
            onDisplayModeChange={setDisplayMode}
            tempUnit={tempUnit}
            onTempUnitChange={setTempUnit}
            darkMode={darkMode}
            onToggleTheme={() => setDarkMode((d) => !d)}
            onResetPinned={() =>
              setPinnedIds(['kolkata-in', 'delhi-in', 'mumbai-in', 'london-gb', 'tokyo-jp'])
            }
            onClearLocation={() => {
              try {
                localStorage.removeItem(STORAGE_KEYS.lastCity);
              } catch {
                // ignore
              }
              setActiveCity(IMPORTANT_PLACES[0]);
              showToast('info', 'Saved location cleared');
            }}
          />
        </Suspense>
      )}
    </div>
  );
}
