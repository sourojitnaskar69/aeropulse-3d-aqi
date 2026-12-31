import assert from 'node:assert/strict';
import test from 'node:test';
import {
  cullOverlappingLabels,
  decodeTopoJsonBorders,
  findNearestPlace,
  haversineKm,
  shortestAngleDelta,
} from '../src/utils/globeMath.js';

test('Haversine distance matches real-world Kolkata to New Delhi (~1305 km)', () => {
  const d = haversineKm(22.5726, 88.3639, 28.6139, 77.209);
  assert.ok(d > 1280 && d < 1330, `Unexpected distance: ${d}`);
});

test('findNearestPlace locates closest city accurately', () => {
  const cities = [
    { name: 'Kolkata', latitude: 22.5726, longitude: 88.3639 },
    { name: 'Mumbai', latitude: 19.076, longitude: 72.8777 },
  ];
  const near = findNearestPlace(22.7, 88.4, cities);
  assert.equal(near.place.name, 'Kolkata');
  assert.ok(near.distanceKm < 25);
});

test('Greedy AABB culling keeps higher-priority label on collision', () => {
  const kept = cullOverlappingLabels(
    [
      { id: 'low', x: 200, y: 200, priority: 40, estWidth: 80, estHeight: 20 },
      { id: 'high', x: 205, y: 202, priority: 95, estWidth: 80, estHeight: 20 },
      { id: 'far', x: 420, y: 200, priority: 30, estWidth: 80, estHeight: 20 },
    ],
    800,
    500
  );
  const ids = kept.map((k) => k.id).sort();
  assert.deepEqual(ids, ['far', 'high']);
});

test('TopoJSON arc decoder converts delta-encoded arcs to lon/lat', () => {
  const decoded = decodeTopoJsonBorders({
    transform: { scale: [1, 1], translate: [0, 0] },
    arcs: [
      [
        [70, 20],
        [5, 2],
        [3, -1],
      ],
    ],
  });
  assert.deepEqual(decoded, [
    [
      [70, 20],
      [75, 22],
      [78, 21],
    ],
  ]);
});

test('shortestAngleDelta wraps cleanly across ±π', () => {
  const delta = shortestAngleDelta(Math.PI - 0.1, -Math.PI + 0.1);
  assert.ok(Math.abs(delta - 0.2) < 1e-6, `Expected ~0.2, got ${delta}`);
});
