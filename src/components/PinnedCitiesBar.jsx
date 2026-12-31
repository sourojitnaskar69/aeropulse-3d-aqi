import { X } from 'lucide-react';
import { calculateAQI } from '../utils/aqi.js';

export default function PinnedCitiesBar({
  cities,
  activeCityId,
  snapshots,
  standard,
  onSelectCity,
  onRemoveCity,
}) {
  if (!cities?.length) return null;

  return (
    <div className="relative">
      <div className="flex items-center gap-2 overflow-x-auto pb-1 pr-6 scrollbar-none">
      {cities.map((city) => {
        const snap = snapshots[city.id];
        const aqi = snap ? calculateAQI(snap, standard) : null;
        const active = city.id === activeCityId;

        return (
          <div
            key={city.id}
            className={`group flex shrink-0 items-center rounded-full border transition ${
              active
                ? 'border-slate-900 bg-slate-900 text-white shadow-sm dark:border-sky-400/50 dark:bg-sky-500/15 dark:text-white'
                : 'border-slate-200/90 bg-white/80 text-slate-700 hover:border-slate-300 hover:bg-white dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800/80'
            }`}
          >
            <button
              type="button"
              onClick={() => onSelectCity(city)}
              className="flex items-center gap-2 py-1.5 pl-3 pr-2.5 text-xs font-semibold"
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: aqi ? aqi.category.color : '#94a3b8' }}
              />
              <span>{city.name}</span>
              <span
                className={`font-mono text-[11px] font-bold tabular-nums ${
                  active ? 'text-slate-200 dark:text-sky-200' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {aqi ? aqi.value : '—'}
              </span>
            </button>
            {cities.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveCity(city.id);
                }}
                aria-label={`Unpin ${city.name}`}
                className={`mr-1.5 rounded-full p-0.5 opacity-0 transition group-hover:opacity-100 ${
                  active
                    ? 'text-slate-400 hover:bg-white/15 hover:text-white'
                    : 'text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200'
                }`}
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        );
      })}
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#f2f7fa] to-transparent dark:from-[#011726]"
      />
    </div>
  );
}
