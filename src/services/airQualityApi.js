import { buildFallbackPayload } from '../data/fallbackData.js';

const AQ_BASE = 'https://air-quality-api.open-meteo.com/v1/air-quality';
const WX_BASE = 'https://api.open-meteo.com/v1/forecast';
const GEO_BASE = 'https://geocoding-api.open-meteo.com/v1/search';
const REV_GEO_BASE = 'https://api.bigdatacloud.net/data/reverse-geocode-client';

async function fetchJsonWithTimeout(url, timeoutMs = 9000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function searchCities(query) {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];
  const url = `${GEO_BASE}?name=${encodeURIComponent(trimmed)}&count=6&language=en&format=json`;
  const data = await fetchJsonWithTimeout(url, 6500);
  if (!Array.isArray(data?.results)) return [];
  return data.results
    .filter(
      (r) =>
        typeof r?.name === 'string' &&
        Number.isFinite(Number(r?.latitude)) &&
        Number.isFinite(Number(r?.longitude))
    )
    .map((r) => ({
      id: `geo-${String(r.id ?? `${r.latitude}-${r.longitude}`)}`,
      name: r.name,
      region: typeof r.admin1 === 'string' ? r.admin1 : typeof r.admin2 === 'string' ? r.admin2 : '',
      country: typeof r.country === 'string' ? r.country : '',
      countryCode: typeof r.country_code === 'string' ? r.country_code : '',
      latitude: Math.max(-90, Math.min(90, Number(r.latitude))),
      longitude: Math.max(-180, Math.min(180, Number(r.longitude))),
      timezone: typeof r.timezone === 'string' ? r.timezone : 'auto',
    }));
}

export async function reverseGeocode(lat, lon) {
  const safeLat = Number.isFinite(Number(lat)) ? Math.max(-90, Math.min(90, Number(lat))) : 0;
  const safeLon = Number.isFinite(Number(lon)) ? Math.max(-180, Math.min(180, Number(lon))) : 0;
  try {
    const url = `${REV_GEO_BASE}?latitude=${encodeURIComponent(safeLat)}&longitude=${encodeURIComponent(safeLon)}&localityLanguage=en`;
    const data = await fetchJsonWithTimeout(url, 5000);
    const city = String(data?.city || data?.locality || data?.principalSubdivision || 'Your Location');
    return {
      id: `loc-${safeLat.toFixed(2)}-${safeLon.toFixed(2)}`,
      name: city,
      region: typeof data?.principalSubdivision === 'string' ? data.principalSubdivision : '',
      country: typeof data?.countryName === 'string' ? data.countryName : '',
      countryCode: typeof data?.countryCode === 'string' ? data.countryCode : '',
      latitude: safeLat,
      longitude: safeLon,
      timezone: 'auto',
    };
  } catch {
    return {
      id: `loc-${safeLat.toFixed(2)}-${safeLon.toFixed(2)}`,
      name: 'Current Location',
      region: `${safeLat.toFixed(2)}°, ${safeLon.toFixed(2)}°`,
      country: '',
      countryCode: '',
      latitude: safeLat,
      longitude: safeLon,
      timezone: 'auto',
    };
  }
}

export async function fetchCityAirQuality(city) {
  const { latitude, longitude } = city;
  const aqUrl =
    `${AQ_BASE}?latitude=${encodeURIComponent(latitude)}&longitude=${encodeURIComponent(longitude)}` +
    '&current=us_aqi,european_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,uv_index,dust' +
    '&hourly=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,us_aqi,uv_index' +
    '&past_days=1&forecast_days=5&timezone=auto';

  const wxUrl =
    `${WX_BASE}?latitude=${encodeURIComponent(latitude)}&longitude=${encodeURIComponent(longitude)}` +
    '&current=temperature_2m,relative_humidity_2m,apparent_temperature,pressure_msl,wind_speed_10m,wind_direction_10m,weather_code,is_day' +
    '&timezone=auto';

  try {
    const fetchWeatherWithRetry = async () => {
      try {
        return await fetchJsonWithTimeout(wxUrl, 10000);
      } catch {
        return await fetchJsonWithTimeout(wxUrl, 10000).catch(() => null);
      }
    };

    const [aqData, wxResult] = await Promise.all([
      fetchJsonWithTimeout(aqUrl, 9000),
      fetchWeatherWithRetry(),
    ]);

    const rawTimes = Array.isArray(aqData?.hourly?.time) ? aqData.hourly.time : [];
    const hourly = rawTimes
      .map((time, idx) =>
        typeof time === 'string'
          ? {
              time,
              pm2_5: aqData.hourly.pm2_5?.[idx] ?? null,
              pm10: aqData.hourly.pm10?.[idx] ?? null,
              ozone: aqData.hourly.ozone?.[idx] ?? null,
              nitrogen_dioxide: aqData.hourly.nitrogen_dioxide?.[idx] ?? null,
              sulphur_dioxide: aqData.hourly.sulphur_dioxide?.[idx] ?? null,
              carbon_monoxide: aqData.hourly.carbon_monoxide?.[idx] ?? null,
              uv_index: aqData.hourly.uv_index?.[idx] ?? null,
              api_us_aqi: aqData.hourly.us_aqi?.[idx] ?? null,
            }
          : null
      )
      .filter(Boolean);

    return {
      city,
      isFallback: false,
      fetchedAt: new Date().toISOString(),
      observationTime: typeof aqData?.current?.time === 'string' ? aqData.current.time : new Date().toISOString(),
      timezone: aqData?.timezone || city.timezone || 'auto',
      current: {
        pm2_5: aqData?.current?.pm2_5 ?? null,
        pm10: aqData?.current?.pm10 ?? null,
        ozone: aqData?.current?.ozone ?? null,
        nitrogen_dioxide: aqData?.current?.nitrogen_dioxide ?? null,
        sulphur_dioxide: aqData?.current?.sulphur_dioxide ?? null,
        carbon_monoxide: aqData?.current?.carbon_monoxide ?? null,
        dust: aqData?.current?.dust ?? null,
        uv_index: aqData?.current?.uv_index ?? null,
        api_us_aqi: aqData?.current?.us_aqi ?? null,
        european_aqi: aqData?.current?.european_aqi ?? null,
      },
      weather: wxResult?.current || null,
      hourly,
    };
  } catch {
    return buildFallbackPayload(city);
  }
}

export async function fetchQuickAqiSnapshot(cities) {
  if (!cities?.length) return {};
  const lats = cities.map((c) => c.latitude).join(',');
  const lons = cities.map((c) => c.longitude).join(',');
  const url =
    `${AQ_BASE}?latitude=${encodeURIComponent(lats)}&longitude=${encodeURIComponent(lons)}` +
    '&current=us_aqi,pm2_5,pm10,ozone,nitrogen_dioxide,sulphur_dioxide,carbon_monoxide&timezone=auto';

  try {
    const res = await fetchJsonWithTimeout(url, 8000);
    const list = Array.isArray(res) ? res : [res];
    const map = {};
    cities.forEach((city, idx) => {
      const item = list[idx]?.current;
      if (item) {
        map[city.id] = {
          pm2_5: item.pm2_5,
          pm10: item.pm10,
          ozone: item.ozone,
          nitrogen_dioxide: item.nitrogen_dioxide,
          sulphur_dioxide: item.sulphur_dioxide,
          carbon_monoxide: item.carbon_monoxide,
          api_us_aqi: item.us_aqi,
          isFallback: false,
        };
      }
    });
    return map;
  } catch {
    const map = {};
    cities.forEach((city) => {
      const fb = buildFallbackPayload(city);
      map[city.id] = { ...fb.current, isFallback: true };
    });
    return map;
  }
}
