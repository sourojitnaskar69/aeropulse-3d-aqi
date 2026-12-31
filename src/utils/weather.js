const WMO_LABELS = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Rime fog',
  51: 'Light drizzle',
  53: 'Drizzle',
  55: 'Dense drizzle',
  61: 'Light rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  71: 'Light snow',
  73: 'Snow',
  75: 'Heavy snow',
  80: 'Rain showers',
  81: 'Heavy showers',
  82: 'Violent showers',
  95: 'Thunderstorm',
  96: 'Storm & hail',
  99: 'Severe storm',
};

export function describeWeatherCode(code) {
  return WMO_LABELS[code] || 'Variable conditions';
}

export function windDirectionLabel(deg) {
  if (deg === null || deg === undefined || Number.isNaN(Number(deg))) return '—';
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round(((Number(deg) % 360) + 360) % 360 / 45) % 8;
  return dirs[idx];
}

export function formatPollutantValue(key, value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  const num = Number(value);
  if (key === 'carbon_monoxide') {
    return num >= 100 ? Math.round(num).toLocaleString() : num.toFixed(1);
  }
  return num >= 100 ? Math.round(num).toString() : num.toFixed(1);
}

export function formatHourLabel(isoString) {
  if (!isoString) return '';
  const [, timePart = '00:00'] = isoString.split('T');
  const [hStr] = timePart.split(':');
  const h = parseInt(hStr, 10);
  if (Number.isNaN(h)) return timePart;
  if (h === 0) return '12 AM';
  if (h === 12) return '12 PM';
  return h < 12 ? `${h} AM` : `${h - 12} PM`;
}

export function formatDayLabel(dateKey, index = 0) {
  if (index === 0) return 'Today';
  if (index === 1) return 'Tomorrow';
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export function formatCoordinates(lat, lon) {
  const latStr = `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? 'N' : 'S'}`;
  const lonStr = `${Math.abs(lon).toFixed(2)}°${lon >= 0 ? 'E' : 'W'}`;
  return `${latStr}, ${lonStr}`;
}

export function formatTemperature(celsius, unit = 'c') {
  if (celsius === null || celsius === undefined || Number.isNaN(Number(celsius))) return '—';
  const val = Number(celsius);
  if (unit === 'f') {
    return `${Math.round((val * 9) / 5 + 32)}°F`;
  }
  return `${Math.round(val)}°C`;
}

export function formatFullTimestamp(isoString) {
  if (!isoString) return 'Live reading';
  const dt = new Date(isoString);
  if (Number.isNaN(dt.getTime())) {
    return isoString.replace('T', ' ').slice(0, 16);
  }
  return dt.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatShortWeekday(dateKey, index = 0) {
  if (index === 0) return 'Today';
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', { weekday: 'long' });
}
