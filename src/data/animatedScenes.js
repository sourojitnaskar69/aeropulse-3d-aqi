import { getSeverityLevel } from '../utils/aqi.js';

/**
 * 19 distinct animated cartoon + atmospheric scene styles tailored to EVERY AQI & weather situation.
 * Each pairs with one of our 6 bespoke 3D Pixar-style cartoon mascot artworks (`public/scenes/aqi-*.jpg`)
 * plus rich live CSS/SVG animated weather, particle, haze, purifier, and mood layers.
 */
export const ANIMATED_SCENES = [
  {
    id: 'crisp-sunrise-run',
    name: 'Crisp Sunrise Joy',
    tagline: 'Pure morning air — enjoy the outdoors!',
    mascot: '/scenes/aqi-good.jpg',
    tier: 'good',
    gradient: 'linear-gradient(135deg, #064e3b 0%, #059669 52%, #10b981 100%)',
    accent: '#34d399',
    effect: 'sunrise',
  },
  {
    id: 'coastal-breeze',
    name: 'Fresh Ocean Breeze',
    tagline: 'Strong clean wind sweeping skies clear!',
    mascot: '/scenes/aqi-good.jpg',
    tier: 'good',
    gradient: 'linear-gradient(135deg, #0c4a6e 0%, #0d9488 55%, #14b8a6 100%)',
    accent: '#2dd4bf',
    effect: 'breeze',
  },
  {
    id: 'blooming-park-day',
    name: 'Sparkling Park Breeze',
    tagline: 'Great day for cycling, walks & kites!',
    mascot: '/scenes/aqi-good.jpg',
    tier: 'good',
    gradient: 'linear-gradient(135deg, #065f46 0%, #16a34a 55%, #65a30d 100%)',
    accent: '#86efac',
    effect: 'petals',
  },
  {
    id: 'starry-pure-night',
    name: 'Starry Clean Night',
    tagline: 'Fresh night air — open your windows!',
    mascot: '/scenes/aqi-good.jpg',
    tier: 'good',
    gradient: 'linear-gradient(135deg, #0f172a 0%, #064e3b 55%, #0e7490 100%)',
    accent: '#67e8f9',
    effect: 'stars',
  },
  {
    id: 'rain-washed-fresh',
    name: 'Rain-Washed Sky',
    tagline: 'Fresh rain scrubbing dust out of the air!',
    mascot: '/scenes/aqi-satisfactory.jpg',
    tier: 'satisfactory',
    gradient: 'linear-gradient(135deg, #0f3d56 0%, #0e7490 55%, #10b981 100%)',
    accent: '#7dd3fc',
    effect: 'rain',
  },
  {
    id: 'breezy-cycle-ride',
    name: 'Easy Outdoor Stroll',
    tagline: 'Pleasant air — wonderful for daily routines.',
    mascot: '/scenes/aqi-satisfactory.jpg',
    tier: 'satisfactory',
    gradient: 'linear-gradient(135deg, #1a3b2e 0%, #4d7c0f 55%, #84cc16 100%)',
    accent: '#bef264',
    effect: 'dandelion',
  },
  {
    id: 'morning-mist-walk',
    name: 'Soft Morning Mist',
    tagline: 'Light cool mist — comfortable for most.',
    mascot: '/scenes/aqi-satisfactory.jpg',
    tier: 'satisfactory',
    gradient: 'linear-gradient(135deg, #164e63 0%, #3f6212 60%, #65a30d 100%)',
    accent: '#a3e635',
    effect: 'mist',
  },
  {
    id: 'cloudy-calm-day',
    name: 'Calm Cloudy Breeze',
    tagline: 'Mild drifting clouds, easy breathing.',
    mascot: '/scenes/aqi-satisfactory.jpg',
    tier: 'satisfactory',
    gradient: 'linear-gradient(135deg, #1e293b 0%, #155e75 55%, #059669 100%)',
    accent: '#5eead4',
    effect: 'clouds',
  },
  {
    id: 'golden-haze-stroll',
    name: 'Golden Haze Watch',
    tagline: 'Keep a light mask handy if sensitive.',
    mascot: '/scenes/aqi-moderate.jpg',
    tier: 'moderate',
    gradient: 'linear-gradient(135deg, #422006 0%, #a16207 58%, #eab308 100%)',
    accent: '#fde047',
    effect: 'golden-motes',
  },
  {
    id: 'ozone-sunny-peak',
    name: 'Sunny Ozone Peak',
    tagline: 'Afternoon sun boosts ozone — go light!',
    mascot: '/scenes/aqi-moderate.jpg',
    tier: 'moderate',
    gradient: 'linear-gradient(135deg, #451a03 0%, #b45309 52%, #f59e0b 100%)',
    accent: '#fcd34d',
    effect: 'heatwave',
  },
  {
    id: 'traffic-rush-no2',
    name: 'Rush-Hour Traffic Alert',
    tagline: 'Higher NO₂/CO near roads — mask advised.',
    mascot: '/scenes/aqi-moderate.jpg',
    tier: 'moderate',
    gradient: 'linear-gradient(135deg, #27272a 0%, #92400e 58%, #d97706 100%)',
    accent: '#fbbf24',
    effect: 'traffic-wisps',
  },
  {
    id: 'humid-fog-blanket',
    name: 'Dense Humid Fog',
    tagline: 'Low moisture traps pollutants near ground.',
    mascot: '/scenes/aqi-moderate.jpg',
    tier: 'moderate',
    gradient: 'linear-gradient(135deg, #1f2937 0%, #713f12 60%, #ca8a04 100%)',
    accent: '#fef08a',
    effect: 'fog',
  },
  {
    id: 'windy-dust-swirl',
    name: 'Dust & PM10 Swirl',
    tagline: 'Wear a mask & glasses outside today.',
    mascot: '/scenes/aqi-poor.jpg',
    tier: 'poor',
    gradient: 'linear-gradient(135deg, #431407 0%, #9a3412 56%, #f97316 100%)',
    accent: '#fdba74',
    effect: 'dust-storm',
  },
  {
    id: 'amber-mask-warning',
    name: 'Mask Up & Stay Safe',
    tagline: 'Wear an N95 mask for outdoor trips.',
    mascot: '/scenes/aqi-poor.jpg',
    tier: 'poor',
    gradient: 'linear-gradient(135deg, #450a0a 0%, #c2410c 55%, #ea580c 100%)',
    accent: '#fb923c',
    effect: 'haze-clouds',
  },
  {
    id: 'rain-poor-washout',
    name: 'Haze Rain Clearing',
    tagline: 'Rain slowly settling suspended haze.',
    mascot: '/scenes/aqi-poor.jpg',
    tier: 'poor',
    gradient: 'linear-gradient(135deg, #292524 0%, #9a3412 55%, #0284c7 100%)',
    accent: '#fb923c',
    effect: 'rain-haze',
  },
  {
    id: 'smoky-pm25-alert',
    name: 'Heavy Smoke & PM2.5',
    tagline: 'Fine particles high — stay indoors!',
    mascot: '/scenes/aqi-very-poor.jpg',
    tier: 'very-poor',
    gradient: 'linear-gradient(135deg, #3b0764 0%, #991b1b 56%, #ef4444 100%)',
    accent: '#fca5a5',
    effect: 'smoke-embers',
  },
  {
    id: 'winter-inversion-trap',
    name: 'Winter Smog Trap',
    tagline: 'Cold calm air traps thick evening smog.',
    mascot: '/scenes/aqi-very-poor.jpg',
    tier: 'very-poor',
    gradient: 'linear-gradient(135deg, #1e1b4b 0%, #701a75 56%, #dc2626 100%)',
    accent: '#f472b6',
    effect: 'inversion',
  },
  {
    id: 'indoor-hepa-sanctuary',
    name: 'Purifier Sanctuary Mode',
    tagline: 'Shut windows & run HEPA air purifier!',
    mascot: '/scenes/aqi-very-poor.jpg',
    tier: 'very-poor',
    gradient: 'linear-gradient(135deg, #2e1065 0%, #86198f 55%, #0891b2 100%)',
    accent: '#67e8f9',
    effect: 'purifier',
  },
  {
    id: 'emergency-respirator-lockdown',
    name: 'Emergency Clean-Air Shield',
    tagline: 'Worst air — stay home, seal & purify!',
    mascot: '/scenes/aqi-severe.jpg',
    tier: 'severe',
    gradient: 'linear-gradient(135deg, #2e0738 0%, #7e22ce 50%, #be123c 100%)',
    accent: '#e879f9',
    effect: 'lockdown',
  },
];

/**
 * Selects the most fitting animated scene from the 19 unique options
 * based on live AQI, standard, weather code, wind, dust, time of day, and pollutants.
 */
export function selectAnimatedScene({ aqiValue, standard = 'us', weather, current, city }) {
  const level = getSeverityLevel(aqiValue, standard);
  const wCode = weather?.weather_code ?? 0;
  const isRaining = (wCode >= 51 && wCode <= 67) || (wCode >= 80 && wCode <= 82) || wCode >= 95;
  const isFoggy = wCode === 45 || wCode === 48 || (weather?.relative_humidity_2m ?? 0) >= 88;
  const isCloudy = wCode === 2 || wCode === 3;
  const isDay = weather ? weather.is_day === 1 : true;
  const wind = weather?.wind_speed_10m ?? 0;
  const temp = weather?.temperature_2m ?? 22;
  const dust = current?.dust ?? 0;
  const pm10 = current?.pm10 ?? 0;
  const pm25 = current?.pm2_5 ?? 0;
  const ozone = current?.ozone ?? 0;
  const no2 = current?.nitrogen_dioxide ?? 0;
  const uv = current?.uv_index ?? 0;
  const isCoastal = ['kolkata', 'mumbai', 'chennai', 'kochi', 'sydney', 'singapore', 'newyork'].includes(city?.landmark);

  const pick = (id) => ANIMATED_SCENES.find((s) => s.id === id) || ANIMATED_SCENES[0];

  if (aqiValue >= (standard === 'in' ? 350 : 250)) {
    return pick('emergency-respirator-lockdown');
  }
  if (level === 5) {
    if (temp <= 16 && wind < 8) return pick('winter-inversion-trap');
    if (pm25 >= 110) return pick('smoky-pm25-alert');
    return pick('indoor-hepa-sanctuary');
  }
  if (level === 4) {
    if (isRaining) return pick('rain-poor-washout');
    if (dust >= 35 || (pm10 > 180 && wind >= 12)) return pick('windy-dust-swirl');
    return pick('amber-mask-warning');
  }
  if (level === 3) {
    if (isFoggy) return pick('humid-fog-blanket');
    if (ozone >= 115 || (uv >= 6 && isDay)) return pick('ozone-sunny-peak');
    if (no2 >= 50) return pick('traffic-rush-no2');
    return pick('golden-haze-stroll');
  }
  if (level === 2) {
    if (isRaining) return pick('rain-washed-fresh');
    if (isFoggy) return pick('morning-mist-walk');
    if (isCloudy) return pick('cloudy-calm-day');
    return pick('breezy-cycle-ride');
  }
  // Level 1 (Good)
  if (isRaining) return pick('rain-washed-fresh');
  if (!isDay) return pick('starry-pure-night');
  if (isCoastal || wind >= 14) return pick('coastal-breeze');
  if (isCloudy) return pick('blooming-park-day');
  return pick('crisp-sunrise-run');
}
