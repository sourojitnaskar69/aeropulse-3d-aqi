/**
 * Thin cyan line-art wireframe globe paired with a 1–5 graduated thermometer,
 * inspired by the reference video's dark-mode hero illustration.
 */
export default function WireframeGlobe() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none flex items-center justify-center opacity-55 dark:opacity-65"
    >
      <svg
        viewBox="0 0 420 220"
        className="h-auto w-full max-w-[410px]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="globeHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.22" />
            <stop offset="70%" stopColor="#0891b2" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#0891b2" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="thermoGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c026d3" stopOpacity="0.7" />
            <stop offset="45%" stopColor="#f59e0b" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.85" />
          </linearGradient>
        </defs>

        {/* Soft halo behind globe */}
        <circle cx="176" cy="110" r="105" fill="url(#globeHalo)" />

        {/* Wireframe Globe */}
        <g stroke="#22d3ee" strokeWidth="1.25" className="origin-[176px_110px]">
          <circle cx="176" cy="110" r="82" strokeOpacity="0.8" />
          {/* Longitude ellipses */}
          <ellipse cx="176" cy="110" rx="62" ry="82" strokeOpacity="0.48" />
          <ellipse cx="176" cy="110" rx="34" ry="82" strokeOpacity="0.45" />
          <line x1="176" y1="28" x2="176" y2="192" strokeOpacity="0.4" />
          {/* Latitude curves */}
          <line x1="94" y1="110" x2="258" y2="110" strokeOpacity="0.52" />
          <ellipse cx="176" cy="74" rx="73" ry="18" strokeOpacity="0.38" />
          <ellipse cx="176" cy="146" rx="73" ry="18" strokeOpacity="0.38" />
          <ellipse cx="176" cy="48" rx="51" ry="11" strokeOpacity="0.28" />
          <ellipse cx="176" cy="172" rx="51" ry="11" strokeOpacity="0.28" />
          {/* Subtle satellite ring */}
          <ellipse
            cx="176"
            cy="110"
            rx="102"
            ry="24"
            transform="rotate(-14 176 110)"
            strokeOpacity="0.32"
            strokeDasharray="4 6"
          />
          <circle cx="272" cy="86" r="3" fill="#22d3ee" />
          <circle cx="96" cy="126" r="2.2" fill="#10b981" />
        </g>

        {/* Companion 1–5 graduated thermometer */}
        <g transform="translate(292, 34)">
          <rect
            x="16"
            y="8"
            width="24"
            height="104"
            rx="12"
            stroke="#22d3ee"
            strokeWidth="1.5"
            strokeOpacity="0.72"
            fill="rgba(6, 26, 42, 0.35)"
          />
          <circle
            cx="28"
            cy="128"
            r="22"
            stroke="#22d3ee"
            strokeWidth="1.5"
            strokeOpacity="0.72"
            fill="rgba(6, 26, 42, 0.35)"
          />
          {/* Gradient column fill */}
          <rect
            x="23"
            y="38"
            width="10"
            height="86"
            rx="5"
            fill="url(#thermoGlow)"
            opacity="0.88"
          />
          <circle cx="28" cy="128" r="14" fill="#10b981" opacity="0.8" />
          {/* Graduation ticks 5..1 */}
          {[
            { y: 24, n: '5' },
            { y: 44, n: '4' },
            { y: 64, n: '3' },
            { y: 84, n: '2' },
            { y: 104, n: '1' },
          ].map((tick) => (
            <g key={tick.n}>
              <line
                x1="44"
                y1={tick.y}
                x2="52"
                y2={tick.y}
                stroke="#22d3ee"
                strokeWidth="1.2"
                strokeOpacity="0.65"
              />
              <text
                x="58"
                y={tick.y + 3.5}
                fill="#22d3ee"
                fillOpacity="0.78"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="600"
              >
                {tick.n}
              </text>
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
