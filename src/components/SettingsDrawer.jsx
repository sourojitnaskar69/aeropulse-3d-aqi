import { useEffect, useRef } from 'react';
import { Moon, RotateCcw, SlidersHorizontal, Sun, X } from 'lucide-react';

export default function SettingsDrawer({
  open,
  onClose,
  standard,
  onStandardChange,
  displayMode,
  onDisplayModeChange,
  tempUnit,
  onTempUnitChange,
  darkMode,
  onToggleTheme,
  onResetPinned,
  onClearLocation,
}) {
  const drawerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const prevFocus = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab') {
        const focusable = drawerRef.current?.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable || focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    drawerRef.current?.querySelector('button')?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
      if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/55 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Application settings"
    >
      <div
        ref={drawerRef}
        className="flex h-full w-full max-w-sm flex-col justify-between border-l border-slate-200 bg-white/95 p-6 shadow-2xl dark:border-cyan-500/20 dark:bg-[#041524]/95"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-center justify-between border-b border-slate-200/80 pb-4 dark:border-cyan-500/15">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-300">
                <SlidersHorizontal className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Settings</h2>
                <p className="text-[11px] text-slate-500 dark:text-cyan-200/60">
                  Preferences save automatically
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close settings"
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-slate-900 dark:bg-cyan-500/10 dark:text-cyan-200 dark:hover:bg-cyan-500/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-6 space-y-6">
            {/* AQI Standard */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-cyan-300/80">
                AQI Calculation Standard
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {[
                  { id: 'in', title: 'India NAQI', sub: 'CPCB 0–500 scale' },
                  { id: 'us', title: 'US EPA', sub: '2024 PM2.5 update' },
                ].map((opt) => {
                  const active = standard === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onStandardChange(opt.id)}
                      className={`rounded-2xl border p-3 text-left transition ${
                        active
                          ? 'border-cyan-500 bg-cyan-500/10 text-slate-900 dark:border-cyan-400 dark:bg-cyan-400/15 dark:text-white'
                          : 'border-slate-200 bg-slate-50/70 text-slate-600 hover:border-slate-300 dark:border-cyan-500/15 dark:bg-[#061c2c]/60 dark:text-slate-300'
                      }`}
                    >
                      <div className="text-xs font-bold">{opt.title}</div>
                      <div className="mt-0.5 text-[10px] opacity-75">{opt.sub}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Display Style */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-cyan-300/80">
                Forecast Strip Display
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {[
                  { id: 'score', title: '0–500 Score', sub: 'Exact AQI number' },
                  { id: 'level', title: '1–5 Level', sub: 'Simple severity tier' },
                ].map((opt) => {
                  const active = displayMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onDisplayModeChange(opt.id)}
                      className={`rounded-2xl border p-3 text-left transition ${
                        active
                          ? 'border-cyan-500 bg-cyan-500/10 text-slate-900 dark:border-cyan-400 dark:bg-cyan-400/15 dark:text-white'
                          : 'border-slate-200 bg-slate-50/70 text-slate-600 hover:border-slate-300 dark:border-cyan-500/15 dark:bg-[#061c2c]/60 dark:text-slate-300'
                      }`}
                    >
                      <div className="text-xs font-bold">{opt.title}</div>
                      <div className="mt-0.5 text-[10px] opacity-75">{opt.sub}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Temperature Unit */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-cyan-300/80">
                Temperature Unit
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {[
                  { id: 'c', label: 'Celsius (°C)' },
                  { id: 'f', label: 'Fahrenheit (°F)' },
                ].map((u) => {
                  const active = tempUnit === u.id;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onTempUnitChange(u.id)}
                      className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                        active
                          ? 'border-cyan-500 bg-cyan-500/10 text-slate-900 dark:border-cyan-400 dark:bg-cyan-400/15 dark:text-white'
                          : 'border-slate-200 bg-slate-50/70 text-slate-600 dark:border-cyan-500/15 dark:bg-[#061c2c]/60 dark:text-slate-300'
                      }`}
                    >
                      {u.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Theme */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-cyan-300/80">
                Appearance
              </label>
              <button
                type="button"
                onClick={onToggleTheme}
                className="mt-2 flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-xs font-bold text-slate-800 transition hover:border-cyan-500/40 dark:border-cyan-500/20 dark:bg-[#061c2c]/70 dark:text-white"
              >
                <span className="flex items-center gap-2">
                  {darkMode ? (
                    <Moon className="h-4 w-4 text-cyan-300" />
                  ) : (
                    <Sun className="h-4 w-4 text-amber-500" />
                  )}
                  {darkMode ? 'Midnight Navy (Dark)' : 'Clear Mist (Light)'}
                </span>
                <span className="rounded-lg bg-slate-200/80 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-cyan-500/20 dark:text-cyan-200">
                  Switch
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-2 border-t border-slate-200/80 pt-4 dark:border-cyan-500/15">
          <button
            type="button"
            onClick={onResetPinned}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-cyan-500/20 dark:text-cyan-200/80 dark:hover:bg-cyan-500/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset pinned cities to default
          </button>
          {onClearLocation && (
            <button
              type="button"
              onClick={onClearLocation}
              className="flex w-full items-center justify-center rounded-xl px-3 py-1.5 text-[11px] font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-cyan-200/60 dark:hover:bg-cyan-500/10 dark:hover:text-white"
            >
              Clear saved location
            </button>
          )}
          <p className="text-center text-[10px] text-slate-400 dark:text-cyan-200/45">
            Coordinates stay on your device (sent to Open-Meteo / BigDataCloud for readings). Asking AI sends your question plus the active city&apos;s readings to our server proxy.
          </p>
        </div>
      </div>
    </div>
  );
}
