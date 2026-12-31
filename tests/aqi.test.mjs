import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateAQI,
  calculateSubIndex,
  getCategory,
  getSeverityLevel,
  pm25ToCigarettes,
  whoPm25Ratio,
} from '../src/utils/aqi.js';

test('US EPA 2024 PM2.5 breakpoints', () => {
  assert.equal(calculateSubIndex('pm2_5', 0, 'us'), 0);
  assert.equal(calculateSubIndex('pm2_5', 9.0, 'us'), 50);
  assert.equal(calculateSubIndex('pm2_5', 35.4, 'us'), 100);
  assert.equal(calculateSubIndex('pm2_5', 55.4, 'us'), 150);
  assert.equal(calculateSubIndex('pm2_5', 125.4, 'us'), 200);
  assert.equal(calculateSubIndex('pm2_5', 225.4, 'us'), 300);
  assert.equal(calculateSubIndex('pm2_5', 325.4, 'us'), 500);
  assert.equal(calculateSubIndex('pm2_5', 500, 'us'), 500);
});

test('Indian CPCB NAQI PM2.5 and PM10 breakpoints', () => {
  assert.equal(calculateSubIndex('pm2_5', 30, 'in'), 50);
  assert.equal(calculateSubIndex('pm2_5', 60, 'in'), 100);
  assert.equal(calculateSubIndex('pm2_5', 90, 'in'), 200);
  assert.equal(calculateSubIndex('pm2_5', 120, 'in'), 300);
  assert.equal(calculateSubIndex('pm2_5', 250, 'in'), 400);
  assert.equal(calculateSubIndex('pm10', 100, 'in'), 100);
  assert.equal(calculateSubIndex('pm10', 250, 'in'), 200);
});

test('Dominant pollutant and category switching between US and IN standards', () => {
  const sample = {
    pm2_5: 80,
    pm10: 130,
    ozone: 70,
    nitrogen_dioxide: 45,
    sulphur_dioxide: 12,
    carbon_monoxide: 600,
  };
  const us = calculateAQI(sample, 'us');
  const ind = calculateAQI(sample, 'in');

  assert.equal(us.dominantKey, 'pm2_5');
  assert.equal(us.category.label, 'Unhealthy');
  assert.ok(us.value >= 165 && us.value <= 175);

  assert.equal(ind.dominantKey, 'pm2_5');
  assert.equal(ind.category.label, 'Moderate');
  assert.ok(ind.value >= 160 && ind.value <= 175);

  assert.equal(getCategory(75, 'in').label, 'Satisfactory');
  assert.equal(getCategory(75, 'us').label, 'Moderate');
});

test('No NaN gaps across boundary concentrations', () => {
  for (let v = 0; v <= 350; v += 0.37) {
    const u = calculateSubIndex('pm2_5', v, 'us');
    const i = calculateSubIndex('pm2_5', v, 'in');
    assert.ok(Number.isInteger(u) && u >= 0 && u <= 500, `US invalid for ${v}: ${u}`);
    assert.ok(Number.isInteger(i) && i >= 0 && i <= 500, `IN invalid for ${v}: ${i}`);
  }
});

test('WHO ratio and cigarette equivalence helpers', () => {
  assert.equal(pm25ToCigarettes(22), 1);
  assert.equal(pm25ToCigarettes(66), 3);
  assert.equal(whoPm25Ratio(45), 3);
});

test('1-5 severity level mapping covers all categories cleanly', () => {
  assert.equal(getSeverityLevel(25, 'us'), 1);
  assert.equal(getSeverityLevel(75, 'us'), 2);
  assert.equal(getSeverityLevel(125, 'in'), 3);
  assert.equal(getSeverityLevel(250, 'in'), 4);
  assert.equal(getSeverityLevel(340, 'in'), 5);
  assert.equal(getSeverityLevel(450, 'us'), 5);
});
