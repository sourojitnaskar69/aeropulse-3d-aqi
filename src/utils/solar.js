/**
 * Real-time astronomical Sun sub-point calculator.
 * Given any JS Date (UTC), returns the { lat, lon } on Earth where the Sun is directly overhead.
 * Used to sync the 3D photorealistic Earth's day/night terminator in real time
 * (so when India faces the Sun, India is brightly lit; at night, India shows glowing city lights).
 */
export function getSubsolarPoint(date = new Date()) {
  const rad = Math.PI / 180;
  const startOfYear = Date.UTC(date.getUTCFullYear(), 0, 0);
  const diff = date.getTime() - startOfYear;
  const dayOfYear = Math.floor(diff / 86400000);

  // Fractional year in radians (Spencer 1971) — uses integer dayOfYear + exact UTC hour
  const gamma =
    ((2 * Math.PI) / 365) *
    (dayOfYear - 1 + (date.getUTCHours() - 12 + date.getUTCMinutes() / 60) / 24);

  // Equation of time (minutes)
  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));

  // Solar declination (radians)
  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  const utcMinutes =
    date.getUTCHours() * 60 + date.getUTCMinutes() + date.getUTCSeconds() / 60;
  const trueSolarMinutes = utcMinutes + eqTime;

  // At solar noon (720 min UTC), Sun is over lon 0°. Moves west at 0.25°/min.
  let lon = (720 - trueSolarMinutes) * 0.25;
  while (lon > 180) lon -= 360;
  while (lon < -180) lon += 360;

  return {
    lat: decl / rad,
    lon,
  };
}

/**
 * Converts geographic (lat, lon) in degrees to a 3D unit vector matching Three.js SphereGeometry UV mapping.
 * In Three.js SphereGeometry (radius R):
 *   x = -R * cos(phi) * cos(theta)
 *   y =  R * sin(phi)
 *   z =  R * cos(phi) * sin(theta)
 * where phi = lat in radians, theta = (lon + 180) in radians.
 */
export function latLonToVector3(latDeg, lonDeg, radius = 1) {
  const phi = (latDeg * Math.PI) / 180;
  const theta = ((lonDeg + 180) * Math.PI) / 180;
  const x = -radius * Math.cos(phi) * Math.cos(theta);
  const y = radius * Math.sin(phi);
  const z = radius * Math.cos(phi) * Math.sin(theta);
  return { x, y, z };
}

/**
 * Inverse mapping from a 3D point on the Earth sphere to geographic { lat, lon } in degrees.
 */
export function vector3ToLatLon(x, y, z) {
  const r = Math.sqrt(x * x + y * y + z * z) || 1;
  const lat = (Math.asin(Math.max(-1, Math.min(1, y / r))) * 180) / Math.PI;
  const theta = Math.atan2(z, -x);
  let lon = (theta * 180) / Math.PI - 180;
  while (lon > 180) lon -= 360;
  while (lon < -180) lon += 360;
  return { lat, lon };
}
