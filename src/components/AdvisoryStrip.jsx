import { Activity, Fan, Shield, Wind } from 'lucide-react';
import { getAdvisoryCards } from '../utils/aqi.js';

const LEVEL_STYLES = {
  good: 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300',
  moderate: 'bg-lime-500/15 text-lime-700 dark:bg-lime-400/15 dark:text-lime-300',
  caution: 'bg-amber-500/15 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300',
  poor: 'bg-orange-500/15 text-orange-700 dark:bg-orange-400/15 dark:text-orange-300',
  severe: 'bg-rose-500/15 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300',
  hazard: 'bg-rose-900/15 text-rose-900 dark:bg-rose-500/20 dark:text-rose-200',
};

export default function AdvisoryStrip({ aqiValue, standard }) {
  const advisory = getAdvisoryCards(aqiValue, standard);

  const items = [
    { key: 'exercise', title: 'Outdoor Exercise', icon: Activity, ...advisory.exercise },
    { key: 'mask', title: 'Mask / N95', icon: Shield, ...advisory.mask },
    { key: 'windows', title: 'Windows & Airing', icon: Wind, ...advisory.windows },
    { key: 'purifier', title: 'Air Purifier', icon: Fan, ...advisory.purifier },
  ];

  return (
    <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map(({ key, title, icon: Icon, status, level, text }) => (
        <div
          key={key}
          className="flex items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-soft backdrop-blur-md transition hover:-translate-y-0.5 hover:border-cyan-500/40 dark:border-cyan-500/20 dark:bg-[#051a2a]/80 dark:shadow-soft-dark"
        >
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${LEVEL_STYLES[level] || LEVEL_STYLES.good}`}>
            <Icon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {title}
            </div>
            <div className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
              {status}
            </div>
            <div className="mt-0.5 text-xs leading-snug text-slate-500 dark:text-slate-400">
              {text}
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
