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
        {/* Mt. Fuji (left) + Pagoda (center) + Tokyo Skytree (right) */}
        <path d="M12 110 L118 40 L166 40 L272 110 Z" fill="currentColor" opacity="0.65" />
        <path d="M118 40 L132 54 L142 48 L152 54 L166 40 Z" fill="#fff" fillOpacity="0.22" />
        <rect x="292" y="66" width="26" height="44" fill="currentColor" />
        <path d="M280 72 L330 72 L322 60 L288 60 Z M286 58 L324 58 L316 48 L294 48 Z M303 38 L307 38 L307 48 L303 48 Z" fill="currentColor" />
        <path d="M398 110 L405 64 L413 10 L421 64 L428 110 Z" fill="currentColor" />
        <rect x="403" y="42" width="20" height="5" fill="currentColor" />
      </>
    ),
    london: (
      <>
        {/* Big Ben + London Eye */}
        <rect x="85" y="42" width="32" height="68" fill="currentColor" />
        <path d="M85 42 L101 12 L117 42 Z" fill="currentColor" />
        <circle cx="101" cy="58" r="8" fill="#ffffff" fillOpacity="0.24" />
        <circle cx="245" cy="74" r="34" fill="none" stroke="currentColor" strokeWidth="4" />
        <path d="M218 110 L245 74 L272 110" fill="none" stroke="currentColor" strokeWidth="3.5" />
        <rect x="330" y="64" width="44" height="46" fill="currentColor" />
        <path d="M388 110 L398 52 L428 52 L438 110 Z" fill="currentColor" opacity="0.75" />
      </>
    ),
    newyork: (
      <>
        {/* Statue of Liberty silhouette + Manhattan skyline + Empire State spire */}
        <path d="M34 110 L38 78 L54 78 L58 110 Z M42 78 L42 54 L50 54 L50 78 Z M40 58 L33 42 L36 41 L43 55 Z M41 53 L46 47 L51 53 Z" fill="currentColor" opacity="0.88" />
        <circle cx="33" cy="39" r="3" fill="currentColor" opacity="0.95" />
        <rect x="82" y="54" width="38" height="56" fill="currentColor" />
        <path d="M138 110 L138 42 L156 42 L156 24 L162 24 L162 10 L166 10 L166 24 L172 24 L172 42 L192 42 L192 110 Z" fill="currentColor" />
        <rect x="212" y="60" width="46" height="50" fill="currentColor" />
        <rect x="274" y="36" width="38" height="74" fill="currentColor" />
        <rect x="328" y="68" width="50" height="42" fill="currentColor" />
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
        {/* Burj Khalifa stepped setbacks + Burj Al Arab sail + coastal palms */}
        <path d="M214 110 L214 88 L222 88 L222 68 L228 68 L228 50 L232 50 L232 34 L235 34 L236 8 L237 34 L240 34 L240 50 L244 50 L244 68 L250 68 L250 88 L258 88 L258 110 Z" fill="currentColor" />
        <rect x="176" y="78" width="24" height="32" fill="currentColor" opacity="0.85" />
        <rect x="272" y="66" width="26" height="44" fill="currentColor" opacity="0.85" />
        <path d="M326 110 C326 70 364 56 364 56 L364 110 Z" fill="currentColor" opacity="0.8" />
        <rect x="92" y="68" width="38" height="42" fill="currentColor" opacity="0.75" />
        <path d="M418 110 Q424 80 434 62 M434 62 Q416 58 406 68 M434 62 Q448 54 462 64 M434 62 Q438 46 426 42" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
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
