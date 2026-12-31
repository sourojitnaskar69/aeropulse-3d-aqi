/**
 * Dynamic 1–5 graduated thermometer and expressive face / gas-mask outline icons,
 * colored by the active AQI severity category.
 */

export function ThermometerScale({ level = 1, color = '#10b981' }) {
  const clamped = Math.min(5, Math.max(1, Math.round(level)));
  const fillTopByLevel = {
    1: 96,
    2: 78,
    3: 60,
    4: 40,
    5: 20,
  };
  const fillTop = fillTopByLevel[clamped] ?? 60;
  const fillHeight = 114 - fillTop;

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 88 164"
        className="h-28 w-auto sm:h-32"
        role="img"
        aria-label={`AQI thermometer at level ${clamped} out of 5`}
      >
        <defs>
          <filter id="thermoMercuryGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Tube outer outline */}
        <path
          d="M 28 16 A 14 14 0 0 1 56 16 L 56 105 A 26 26 0 1 1 28 105 Z"
          fill="none"
          stroke={color}
          strokeWidth="3.2"
          strokeLinejoin="round"
        />

        {/* Mercury column */}
        <rect
          x="36"
          y={fillTop}
          width="12"
          height={fillHeight}
          rx="6"
          fill={color}
          filter="url(#thermoMercuryGlow)"
          style={{ transition: 'all 0.45s ease' }}
        />

        {/* Bulb */}
        <circle
          cx="42"
          cy="128"
          r="16"
          fill={color}
          filter="url(#thermoMercuryGlow)"
          style={{ transition: 'fill 0.45s ease' }}
        />

        {/* Graduated scale ticks 5..1 */}
        {[
          { y: 20, n: '5' },
          { y: 40, n: '4' },
          { y: 60, n: '3' },
          { y: 80, n: '2' },
          { y: 98, n: '1' },
        ].map((t) => {
          const active = Number(t.n) <= clamped;
          return (
            <g key={t.n}>
              <line
                x1="59"
                y1={t.y}
                x2={Number(t.n) === clamped ? '69' : '65'}
                y2={t.y}
                stroke={active ? color : 'currentColor'}
                strokeWidth={Number(t.n) === clamped ? '2.5' : '1.6'}
                className={active ? '' : 'text-slate-400/50 dark:text-slate-600'}
              />
              <text
                x="74"
                y={t.y + 4}
                fill={active ? color : 'currentColor'}
                fontSize="11"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
                className={active ? '' : 'text-slate-400/60 dark:text-slate-600'}
              >
                {t.n}
              </text>
            </g>
          );
        })}
      </svg>
      <span className="mt-1 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-cyan-300/70">
        Level {clamped}/5
      </span>
    </div>
  );
}

export function AirStatusFace({ level = 1, color = '#10b981' }) {
  const clamped = Math.min(5, Math.max(1, Math.round(level)));
  const isMasked = clamped >= 4;

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 132 132"
        className="h-28 w-auto sm:h-32"
        fill="none"
        role="img"
        aria-label={
          clamped <= 2
            ? 'Smiling healthy air icon'
            : clamped === 3
            ? 'Cautious air quality face icon'
            : 'Protective respirator mask icon'
        }
      >
        <defs>
          <filter id="faceGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g stroke={color} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" filter="url(#faceGlow)">
          {/* Outer head circle */}
          <circle cx="66" cy="66" r="50" />

          {/* Eyes */}
          {clamped <= 2 && (
            <>
              <circle cx="48" cy="52" r="3.5" fill={color} />
              <circle cx="84" cy="52" r="3.5" fill={color} />
            </>
          )}
          {clamped === 3 && (
            <>
              <line x1="42" y1="53" x2="54" y2="53" />
              <line x1="78" y1="53" x2="90" y2="53" />
            </>
          )}
          {isMasked && (
            <>
              <path d="M 40 48 L 54 54" />
              <path d="M 92 48 L 78 54" />
              <circle cx="48" cy="57" r="2.8" fill={color} />
              <circle cx="84" cy="57" r="2.8" fill={color} />
            </>
          )}

          {/* Mouth / Mask */}
          {clamped === 1 && <path d="M 44 76 Q 66 98 88 76" />}
          {clamped === 2 && <path d="M 47 78 Q 66 90 85 78" />}
          {clamped === 3 && <line x1="48" y1="80" x2="84" y2="80" />}
          {clamped === 4 && (
            <>
              {/* Surgical / N95 mask */}
              <path d="M 38 72 Q 66 64 94 72 L 90 96 Q 66 106 42 96 Z" fill={color} fillOpacity="0.16" />
              <line x1="20" y1="68" x2="38" y2="74" strokeWidth="2.4" />
              <line x1="112" y1="68" x2="94" y2="74" strokeWidth="2.4" />
              <line x1="46" y1="82" x2="86" y2="82" strokeWidth="2" />
              <line x1="48" y1="90" x2="84" y2="90" strokeWidth="2" />
            </>
          )}
          {clamped === 5 && (
            <>
              {/* Dual-filter respirator / gas mask */}
              <path d="M 38 69 Q 66 62 94 69 L 88 99 Q 66 108 44 99 Z" fill={color} fillOpacity="0.2" />
              <circle cx="66" cy="86" r="9.5" fill={color} fillOpacity="0.22" />
              <circle cx="38" cy="86" r="8" fill={color} fillOpacity="0.18" />
              <circle cx="94" cy="86" r="8" fill={color} fillOpacity="0.18" />
              <line x1="20" y1="68" x2="38" y2="72" strokeWidth="2.4" />
              <line x1="112" y1="68" x2="94" y2="72" strokeWidth="2.4" />
            </>
          )}
        </g>
      </svg>
      <span className="mt-1 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-cyan-300/70">
        {clamped <= 2 ? 'Fresh Air' : clamped === 3 ? 'Caution' : clamped === 4 ? 'Wear Mask' : 'Respirator'}
      </span>
    </div>
  );
}
