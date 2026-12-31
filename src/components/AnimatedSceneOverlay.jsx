/**
 * Renders 19 distinct live CSS/SVG animated weather & air-quality scene overlays.
 * Works in full Hero mode and compact City Card mode with zero external runtime lag.
 */
export default function AnimatedSceneOverlay({ effect = 'sunrise', compact = false }) {
  const count = compact ? 6 : 14;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* 1. Sunrise rays + soaring birds */}
      {effect === 'sunrise' && (
        <>
          <div className="scene-sun-orb -right-10 -top-12 h-44 w-44 rounded-full bg-amber-300/35 blur-2xl" />
          <div className="scene-spin-slow absolute -right-24 -top-24 h-72 w-72 rounded-full border-[18px] border-dashed border-yellow-200/15" />
          {Array.from({ length: compact ? 3 : 7 }).map((_, i) => (
            <span
              key={i}
              className="scene-sparkle absolute h-1.5 w-1.5 rounded-full bg-yellow-100/80"
              style={{
                left: `${12 + i * 13}%`,
                top: `${16 + (i % 3) * 20}%`,
                animationDelay: `${i * 0.4}s`,
              }}
            />
          ))}
          {!compact && (
            <svg viewBox="0 0 120 40" className="scene-drift-x absolute left-14 top-10 h-8 w-24 text-white/60">
              <path d="M10 20 Q20 10 30 20 Q40 10 50 20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M68 14 Q75 7 82 14 Q89 7 96 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          )}
        </>
      )}

      {/* 2. Coastal breeze wind ribbons */}
      {effect === 'breeze' && (
        <>
          {Array.from({ length: compact ? 3 : 5 }).map((_, i) => (
            <div
              key={i}
              className="scene-wind-streak absolute h-[2px] rounded-full bg-gradient-to-r from-transparent via-cyan-100/75 to-transparent"
              style={{
                width: `${28 + (i % 3) * 18}%`,
                top: `${18 + i * 15}%`,
                left: `-30%`,
                animationDelay: `${-i * 0.5}s`,
                animationDuration: `${i % 2 === 0 ? 4 : 8}s`,
              }}
            />
          ))}
        </>
      )}

      {/* 3. Falling petals & leaves */}
      {effect === 'petals' && (
        <>
          {Array.from({ length: count }).map((_, i) => (
            <span
              key={i}
              className="scene-petal absolute h-2 w-3 rounded-full bg-lime-100/75"
              style={{
                left: `${(i * 19) % 98}%`,
                top: `-10%`,
                animationDelay: `${-((i * 0.5) % 8)}s`,
                animationDuration: `${i % 2 === 0 ? 4 : 8}s`,
              }}
            />
          ))}
        </>
      )}

      {/* 4. Starry clean night + crescent glow */}
      {effect === 'stars' && (
        <>
          <div className="absolute right-12 top-6 h-12 w-12 rounded-full bg-cyan-100/20 shadow-[0_0_40px_rgba(165,243,252,0.55)]" />
          <div className="absolute right-14 top-7 h-9 w-9 rounded-full bg-slate-900/40" />
          {Array.from({ length: count }).map((_, i) => (
            <span
              key={i}
              className="scene-sparkle absolute h-1.5 w-1.5 rounded-full bg-white"
              style={{
                left: `${(i * 17 + 7) % 96}%`,
                top: `${(i * 23 + 9) % 72}%`,
                animationDelay: `${i * 0.35}s`,
              }}
            />
          ))}
        </>
      )}

      {/* 5. Fresh rain wash */}
      {(effect === 'rain' || effect === 'rain-haze') && (
        <>
          {effect === 'rain-haze' && (
            <div className="scene-fog-band absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-orange-900/45 via-amber-800/20 to-transparent" />
          )}
          {Array.from({ length: compact ? 8 : 22 }).map((_, i) => (
            <span
              key={i}
              className="scene-raindrop absolute w-[2px] rounded-full bg-gradient-to-b from-transparent to-cyan-100/80"
              style={{
                height: `${14 + (i % 3) * 10}px`,
                left: `${(i * 11 + 3) % 100}%`,
                top: '-18%',
                animationDelay: `${-((i * 0.1) % 1)}s`,
                animationDuration: `${i % 2 === 0 ? 1 : 2}s`,
              }}
            />
          ))}
        </>
      )}

      {/* 6. Dandelion float */}
      {effect === 'dandelion' && (
        <>
          {Array.from({ length: count }).map((_, i) => (
            <span
              key={i}
              className="scene-float-mote absolute h-2 w-2 rounded-full border border-white/60 bg-white/30"
              style={{
                left: `${(i * 14 + 5) % 94}%`,
                top: `${20 + (i % 4) * 18}%`,
                animationDelay: `${i * 0.32}s`,
              }}
            />
          ))}
        </>
      )}

      {/* 7. Soft mist & fog bands */}
      {(effect === 'mist' || effect === 'fog' || effect === 'inversion') && (
        <>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={`scene-fog-band absolute h-20 w-[160%] -left-[30%] rounded-full blur-2xl ${
                effect === 'inversion'
                  ? 'bg-purple-200/25'
                  : effect === 'fog'
                  ? 'bg-amber-100/25'
                  : 'bg-white/20'
              }`}
              style={{
                bottom: `${i * 22}%`,
                animationDuration: `${i === 0 ? 8 : 16}s`,
                animationDelay: `${i * -2}s`,
              }}
            />
          ))}
        </>
      )}

      {/* 8. Drifting soft clouds */}
      {(effect === 'clouds' || effect === 'haze-clouds') && (
        <>
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`scene-drift-x absolute rounded-full blur-xl ${
                effect === 'haze-clouds' ? 'bg-orange-200/25' : 'bg-white/20'
              }`}
              style={{
                width: `${compact ? 70 : 170 + i * 30}px`,
                height: `${compact ? 26 : 56 + (i % 2) * 20}px`,
                top: `${8 + i * 19}%`,
                left: `${-15 + i * 24}%`,
                animationDuration: `${i % 2 === 0 ? 8 : 16}s`,
                animationDelay: `${-i * 2}s`,
              }}
            />
          ))}
        </>
      )}

      {/* 9. Golden motes / ozone heatwave */}
      {(effect === 'golden-motes' || effect === 'heatwave') && (
        <>
          <div className="scene-sun-orb left-1/3 -top-14 h-48 w-48 rounded-full bg-amber-300/35 blur-3xl" />
          {effect === 'heatwave' && (
            <>
              <div className="scene-pulse-ring absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-yellow-200/35" />
              <div
                className="scene-pulse-ring absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full border border-amber-200/25"
                style={{ animationDelay: '0.9s' }}
              />
            </>
          )}
          {Array.from({ length: count }).map((_, i) => (
            <span
              key={i}
              className="scene-float-mote absolute h-2 w-2 rounded-full bg-yellow-100/55 blur-[1px]"
              style={{
                left: `${(i * 13 + 6) % 95}%`,
                top: `${(i * 17 + 12) % 80}%`,
                animationDelay: `${i * 0.28}s`,
              }}
            />
          ))}
        </>
      )}

      {/* 10. Traffic wisps / smoke embers */}
      {(effect === 'traffic-wisps' || effect === 'smoke-embers') && (
        <>
          {Array.from({ length: count }).map((_, i) => (
            <span
              key={i}
              className={`scene-rise-smoke absolute rounded-full blur-[2px] ${
                effect === 'smoke-embers' ? 'bg-rose-200/45 h-2.5 w-2.5' : 'bg-amber-200/35 h-3 w-3'
              }`}
              style={{
                left: `${(i * 15 + 4) % 94}%`,
                bottom: '-8%',
                animationDelay: `${-((i * 0.5) % 4)}s`,
                animationDuration: `${i % 2 === 0 ? 4 : 8}s`,
              }}
            />
          ))}
        </>
      )}

      {/* 11. Swirling dust storm */}
      {effect === 'dust-storm' && (
        <>
          {Array.from({ length: compact ? 8 : 20 }).map((_, i) => (
            <span
              key={i}
              className="scene-wind-streak absolute rounded-full bg-amber-100/65"
              style={{
                width: `${10 + (i % 4) * 14}px`,
                height: `${2 + (i % 2)}px`,
                top: `${(i * 9 + 6) % 90}%`,
                left: '-20%',
                animationDuration: `${i % 2 === 0 ? 2 : 4}s`,
                animationDelay: `${-((i * 0.25) % 2)}s`,
              }}
            />
          ))}
        </>
      )}

      {/* 12. Indoor HEPA Purifier radiating cyan clean-air waves */}
      {effect === 'purifier' && (
        <>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="scene-pulse-ring absolute left-1/2 top-1/2 h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-cyan-300/40"
              style={{ animationDelay: `${i * 0.9}s` }}
            />
          ))}
          {Array.from({ length: compact ? 5 : 10 }).map((_, i) => (
            <span
              key={i}
              className="scene-float-mote absolute h-2 w-2 rounded-full bg-cyan-200/70 shadow-[0_0_8px_rgba(103,232,249,0.8)]"
              style={{
                left: `${(i * 17 + 8) % 92}%`,
                top: `${(i * 21 + 10) % 82}%`,
                animationDelay: `${i * 0.3}s`,
              }}
            />
          ))}
        </>
      )}

      {/* 13. Emergency respirator shield / severe storm smog */}
      {effect === 'lockdown' && (
        <>
          <div className="scene-fog-band absolute -left-1/4 bottom-0 h-32 w-[150%] rounded-full bg-fuchsia-400/25 blur-3xl" />
          <div className="scene-pulse-ring absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-fuchsia-300/45" />
          <div
            className="scene-pulse-ring absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full border border-rose-300/30"
            style={{ animationDelay: '0.8s' }}
          />
          {Array.from({ length: count }).map((_, i) => (
            <span
              key={i}
              className="scene-rise-smoke absolute h-2 w-2 rounded-full bg-fuchsia-200/55"
              style={{
                left: `${(i * 16 + 5) % 96}%`,
                bottom: '-6%',
                animationDelay: `${-((i * 0.5) % 4)}s`,
                animationDuration: `4s`,
              }}
            />
          ))}
        </>
      )}
    </div>
  );
}
