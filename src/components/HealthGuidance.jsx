import { useEffect, useState } from 'react';
import { Baby, HeartPulse, PersonStanding, Users } from 'lucide-react';
import { getCategory, getHealthGuidanceByGroup } from '../utils/aqi.js';

const STORAGE_KEY = 'aeropulse_health_group';
const GROUPS = [
  { id: 'general', label: 'General Public', icon: Users },
  { id: 'children', label: 'Children', icon: Baby },
  { id: 'seniors', label: 'Older Adults', icon: PersonStanding },
  { id: 'sensitive', label: 'Asthma & Heart', icon: HeartPulse },
];

export default function HealthGuidance({ aqiValue, standard }) {
  const [selected, setSelected] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return GROUPS.some((g) => g.id === saved) ? saved : 'general';
    } catch {
      return 'general';
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, selected);
    } catch {
      // ignore storage errors
    }
  }, [selected]);
  const guidance = getHealthGuidanceByGroup(aqiValue, standard);
  const category = getCategory(aqiValue, standard);
  const activeGroup = GROUPS.find((g) => g.id === selected) || GROUPS[0];
  const ActiveIcon = activeGroup.icon;

  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white/95 p-5 shadow-soft backdrop-blur-md dark:border-cyan-500/20 dark:bg-[#051a2a]/80 dark:shadow-soft-dark sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
            Health Guidance by Group
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tailored recommendations for the current{' '}
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {category.fullLabel || category.label}
            </span>{' '}
            reading.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Health guidance group"
          onKeyDown={(e) => {
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
            e.preventDefault();
            const cur = GROUPS.findIndex((g) => g.id === selected);
            const next = GROUPS[(cur + (e.key === 'ArrowRight' ? 1 : -1) + GROUPS.length) % GROUPS.length];
            setSelected(next.id);
            const btn = e.currentTarget.querySelector(`[data-group="${next.id}"]`);
            if (btn) btn.focus();
          }}
          className="flex flex-wrap gap-1.5"
        >
          {GROUPS.map((g) => {
            const Icon = g.icon;
            const active = selected === g.id;
            return (
              <button
                key={g.id}
                data-group={g.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelected(g.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'border-slate-900 bg-slate-900 text-white dark:border-sky-400/50 dark:bg-sky-500/15 dark:text-sky-200'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {g.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        aria-live="polite"
        className={`mt-4 flex items-start gap-4 rounded-2xl border p-4 sm:p-5 ${category.accentBg} ${category.accentBorder}`}
      >
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/85 shadow-sm dark:bg-slate-900/70"
          style={{ color: category.color }}
        >
          <ActiveIcon className="h-5 w-5" />
        </div>
        <div>
          <div className={`text-xs font-extrabold uppercase tracking-wider ${category.accentText}`}>
            {activeGroup.label} • AQI {aqiValue}
          </div>
          <p className="mt-1 text-sm font-medium leading-relaxed text-slate-800 dark:text-slate-100">
            {guidance[selected]}
          </p>
        </div>
      </div>
    </section>
  );
}
