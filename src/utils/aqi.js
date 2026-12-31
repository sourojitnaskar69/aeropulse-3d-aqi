/**
 * US EPA (2024 updated PM2.5) and Indian CPCB NAQI calculators.
 * All incoming pollutant concentrations from Open-Meteo are in µg/m³.
 */

export const STANDARDS = {
  us: {
    id: 'us',
    shortLabel: 'US EPA',
    fullLabel: 'US EPA AQI',
    description: 'Updated 2024 US Environmental Protection Agency scale (0–500).',
    categories: [
      {
        min: 0,
        max: 50,
        label: 'Good',
        short: 'Good',
        color: '#10b981',
        accentBg: 'bg-emerald-500/10 dark:bg-emerald-400/15',
        accentText: 'text-emerald-700 dark:text-emerald-300',
        accentBorder: 'border-emerald-500/25',
        ring: '#10b981',
        glow: 'rgba(16, 185, 129, 0.22)',
        summary: 'Air quality is clean and poses little or no risk.',
        action: 'Great time for outdoor exercise, cycling, and opening windows.',
      },
      {
        min: 51,
        max: 100,
        label: 'Moderate',
        short: 'Moderate',
        color: '#eab308',
        accentBg: 'bg-amber-500/15 dark:bg-amber-400/15',
        accentText: 'text-amber-700 dark:text-amber-300',
        accentBorder: 'border-amber-500/30',
        ring: '#eab308',
        glow: 'rgba(234, 179, 8, 0.22)',
        summary: 'Air quality is acceptable, though sensitive groups may notice mild irritation.',
        action: 'Unusually sensitive individuals should shorten prolonged heavy exertion.',
      },
      {
        min: 101,
        max: 150,
        label: 'Sensitive Groups',
        fullLabel: 'Unhealthy for Sensitive Groups',
        short: 'USG',
        color: '#f97316',
        accentBg: 'bg-orange-500/15 dark:bg-orange-400/15',
        accentText: 'text-orange-700 dark:text-orange-300',
        accentBorder: 'border-orange-500/30',
        ring: '#f97316',
        glow: 'rgba(249, 115, 22, 0.24)',
        summary: 'Members of sensitive groups may experience respiratory effects.',
        action: 'Children, older adults, and people with asthma should reduce outdoor exertion.',
      },
      {
        min: 151,
        max: 200,
        label: 'Unhealthy',
        short: 'Unhealthy',
        color: '#ef4444',
        accentBg: 'bg-rose-500/15 dark:bg-rose-400/15',
        accentText: 'text-rose-700 dark:text-rose-300',
        accentBorder: 'border-rose-500/30',
        ring: '#ef4444',
        glow: 'rgba(239, 68, 68, 0.25)',
        summary: 'Everyone may begin to experience health effects; sensitive groups more seriously.',
        action: 'Avoid prolonged outdoor workouts, close windows, and wear an N95 mask outdoors.',
      },
      {
        min: 201,
        max: 300,
        label: 'Very Unhealthy',
        short: 'Very Unh.',
        color: '#a855f7',
        accentBg: 'bg-purple-500/15 dark:bg-purple-400/15',
        accentText: 'text-purple-700 dark:text-purple-300',
        accentBorder: 'border-purple-500/30',
        ring: '#a855f7',
        glow: 'rgba(168, 85, 247, 0.26)',
        summary: 'Health alert: the risk of health effects is increased for everyone.',
        action: 'Move activities indoors, run a HEPA purifier, and wear an N95 if stepping out.',
      },
      {
        min: 301,
        max: 500,
        label: 'Hazardous',
        short: 'Hazardous',
        color: '#9f1239',
        accentBg: 'bg-rose-900/15 dark:bg-rose-500/20',
        accentText: 'text-rose-900 dark:text-rose-200',
        accentBorder: 'border-rose-800/35 dark:border-rose-400/35',
        ring: '#be123c',
        glow: 'rgba(190, 18, 60, 0.28)',
        summary: 'Health warning of emergency conditions: the entire population is likely affected.',
        action: 'Stay indoors with sealed windows and continuous air filtration.',
      },
    ],
  },
  in: {
    id: 'in',
    shortLabel: 'IN NAQI',
    fullLabel: 'India CPCB NAQI',
    description: 'Central Pollution Control Board National Air Quality Index (0–500).',
    categories: [
      {
        min: 0,
        max: 50,
        label: 'Good',
        short: 'Good',
        color: '#10b981',
        accentBg: 'bg-emerald-500/10 dark:bg-emerald-400/15',
        accentText: 'text-emerald-700 dark:text-emerald-300',
        accentBorder: 'border-emerald-500/25',
        ring: '#10b981',
        glow: 'rgba(16, 185, 129, 0.22)',
        summary: 'Minimal health impact across all population groups.',
        action: 'Ideal conditions for outdoor activity and natural cross-ventilation.',
      },
      {
        min: 51,
        max: 100,
        label: 'Satisfactory',
        short: 'Satisfactory',
        color: '#84cc16',
        accentBg: 'bg-lime-500/15 dark:bg-lime-400/15',
        accentText: 'text-lime-700 dark:text-lime-300',
        accentBorder: 'border-lime-500/30',
        ring: '#84cc16',
        glow: 'rgba(132, 204, 22, 0.22)',
        summary: 'Minor breathing discomfort possible for unusually sensitive people.',
        action: 'Normal outdoor routines are fine; monitor symptoms if asthmatic.',
      },
      {
        min: 101,
        max: 200,
        label: 'Moderate',
        short: 'Moderate',
        color: '#eab308',
        accentBg: 'bg-amber-500/15 dark:bg-amber-400/15',
        accentText: 'text-amber-700 dark:text-amber-300',
        accentBorder: 'border-amber-500/30',
        ring: '#eab308',
        glow: 'rgba(234, 179, 8, 0.22)',
        summary: 'Breathing discomfort possible for people with lung, asthma, or heart disease.',
        action: 'Limit prolonged outdoor exertion; keep rescue medication handy.',
      },
      {
        min: 201,
        max: 300,
        label: 'Poor',
        short: 'Poor',
        color: '#f97316',
        accentBg: 'bg-orange-500/15 dark:bg-orange-400/15',
        accentText: 'text-orange-700 dark:text-orange-300',
        accentBorder: 'border-orange-500/30',
        ring: '#f97316',
        glow: 'rgba(249, 115, 22, 0.25)',
        summary: 'Breathing discomfort for most people on prolonged exposure.',
        action: 'Avoid morning/evening jogs near traffic; wear an N95 mask outside.',
      },
      {
        min: 301,
        max: 400,
        label: 'Very Poor',
        short: 'Very Poor',
        color: '#ef4444',
        accentBg: 'bg-rose-500/15 dark:bg-rose-400/15',
        accentText: 'text-rose-700 dark:text-rose-300',
        accentBorder: 'border-rose-500/30',
        ring: '#ef4444',
        glow: 'rgba(239, 68, 68, 0.26)',
        summary: 'Respiratory illness on prolonged exposure; stronger effect on lung/heart patients.',
        action: 'Stay indoors where possible, keep windows shut, and run a HEPA purifier.',
      },
      {
        min: 401,
        max: 500,
        label: 'Severe',
        short: 'Severe',
        color: '#9f1239',
        accentBg: 'bg-rose-900/15 dark:bg-rose-500/20',
        accentText: 'text-rose-900 dark:text-rose-200',
        accentBorder: 'border-rose-800/35 dark:border-rose-400/35',
        ring: '#be123c',
        glow: 'rgba(190, 18, 60, 0.30)',
        summary: 'Affects healthy people and seriously impacts those with existing diseases.',
        action: 'Emergency conditions: avoid outdoor exposure and seal indoor spaces.',
      },
    ],
  },
};

// Conversion factors at 25 °C and 1 atm (from µg/m³)
export const CONVERSIONS = {
  no2ToPpb: (ug) => ug / 1.88,
  so2ToPpb: (ug) => ug / 2.62,
  o3ToPpb: (ug) => ug / 1.96,
  o3ToPpm: (ug) => ug / 1960,
  coToMg: (ug) => ug / 1000,
  coToPpm: (ug) => ug / 1145,
};

// Continuous piecewise-linear breakpoint tables [cLow, cHigh, iLow, iHigh]
const US_BREAKPOINTS = {
  // EPA 2024 updated PM2.5 (µg/m³)
  pm2_5: [
    [0, 9.0, 0, 50],
    [9.0, 35.4, 51, 100],
    [35.4, 55.4, 101, 150],
    [55.4, 125.4, 151, 200],
    [125.4, 225.4, 201, 300],
    [225.4, 325.4, 301, 500],
  ],
  // PM10 (µg/m³)
  pm10: [
    [0, 54, 0, 50],
    [54, 154, 51, 100],
    [154, 254, 101, 150],
    [254, 354, 151, 200],
    [354, 424, 201, 300],
    [424, 604, 301, 500],
  ],
  // Ozone (ppm) — 8h up to 0.200 ppm, 1h extension beyond 0.200 ppm
  ozone: [
    [0, 0.054, 0, 50],
    [0.054, 0.07, 51, 100],
    [0.07, 0.085, 101, 150],
    [0.085, 0.105, 151, 200],
    [0.105, 0.2, 201, 300],
    [0.2, 0.604, 301, 500],
  ],
  // NO2 (ppb)
  nitrogen_dioxide: [
    [0, 53, 0, 50],
    [53, 100, 51, 100],
    [100, 360, 101, 150],
    [360, 649, 151, 200],
    [649, 1249, 201, 300],
    [1249, 2049, 301, 500],
  ],
  // SO2 (ppb)
  sulphur_dioxide: [
    [0, 35, 0, 50],
    [35, 75, 51, 100],
    [75, 185, 101, 150],
    [185, 304, 151, 200],
    [304, 604, 201, 300],
    [604, 1004, 301, 500],
  ],
  // CO (ppm)
  carbon_monoxide: [
    [0, 4.4, 0, 50],
    [4.4, 9.4, 51, 100],
    [9.4, 12.4, 101, 150],
    [12.4, 15.4, 151, 200],
    [15.4, 30.4, 201, 300],
    [30.4, 50.4, 301, 500],
  ],
};

// Indian CPCB NAQI breakpoint tables (CO in mg/m³, others in µg/m³)
const IN_BREAKPOINTS = {
  pm2_5: [
    [0, 30, 0, 50],
    [30, 60, 51, 100],
    [60, 90, 101, 200],
    [90, 120, 201, 300],
    [120, 250, 301, 400],
    [250, 380, 401, 500],
  ],
  pm10: [
    [0, 50, 0, 50],
    [50, 100, 51, 100],
    [100, 250, 101, 200],
    [250, 350, 201, 300],
    [350, 430, 301, 400],
    [430, 510, 401, 500],
  ],
  ozone: [
    [0, 50, 0, 50],
    [50, 100, 51, 100],
    [100, 168, 101, 200],
    [168, 208, 201, 300],
    [208, 748, 301, 400],
    [748, 900, 401, 500],
  ],
  nitrogen_dioxide: [
    [0, 40, 0, 50],
    [40, 80, 51, 100],
    [80, 180, 101, 200],
    [180, 280, 201, 300],
    [280, 400, 301, 400],
    [400, 520, 401, 500],
  ],
  sulphur_dioxide: [
    [0, 40, 0, 50],
    [40, 80, 51, 100],
    [80, 380, 101, 200],
    [380, 800, 201, 300],
    [800, 1600, 301, 400],
    [1600, 2100, 401, 500],
  ],
  carbon_monoxide: [
    [0, 1.0, 0, 50],
    [1.0, 2.0, 51, 100],
    [2.0, 10.0, 101, 200],
    [10.0, 17.0, 201, 300],
    [17.0, 34.0, 301, 400],
    [34.0, 50.0, 401, 500],
  ],
};

function interpolate(value, table) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return null;
  }
  const c = Math.max(0, Number(value));
  for (let i = 0; i < table.length; i += 1) {
    const [cLow, cHigh, iLow, iHigh] = table[i];
    if (c <= cHigh) {
      if (c === cLow && i === 0) return 0;
      const ratio = (c - cLow) / (cHigh - cLow);
      return Math.round(iLow + ratio * (iHigh - iLow));
    }
  }
  return 500;
}

export function calculateSubIndex(pollutantKey, ugPerM3, standard = 'us') {
  if (ugPerM3 === null || ugPerM3 === undefined || Number.isNaN(Number(ugPerM3))) {
    return null;
  }
  const val = Math.max(0, Number(ugPerM3));

  if (standard === 'in') {
    const table = IN_BREAKPOINTS[pollutantKey];
    if (!table) return null;
    const converted = pollutantKey === 'carbon_monoxide' ? CONVERSIONS.coToMg(val) : val;
    return interpolate(converted, table);
  }

  const table = US_BREAKPOINTS[pollutantKey];
  if (!table) return null;
  let converted = val;
  if (pollutantKey === 'ozone') converted = CONVERSIONS.o3ToPpm(val);
  else if (pollutantKey === 'nitrogen_dioxide') converted = CONVERSIONS.no2ToPpb(val);
  else if (pollutantKey === 'sulphur_dioxide') converted = CONVERSIONS.so2ToPpb(val);
  else if (pollutantKey === 'carbon_monoxide') converted = CONVERSIONS.coToPpm(val);

  return interpolate(converted, table);
}

export function calculateAQI(readings, standard = 'us') {
  const keys = [
    'pm2_5',
    'pm10',
    'ozone',
    'nitrogen_dioxide',
    'sulphur_dioxide',
    'carbon_monoxide',
  ];
  const subIndices = {};
  let maxAqi = 0;
  let dominantKey = 'pm2_5';
  let hasAny = false;

  for (const key of keys) {
    const idx = calculateSubIndex(key, readings?.[key], standard);
    subIndices[key] = idx;
    if (idx !== null) {
      hasAny = true;
      if (idx >= maxAqi) {
        maxAqi = idx;
        dominantKey = key;
      }
    }
  }

  const value = hasAny ? Math.min(500, Math.max(0, maxAqi)) : 0;
  const category = getCategory(value, standard);

  return {
    value,
    standard,
    category,
    dominantKey,
    subIndices,
  };
}

export function getCategory(aqiValue, standard = 'us') {
  const config = STANDARDS[standard] || STANDARDS.us;
  const clamped = Math.min(500, Math.max(0, Math.round(Number(aqiValue) || 0)));
  return (
    config.categories.find((cat) => clamped >= cat.min && clamped <= cat.max) ||
    config.categories[config.categories.length - 1]
  );
}

/**
 * Rough Berkeley Earth equivalence: 22 µg/m³ of PM2.5 ≈ 1 cigarette per day.
 */
export function pm25ToCigarettes(pm25Ug) {
  if (!pm25Ug || pm25Ug <= 0) return 0;
  return Number((pm25Ug / 22).toFixed(1));
}

/**
 * Returns WHO 2021 24-hour guideline ratio for PM2.5 (15 µg/m³).
 */
export function whoPm25Ratio(pm25Ug) {
  if (!pm25Ug || pm25Ug <= 0) return 0;
  return Number((pm25Ug / 15).toFixed(1));
}

export function getAdvisoryCards(aqiValue, standard = 'us') {
  const tier = getCategoryIndex(aqiValue, standard);
  const matrix = [
    {
      exercise: { status: 'Ideal', level: 'good', text: 'Full outdoor training & runs' },
      mask: { status: 'Not needed', level: 'good', text: 'Clear breathing air outdoors' },
      windows: { status: 'Open', level: 'good', text: 'Great for natural airflow' },
      purifier: { status: 'Standby', level: 'good', text: 'Low indoor filtration needed' },
    },
    {
      exercise: { status: 'Good', level: 'moderate', text: 'Fine for most; watch symptoms' },
      mask: { status: 'Optional', level: 'moderate', text: 'Only if highly sensitive' },
      windows: { status: 'Mostly open', level: 'moderate', text: 'Ventilate during low-traffic hours' },
      purifier: { status: 'Low', level: 'moderate', text: 'Auto mode recommended' },
    },
    {
      exercise: { status: 'Modify', level: 'caution', text: 'Shorten heavy outdoor cardio' },
      mask: { status: 'Suggested', level: 'caution', text: 'Sensitive groups wear N95' },
      windows: { status: 'Partial', level: 'caution', text: 'Close during rush hour peaks' },
      purifier: { status: 'Medium', level: 'caution', text: 'Keep running in bedrooms' },
    },
    {
      exercise: { status: 'Reduce', level: 'poor', text: 'Shift workouts indoors today' },
      mask: { status: 'Recommended', level: 'poor', text: 'Wear N95 / FFP2 outside' },
      windows: { status: 'Keep shut', level: 'poor', text: 'Limit outdoor air ingress' },
      purifier: { status: 'High', level: 'poor', text: 'Run continuously indoors' },
    },
    {
      exercise: { status: 'Avoid', level: 'severe', text: 'No vigorous outdoor activity' },
      mask: { status: 'Essential', level: 'severe', text: 'Fitted N95 / KN95 outdoors' },
      windows: { status: 'Sealed', level: 'severe', text: 'Close doors & seal drafts' },
      purifier: { status: 'Turbo', level: 'severe', text: 'Max HEPA filtration 24/7' },
    },
    {
      exercise: { status: 'Stay indoors', level: 'hazard', text: 'All outdoor exertion unsafe' },
      mask: { status: 'Mandatory', level: 'hazard', text: 'High-seal N95/P100 if out' },
      windows: { status: 'Strictly shut', level: 'hazard', text: 'Block gaps around frames' },
      purifier: { status: 'Maximum', level: 'hazard', text: 'Dedicated clean-air room' },
    },
  ];
  return matrix[tier] || matrix[0];
}

export function getCategoryIndex(aqiValue, standard = 'us') {
  const config = STANDARDS[standard] || STANDARDS.us;
  const clamped = Math.min(500, Math.max(0, Math.round(Number(aqiValue) || 0)));
  const idx = config.categories.findIndex((cat) => clamped >= cat.min && clamped <= cat.max);
  return idx >= 0 ? idx : config.categories.length - 1;
}

/**
 * Maps any 0–500 AQI value to a 1–5 visual severity level (inspired by 5-tier air scales).
 * 1 = Good, 2 = Fair/Satisfactory, 3 = Moderate/USG, 4 = Poor/Unhealthy, 5 = Very Poor/Severe/Hazardous
 */
export function getSeverityLevel(aqiValue, standard = 'us') {
  const idx = getCategoryIndex(aqiValue, standard);
  return Math.min(5, Math.max(1, idx + 1));
}

export function getLevelColor(level) {
  const map = {
    1: '#10b981', // emerald
    2: '#84cc16', // lime
    3: '#f59e0b', // amber
    4: '#f97316', // orange/coral
    5: '#c026d3', // vibrant magenta-purple (video VERY POOR style)
  };
  return map[level] || '#22d3ee';
}

export function getLevelLabel(level) {
  const map = {
    1: 'Good',
    2: 'Fair',
    3: 'Moderate',
    4: 'Poor',
    5: 'Very Poor',
  };
  return map[level] || 'Moderate';
}

export function getHealthGuidanceByGroup(aqiValue, standard = 'us') {
  const tier = getCategoryIndex(aqiValue, standard);
  const groups = {
    general: [
      'Air quality is excellent. Enjoy outdoor sports, commuting by bike, and social activities without restriction.',
      'Normal activities are safe for almost everyone. Stay hydrated and check forecasts if planning long endurance training.',
      'Most people can remain active outdoors, though prolonged high-intensity cardio may cause mild throat irritation.',
      'Everyone should cut back on prolonged outdoor exertion. Prefer shorter trips and indoor fitness alternatives.',
      'Health alert: minimize outdoor time altogether. Even healthy adults may experience coughing, fatigue, or eye irritation.',
      'Emergency conditions: stay indoors in a filtered room and avoid unnecessary outdoor travel.',
    ],
    children: [
      'Outdoor recess, sports practice, and playground time are completely safe.',
      'Normal outdoor play is fine. Encourage children with severe allergies to report coughing.',
      'Limit prolonged vigorous play outdoors during peak afternoon or traffic hours.',
      'Move physical education and long outdoor play sessions indoors.',
      'Keep children indoors all day with windows closed and filtered air.',
      'Strictly indoors. Monitor closely for wheezing, coughing, or shortness of breath.',
    ],
    seniors: [
      'Safe conditions for morning walks, gardening, and outdoor errands.',
      'Comfortable air for light and moderate outdoor routines.',
      'Reduce strenuous walks and avoid busy roadside corridors during peak traffic.',
      'Stay indoors during peak pollution windows and keep prescribed medications nearby.',
      'Remain inside with air filtration active; reschedule non-urgent outdoor errands.',
      'High risk of cardiovascular or respiratory stress. Seek medical guidance if symptoms appear.',
    ],
    sensitive: [
      'Low trigger risk for asthma, COPD, and cardiovascular conditions.',
      'Carry your rescue inhaler during longer outdoor sessions as a precaution.',
      'Shorten outdoor exposure, avoid rush-hour routes, and switch to indoor exercise if symptomatic.',
      'Avoid outdoor exertion, wear a well-fitted N95 if leaving home, and follow your asthma action plan.',
      'Stay inside in a HEPA-filtered room. Watch closely for chest tightness, wheezing, or dizziness.',
      'Dangerous exposure level. Remain strictly indoors and contact healthcare support at early signs of distress.',
    ],
  };

  return {
    general: groups.general[tier],
    children: groups.children[tier],
    seniors: groups.seniors[tier],
    sensitive: groups.sensitive[tier],
  };
}
