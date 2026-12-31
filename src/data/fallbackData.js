import { calculateAQI } from '../utils/aqi.js';

const CITY_PROFILES = {
  'kolkata-in': {
    pm2_5: 68, pm10: 122, ozone: 74, nitrogen_dioxide: 46, sulphur_dioxide: 16, carbon_monoxide: 760,
    dust: 24, uv_index: 5.2, europe_aqi: 78,
    temp: 26.4, feels: 27.6, humidity: 72, wind: 7.4, windDir: 65, pressure: 1015, code: 2,
  },
  'delhi-in': {
    pm2_5: 148, pm10: 268, ozone: 62, nitrogen_dioxide: 78, sulphur_dioxide: 24, carbon_monoxide: 1420,
    dust: 52, uv_index: 4.5, europe_aqi: 118,
    temp: 19.2, feels: 19.8, humidity: 64, wind: 5.1, windDir: 310, pressure: 1017, code: 45,
  },
  'mumbai-in': {
    pm2_5: 44, pm10: 96, ozone: 84, nitrogen_dioxide: 39, sulphur_dioxide: 14, carbon_monoxide: 620,
    dust: 20, uv_index: 6.4, europe_aqi: 61,
    temp: 28.8, feels: 31.2, humidity: 68, wind: 13.8, windDir: 285, pressure: 1013, code: 1,
  },
  'bengaluru-in': {
    pm2_5: 22, pm10: 46, ozone: 78, nitrogen_dioxide: 28, sulphur_dioxide: 8, carbon_monoxide: 410,
    dust: 9, uv_index: 7.1, europe_aqi: 40,
    temp: 24.5, feels: 24.1, humidity: 58, wind: 11.2, windDir: 110, pressure: 1014, code: 2,
  },
  'london-gb': {
    pm2_5: 11, pm10: 19, ozone: 56, nitrogen_dioxide: 29, sulphur_dioxide: 5, carbon_monoxide: 260,
    dust: 3, uv_index: 1.4, europe_aqi: 28,
    temp: 9.8, feels: 7.5, humidity: 79, wind: 18.5, windDir: 240, pressure: 1009, code: 3,
  },
  'newyork-us': {
    pm2_5: 14, pm10: 24, ozone: 60, nitrogen_dioxide: 34, sulphur_dioxide: 6, carbon_monoxide: 310,
    dust: 4, uv_index: 2.3, europe_aqi: 33,
    temp: 7.2, feels: 4.1, humidity: 61, wind: 16.2, windDir: 300, pressure: 1020, code: 1,
  },
  'tokyo-jp': {
    pm2_5: 16, pm10: 28, ozone: 72, nitrogen_dioxide: 31, sulphur_dioxide: 7, carbon_monoxide: 295,
    dust: 6, uv_index: 3.1, europe_aqi: 37,
    temp: 11.4, feels: 9.9, humidity: 54, wind: 12.1, windDir: 20, pressure: 1021, code: 0,
  },
  'sydney-au': {
    pm2_5: 6.5, pm10: 14, ozone: 48, nitrogen_dioxide: 12, sulphur_dioxide: 3, carbon_monoxide: 180,
    dust: 4, uv_index: 8.6, europe_aqi: 21,
    temp: 25.1, feels: 25.3, humidity: 62, wind: 19.4, windDir: 150, pressure: 1016, code: 1,
  },
};

function waveFactor(hour, phase = 0) {
  return 1 + 0.22 * Math.sin(((hour - 7) / 24) * Math.PI * 2 + phase) + 0.1 * Math.cos((hour / 12) * Math.PI * 2);
}

function ozoneWave(hour) {
  // Peaks in mid-afternoon
  return Math.max(0.45, 0.78 + 0.45 * Math.sin(((hour - 8) / 24) * Math.PI * 2));
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function toLocalIso(dateObj) {
  return `${dateObj.getFullYear()}-${pad2(dateObj.getMonth() + 1)}-${pad2(dateObj.getDate())}T${pad2(dateObj.getHours())}:00`;
}

export function buildFallbackPayload(city) {
  const base = CITY_PROFILES[city?.id] || CITY_PROFILES['kolkata-in'];
  const now = new Date();
  now.setMinutes(0, 0, 0);

  const hourly = [];
  // 24h past + 120h forecast = 144 entries
  for (let offset = -24; offset < 120; offset += 1) {
    const dt = new Date(now.getTime() + offset * 3600 * 1000);
    const h = dt.getHours();
    const dayDrift = 1 + 0.14 * Math.sin(offset / 31);
    const pm2_5 = Math.max(2, Number((base.pm2_5 * waveFactor(h, 0.2) * dayDrift).toFixed(1)));
    const pm10 = Math.max(4, Number((base.pm10 * waveFactor(h, 0.35) * dayDrift).toFixed(1)));
    const ozone = Math.max(12, Number((base.ozone * ozoneWave(h) * (0.94 + 0.08 * Math.cos(offset / 27))).toFixed(1)));
    const nitrogen_dioxide = Math.max(3, Number((base.nitrogen_dioxide * waveFactor(h, -0.4) * dayDrift).toFixed(1)));
    const sulphur_dioxide = Math.max(1, Number((base.sulphur_dioxide * (0.9 + 0.15 * Math.sin(h / 4))).toFixed(1)));
    const carbon_monoxide = Math.max(80, Math.round(base.carbon_monoxide * waveFactor(h, -0.25) * dayDrift));
    const uv_index = h >= 7 && h <= 17 ? Number((base.uv_index * Math.sin(((h - 6) / 12) * Math.PI)).toFixed(1)) : 0;

    const readings = { pm2_5, pm10, ozone, nitrogen_dioxide, sulphur_dioxide, carbon_monoxide };
    const usAqiCalc = calculateAQI(readings, 'us').value;

    hourly.push({
      time: toLocalIso(dt),
      pm2_5,
      pm10,
      ozone,
      nitrogen_dioxide,
      sulphur_dioxide,
      carbon_monoxide,
      uv_index,
      api_us_aqi: usAqiCalc,
    });
  }

  const currentHourEntry = hourly[24] || hourly[0];
  return {
    city,
    isFallback: true,
    fetchedAt: new Date().toISOString(),
    observationTime: currentHourEntry.time,
    timezone: city?.timezone || 'auto',
    current: {
      pm2_5: base.pm2_5,
      pm10: base.pm10,
      ozone: base.ozone,
      nitrogen_dioxide: base.nitrogen_dioxide,
      sulphur_dioxide: base.sulphur_dioxide,
      carbon_monoxide: base.carbon_monoxide,
      dust: base.dust,
      uv_index: base.uv_index,
      api_us_aqi: calculateAQI(base, 'us').value,
      european_aqi: base.europe_aqi,
    },
    weather: {
      temperature_2m: base.temp,
      apparent_temperature: base.feels,
      relative_humidity_2m: base.humidity,
      wind_speed_10m: base.wind,
      wind_direction_10m: base.windDir,
      pressure_msl: base.pressure,
      weather_code: base.code,
      is_day: now.getHours() >= 6 && now.getHours() < 18 ? 1 : 0,
    },
    hourly,
  };
}
