/**
 * Subtle regional/cultural landmark silhouette SVGs rendered at the bottom edge of the AQI flash card
 * (inspired by aqi.in's India monument backdrop — crisp vector silhouettes, zero perf cost!).
 */
export default function CulturalSkyline({ landmark = 'global', className = '' }) {
  const paths = {
    kolkata: (
      <>
        {/* Howrah Bridge + Victoria Memorial silhouette */}
        <path d="M0 110 L40 110 L65 62 L90 110 L110 85 L150 68 L190 85 L210 110 L235 62 L260 110 L300 110" fill="none" stroke="currentColor" strokeWidth="4" />
        <path d="M65 62 L235 62 M90 110 L150 56 L210 110 M110 85 L110 110 M150 68 L150 110 M190 85 L190 110" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M315 110 L315 88 L338 88 L345 78 L360 78 C365 56 390 48 400 40 C410 48 435 56 440 78 L455 78 L462 88 L485 88 L485 110 Z" fill="currentColor" />
        <rect x="305" y="96" width="190" height="14" fill="currentColor" />
        <path d="M398 30 L402 30 L402 42 L398 42 Z" fill="currentColor" />
      </>
    ),
    delhi: (
      <>
        {/* India Gate + Lotus Temple + Qutub Minar silhouette */}
        <path d="M30 110 L30 58 L38 58 L42 18 L48 18 L52 58 L60 58 L60 110 Z" fill="currentColor" />
        <path d="M105 110 L105 56 L125 56 L125 46 L195 46 L195 56 L215 56 L215 110 L185 110 L185 82 C185 68 135 68 135 82 L135 110 Z" fill="currentColor" />
        <path d="M250 110 L270 72 L292 92 L310 50 L328 92 L350 72 L370 110 Z" fill="currentColor" />
        <path d="M395 110 L395 72 C412 52 448 52 465 72 L465 110 Z" fill="currentColor" opacity="0.8" />
        <rect x="426" y="42" width="8" height="15" fill="currentColor" />
      </>
    ),
    mumbai: (
      <>
        {/* Gateway of India + Sea Link pylons */}
        <path d="M20 110 L20 65 L35 55 L50 65 L50 58 L130 58 L130 65 L145 55 L160 65 L160 110 L122 110 L122 86 C122 70 58 70 58 86 L58 110 Z" fill="currentColor" />
        <path d="M200 110 L240 42 L265 110 M240 42 L345 104 M240 42 L310 106 M240 42 L275 108 M240 42 L180 108" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <path d="M350 110 L350 58 L385 58 L385 110 Z M400 110 L400 42 L438 42 L438 110 Z M452 110 L452 68 L485 68 L485 110 Z" fill="currentColor" opacity="0.75" />
      </>
    ),
    bengaluru: (
      <>
        {/* Vidhana Soudha domes + garden canopy trees */}
        <circle cx="52" cy="86" r="22" fill="currentColor" />
        <rect x="48" y="96" width="8" height="14" fill="currentColor" />
        <path d="M100 110 L100 72 L155 72 L162 56 L175 72 L215 72 C222 50 246 42 255 34 C264 42 288 50 295 72 L335 72 L348 56 L355 72 L410 72 L410 110 Z" fill="currentColor" />
        <circle cx="458" cy="84" r="24" fill="currentColor" />
        <circle cx="436" cy="94" r="15" fill="currentColor" />
      </>
    ),
    jaipur: (
      <>
        {/* Hawa Mahal honeycomb facade */}
        <path d="M60 110 L60 72 L85 58 L110 72 L145 50 L185 38 L225 50 L250 28 L275 50 L315 38 L355 50 L390 72 L415 58 L440 72 L440 110 Z" fill="currentColor" />
        <circle cx="145" cy="48" r="10" fill="currentColor" />
        <circle cx="250" cy="26" r="13" fill="currentColor" />
        <circle cx="355" cy="48" r="10" fill="currentColor" />
      </>
    ),
    chennai: (
      <>
        {/* Dravidian temple Gopuram + Marina lighthouse */}
        <path d="M90 110 L104 92 L112 92 L122 72 L130 72 L138 52 L146 52 L152 34 L178 34 L184 52 L192 52 L200 72 L208 72 L218 92 L226 92 L240 110 Z" fill="currentColor" />
        <rect x="330" y="34" width="22" height="76" fill="currentColor" />
        <path d="M326 34 L356 34 L341 18 Z" fill="currentColor" />
        <path d="M375 110 Q425 90 495 104 L495 110 Z" fill="currentColor" opacity="0.7" />
      </>
    ),
    kochi: (
      <>
        {/* Chinese Fishing Nets + coconut palms */}
        <path d="M25 110 L110 56 L195 110 M110 56 L155 24 M155 24 L215 62 M75 110 L110 56" fill="none" stroke="currentColor" strokeWidth="3" />
        <path d="M320 110 Q332 68 352 44 M352 44 Q326 38 308 56 M352 44 Q372 30 395 44 M352 44 Q358 24 338 18" fill="none" stroke="currentColor" strokeWidth="4" />
        <path d="M405 110 Q416 74 432 54 M432 54 Q408 50 394 66 M432 54 Q450 42 468 54" fill="none" stroke="currentColor" strokeWidth="3.5" />
      </>
    ),
    hyderabad: (
      <>
        {/* Charminar 4 minarets */}
        <path d="M150 110 L150 28 L166 28 L166 64 L314 64 L314 28 L330 28 L330 110 L270 110 L270 86 C270 72 210 72 210 86 L210 110 Z" fill="currentColor" />
        <circle cx="158" cy="24" r="9" fill="currentColor" />
        <circle cx="322" cy="24" r="9" fill="currentColor" />
        <rect x="200" y="34" width="12" height="32" fill="currentColor" />
        <rect x="268" y="34" width="12" height="32" fill="currentColor" />
      </>
    ),
    tokyo: (
      <>
        {/* Mt. Fuji + Tokyo Skytree / pagoda */}
        <path d="M20 110 L145 36 L195 36 L320 110 Z" fill="currentColor" opacity="0.7" />
        <path d="M368 110 L376 62 L386 12 L396 62 L404 110 Z" fill="currentColor" />
        <path d="M292 110 L292 64 L320 64 L320 110 Z M282 70 L330 70 L324 58 L288 58 Z" fill="currentColor" />
      </>
    ),
    london: (
      <>
        {/* Big Ben + London Eye */}
        <rect x="85" y="42" width="32" height="68" fill="currentColor" />
        <path d="M85 42 L101 12 L117 42 Z" fill="currentColor" />
        <circle cx="101" cy="58" r="8" fill="#000" fillOpacity="0.28" />
        <circle cx="245" cy="74" r="34" fill="none" stroke="currentColor" strokeWidth="4" />
        <path d="M218 110 L245 74 L272 110" fill="none" stroke="currentColor" strokeWidth="3.5" />
        <rect x="330" y="64" width="44" height="46" fill="currentColor" />
        <path d="M388 110 L398 52 L428 52 L438 110 Z" fill="currentColor" opacity="0.75" />
      </>
    ),
    newyork: (
      <>
        {/* Manhattan skyline + spire */}
        <rect x="30" y="72" width="34" height="38" fill="currentColor" />
        <rect x="74" y="48" width="42" height="62" fill="currentColor" />
        <path d="M132 110 L132 42 L152 42 L152 24 L158 24 L158 10 L162 10 L162 24 L168 24 L168 42 L188 42 L188 110 Z" fill="currentColor" />
        <rect x="208" y="60" width="48" height="50" fill="currentColor" />
        <rect x="272" y="36" width="38" height="74" fill="currentColor" />
        <rect x="326" y="68" width="52" height="42" fill="currentColor" />
        <path d="M402 110 L408 54 L436 54 L442 110 Z" fill="currentColor" opacity="0.8" />
      </>
    ),
    paris: (
      <>
        {/* Eiffel Tower silhouette */}
        <path d="M170 110 Q218 68 228 16 L242 16 Q252 68 300 110 L264 110 Q245 78 235 78 Q225 78 206 110 Z" fill="currentColor" />
        <rect x="196" y="72" width="78" height="6" fill="currentColor" />
        <rect x="212" y="46" width="46" height="5" fill="currentColor" />
        <rect x="40" y="84" width="90" height="26" fill="currentColor" opacity="0.7" />
        <rect x="340" y="82" width="110" height="28" fill="currentColor" opacity="0.7" />
      </>
    ),
    dubai: (
      <>
        {/* Burj Khalifa needle + skyline */}
        <path d="M225 110 L236 10 L247 110 Z" fill="currentColor" />
        <rect x="196" y="78" width="24" height="32" fill="currentColor" />
        <rect x="256" y="66" width="26" height="44" fill="currentColor" />
        <path d="M310 110 C310 72 345 58 345 58 L345 110 Z" fill="currentColor" opacity="0.8" />
        <rect x="92" y="68" width="38" height="42" fill="currentColor" opacity="0.75" />
      </>
    ),
    sydney: (
      <>
        {/* Opera House sails */}
        <path d="M40 110 C75 65 115 58 145 56 C132 76 126 94 126 110 Z" fill="currentColor" />
        <path d="M118 110 C152 46 205 32 238 28 C218 62 210 88 210 110 Z" fill="currentColor" />
        <path d="M198 110 C235 60 282 48 318 48 C302 74 294 94 294 110 Z" fill="currentColor" />
        <path d="M320 110 C350 86 385 84 415 86 L415 110 Z" fill="currentColor" opacity="0.8" />
      </>
    ),
    singapore: (
      <>
        {/* Marina Bay Sands + Supertrees */}
        <rect x="90" y="54" width="26" height="56" fill="currentColor" />
        <rect x="136" y="54" width="26" height="56" fill="currentColor" />
        <rect x="182" y="54" width="26" height="56" fill="currentColor" />
        <path d="M62 54 L244 44 L238 56 L66 60 Z" fill="currentColor" />
        <path d="M325 110 L325 56 L300 46 L354 46 L329 56 Z" fill="currentColor" opacity="0.8" />
        <path d="M405 110 L405 64 L384 54 L430 54 L409 64 Z" fill="currentColor" opacity="0.8" />
      </>
    ),
    global: (
      <>
        <rect x="40" y="76" width="38" height="34" fill="currentColor" />
        <rect x="88" y="54" width="32" height="56" fill="currentColor" />
        <path d="M135 110 L135 68 L175 68 L175 110 Z" fill="currentColor" />
        <circle cx="245" cy="94" r="32" fill="currentColor" opacity="0.65" />
        <rect x="305" y="48" width="40" height="62" fill="currentColor" />
        <rect x="355" y="68" width="54" height="42" fill="currentColor" />
        <rect x="420" y="80" width="44" height="30" fill="currentColor" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 500 110"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      {paths[landmark] || paths.global}
    </svg>
  );
}
