import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_TWENTY_CITIES,
  BORDER_REGIONS,
  EMPIRE_VEHICLES,
  EXTRA_TEN_CITIES,
  MILITARY_BASE,
  NIKUNJ_TOWER,
  PATROL_MISSIONS,
  POLICE_HQ,
  detectEmpireRegion,
  verifyNoEmpireOverlap,
} from './empireWorldLogic';

test('world contains 20 unique non-overlapping planned cities plus stadiums and showrooms', () => {
  assert.equal(ALL_TWENTY_CITIES.length, 20);
  assert.equal(EXTRA_TEN_CITIES.length, 10);
  const ids = new Set(ALL_TWENTY_CITIES.map((c) => c.id));
  assert.equal(ids.size, 20);
  assert.equal(verifyNoEmpireOverlap(), true);
});

test('NIKUNJ CITY skyscraper stands at least 200m tall with LED banner text', () => {
  assert.ok(NIKUNJ_TOWER.height >= 200);
  assert.equal(NIKUNJ_TOWER.bannerText, 'NIKUNJ CITY');
  assert.equal(detectEmpireRegion(NIKUNJ_TOWER.x, NIKUNJ_TOWER.z), 'NIKUNJ CITY TOWER (240m)');
});

test('Police HQ has rooftop helipad and Military Base + 4 fictional borders exist', () => {
  assert.ok(POLICE_HQ.helipadY >= 20);
  assert.equal(detectEmpireRegion(POLICE_HQ.x, POLICE_HQ.z), POLICE_HQ.name);
  assert.equal(detectEmpireRegion(MILITARY_BASE.x, MILITARY_BASE.z), MILITARY_BASE.name);
  assert.equal(BORDER_REGIONS.length, 4);
  assert.equal(PATROL_MISSIONS.length, 4);
  for (const b of BORDER_REGIONS) {
    assert.ok(b.faction.includes('Fictional'));
  }
});

test('luxury and heavy vehicle lineup includes G-Wagon, BMW, Lamborghini, Ferrari, Rolls-Royce, Bus, JCB, Bicycle, and Helicopter', () => {
  const names = EMPIRE_VEHICLES.map((v) => v.name.toLowerCase());
  for (const required of ['g-wagon', 'bmw', 'lamborghini', 'ferrari', 'rolls-royce', 'bus', 'jcb', 'bicycle', 'heli']) {
    assert.ok(names.some((n) => n.includes(required)), `Missing vehicle: ${required}`);
  }
});
