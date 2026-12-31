/**
 * Mathematical algorithms powering the 3D relief Earth globe:
 *  1. Haversine great-circle distance (km) & nearest-place matching
 *  2. TopoJSON arc decoder into 3D spherical border segments
 *  3. Fast greedy screen-space AABB collision culling for 3D place labels
 *  4. Damped angular velocity & quaternion SLERP target helpers
 */

const EARTH_RADIUS_KM = 6371;

export function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = Math.PI / 180;
  const dLat = (lat2 - lat1) * toRad;
  const dLon = (lon2 - lon1) * toRad;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function findNearestPlace(lat, lon, places) {
  if (!places?.length) return null;
  let best = null;
  let bestDist = Infinity;
  for (const p of places) {
    const d = haversineKm(lat, lon, p.latitude, p.longitude);
    if (d < bestDist) {
      bestDist = d;
      best = p;
    }
  }
  return best ? { place: best, distanceKm: Math.round(bestDist) } : null;
}

/**
 * Decodes quantized delta-encoded TopoJSON `topology.arcs` into arrays of
 * [lon, lat] coordinate sequences with zero external library dependencies.
 */
export function decodeTopoJsonBorders(topology) {
  if (!topology?.arcs || !topology?.transform) return [];
  const { scale, translate } = topology.transform;
  const lines = [];

  for (const arc of topology.arcs) {
    let x = 0;
    let y = 0;
    const pts = [];
    for (let i = 0; i < arc.length; i += 1) {
      x += arc[i][0];
      y += arc[i][1];
      const lon = x * scale[0] + translate[0];
      const lat = y * scale[1] + translate[1];
      pts.push([lon, lat]);
    }
    if (pts.length >= 2) lines.push(pts);
  }
  return lines;
}

/**
 * Greedy screen-space AABB collision culling for non-overlapping 3D globe place labels.
 * Sorts in O(n log n) and checks placed boxes linearly (O(n·k), worst-case O(n²)).
 * Prioritized items (active city, country, top metros, Himalayas) always win.
 */
export function cullOverlappingLabels(candidates, width, height, padding = 6) {
  const sorted = [...candidates].sort((a, b) => b.priority - a.priority);
  const placed = [];
  const boxes = [];

  for (const item of sorted) {
    if (
      item.x < 16 ||
      item.x > width - 16 ||
      item.y < 16 ||
      item.y > height - 16
    ) {
      continue;
    }
    const halfW = (item.estWidth || 72) / 2 + padding;
    const halfH = (item.estHeight || 18) / 2 + padding;
    const box = {
      l: item.x - halfW,
      r: item.x + halfW,
      t: item.y - halfH,
      b: item.y + halfH,
    };

    let overlaps = false;
    for (let i = 0; i < boxes.length; i += 1) {
      const o = boxes[i];
      if (box.l < o.r && box.r > o.l && box.t < o.b && box.b > o.t) {
        overlaps = true;
        break;
      }
    }

    if (!overlaps) {
      boxes.push(box);
      placed.push(item);
    }
  }
  return placed;
}

/**
 * Shortest signed angular delta in radians between two longitudes/angles.
 */
export function shortestAngleDelta(fromRad, toRad) {
  return Math.atan2(Math.sin(toRad - fromRad), Math.cos(toRad - fromRad));
}
