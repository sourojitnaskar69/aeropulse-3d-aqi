import { ChevronRight } from 'lucide-react';
import AnimatedSceneOverlay from './AnimatedSceneOverlay.jsx';
import CulturalSkyline from './CulturalSkyline.jsx';
import { selectAnimatedScene } from '../data/animatedScenes.js';
import { IMPORTANT_PLACES } from '../data/localVibes.js';
import { calculateAQI } from '../utils/aqi.js';

/**
 * Playful horizontal swipeable strip of important Indian & Global places,
 * each rendered with its own animated cartoon scene, 3D mascot, cultural vibe & live AQI!
 */
export default function ImportantPlacesStrip({
  activeCityId,
  snapshots,
  standard,
  onSelectCity,
}) {
  return (
    <section className="mx-auto w-full max-w-[1160px] px-3 sm:px-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-xl">
            Important Places &amp; Live Vibes
          </h2>
          <p className="text-xs text-slate-500 dark:text-cyan-200/65">
            Tap any city card to spin the 3D Earth straight there &amp; inspect live air quality.
          </p>
        </div>
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-cyan-700 dark:text-cyan-300/75">
          {IMPORTANT_PLACES.length} Animated Locations • Swipe →
        </span>
      </div>

      <div className="relative">
        <div className="flex gap-3.5 overflow-x-auto pb-3 pr-8 snap-x snap-mandatory scrollbar-none">
          {IMPORTANT_PLACES.map((place) => {
            const snap = snapshots?.[place.id];
            const aqiObj = calculateAQI(snap || { pm2_5: 35, pm10: 60 }, standard);
            const scene = selectAnimatedScene({
              aqiValue: aqiObj.value,
              standard,
              weather: null,
              current: snap,
              city: place,
            });
            const isActive = place.id === activeCityId;

            return (
              <button
                key={place.id}
                type="button"
                onClick={() => onSelectCity(place)}
                className={`group relative flex h-48 w-[240px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-3xl border p-4 text-left transition hover:-translate-y-1 hover:shadow-2xl sm:w-[260px] ${
                  isActive
                    ? 'border-cyan-300 ring-2 ring-cyan-400/60 shadow-[0_14px_35px_-12px_rgba(34,211,238,0.45)]'
                    : 'border-white/20 hover:border-white/50'
                }`}
                style={{ background: scene.gradient }}
              >
                {/* Readability overlay + skyline + compact animated weather overlay */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/35"
                />
                <CulturalSkyline
                  landmark={place.landmark}
                  className="absolute bottom-0 left-0 h-16 w-full text-black/35"
                />
                <AnimatedSceneOverlay effect={scene.effect} compact />

                {/* Top row: Flag + Name + Score */}
                <div className="relative z-10 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-base leading-none">{place.flag}</span>
                      <span className="truncate text-sm font-extrabold text-white">
                        {place.name}
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-[10px] font-medium text-white/80">
                      {place.vibe}
                    </div>
                  </div>
                  <div className="shrink-0 rounded-xl border border-white/25 bg-black/35 px-2.5 py-1 text-right backdrop-blur-md">
                    <div className="font-mono text-base font-extrabold leading-none tabular-nums text-white">
                      {snap ? aqiObj.value : '—'}
                    </div>
                    <div
                      className="mt-0.5 text-[9px] font-bold uppercase"
                      style={{ color: scene.accent }}
                    >
                      {snap ? aqiObj.category.short : 'Loading'}
                    </div>
                  </div>
                </div>

                {/* Bottom row: Cute mini 3D mascot + scene label + chevron */}
                <div className="relative z-10 flex items-end justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="scene-mascot-bob h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-white/30 bg-black/30 shadow-lg">
                      <img
                        src={scene.mascot}
                        alt={scene.name}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-[11px] font-bold text-white">
                        {scene.name}
                      </div>
                      <div className="truncate text-[10px] text-white/75">
                        PM2.5: {snap?.pm2_5 != null ? `${Math.round(snap.pm2_5)} µg/m³` : '—'}
                      </div>
                    </div>
                  </div>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/20 text-white transition group-hover:translate-x-0.5 group-hover:bg-white/35">
                    <ChevronRight className="h-4 w-4" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right scroll fade */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#f2f7fa] to-transparent dark:from-[#011726]"
        />
      </div>
    </section>
  );
}
