import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AIRLINER_ROUTES,
  HIGHWAY_1000KM,
  SHOWROOM_DEFS,
  STADIUM_DEFS,
  buildHollowBuildingWallColliders,
  buildShowroomVehicles,
  computeHighwayKmMarker,
  detectMegaLandmarkRegion,
  findBuildingPlayerIsInside,
  getHighwayPointAtKm,
  sampleHighwayBridgeHeight,
  verifyNoMegaOverlap,
} from './megaWorldLogic';
import { GRAND_RIVER, buildAllTenCitiesLayout } from './transportSystemLogic';

test('all 4 stadiums, 3 showrooms, 10 cities, and river have zero overlap', () => {
  assert.equal(STADIUM_DEFS.length, 4);
  const kinds = new Set(STADIUM_DEFS.map((s) => s.kind));
  assert.deepEqual([...kinds].sort(), ['cricket', 'football', 'running', 'tennis']);
  assert.equal(SHOWROOM_DEFS.length, 3);
  assert.equal(verifyNoMegaOverlap(), true);
});

test('1000 km highway maps smoothly from 0 to 1000 km and bridges the river on both ends', () => {
  const start = getHighwayPointAtKm(0);
  assert.equal(start.x, HIGHWAY_1000KM.minX);
  assert.equal(start.z, HIGHWAY_1000KM.maxZ);
  assert.equal(computeHighwayKmMarker(start.x, start.z), 0);

  const mid = getHighwayPointAtKm(500);
  const kmMid = computeHighwayKmMarker(mid.x, mid.z);
  assert.ok(kmMid !== null && Math.abs(kmMid - 500) < 0.5);

  const northPeak = sampleHighwayBridgeHeight(GRAND_RIVER.centerX, HIGHWAY_1000KM.northBridgeZ);
  const southPeak = sampleHighwayBridgeHeight(GRAND_RIVER.centerX, HIGHWAY_1000KM.southBridgeZ);
  assert.ok(northPeak !== null && northPeak > 5.0);
  assert.ok(southPeak !== null && southPeak > 5.0);
});

test('hollow building colliders allow walking straight through the front gate into every building', () => {
  const layout = buildAllTenCitiesLayout();
  assert.ok(layout.length >= 240);
  const playerRadius = 0.42;

  for (const spec of layout.slice(0, 30)) {
    const walls = buildHollowBuildingWallColliders(spec, 0.55, 4.4);
    assert.equal(walls.length, 5);
    // Walk straight along x = spec.x from outside the gate all the way to center
    const steps = 12;
    for (let s = 0; s <= steps; s++) {
      const z = spec.z + spec.facingDir * (spec.d / 2 + 1.2 - (s / steps) * (spec.d / 2 + 1.2));
      for (const w of walls) {
        const hit =
          spec.x + playerRadius > w.minX &&
          spec.x - playerRadius < w.maxX &&
          z + playerRadius > w.minZ &&
          z - playerRadius < w.maxZ;
        assert.equal(hit, false, `Gate blocked inside ${spec.id} at z=${z}`);
      }
    }
    const inside = findBuildingPlayerIsInside(spec.x, spec.z, layout);
    assert.ok(inside !== null && inside.name === spec.name);
  }
});

test('showrooms carry multiple cars, motorbikes, and bicycles', () => {
  const slots = buildShowroomVehicles();
  const cars = slots.filter((s) => s.category === 'car');
  const bikes = slots.filter((s) => s.category === 'bike');
  const bicycles = slots.filter((s) => s.category === 'bicycle');
  assert.ok(cars.length >= 10);
  assert.ok(bikes.length >= 6);
  assert.ok(bicycles.length >= 6);
  for (const sr of SHOWROOM_DEFS) {
    assert.equal(detectMegaLandmarkRegion(sr.centerX, sr.centerZ), sr.name);
  }
});

test('giant passenger airliners fly high with passengers inside above all city landmarks', () => {
  assert.ok(AIRLINER_ROUTES.length >= 3);
  for (const rt of AIRLINER_ROUTES) {
    assert.ok(rt.altitude >= 65);
    assert.ok(rt.passengerCount >= 20);
    assert.ok(rt.waypoints.length >= 4);
  }
});
