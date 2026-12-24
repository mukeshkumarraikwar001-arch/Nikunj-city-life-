import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CARGO_CONTRACTS,
  EXPANDED_WORLD_BOUNDS,
  FLEET_TRUCKS,
  GRAND_BRIDGE,
  LONG_RAILWAY,
  TEN_NEW_CITIES,
  advanceRoutePoint,
  buildAllTenCitiesLayout,
  buildTruckRoutes,
  computeDeliveryPayout,
  computeFleetIncomePerTick,
  createInitialTransportState,
  detectNewCityRegion,
  getTruckSpeedMultiplier,
  resolveTruckHumanCollision,
  sampleBridgeHeight,
  verifyNoBuildingOverlap,
} from './transportSystemLogic';

test('all 10 new cities exist, are uniquely named, and fit strictly inside expanded bounds', () => {
  assert.equal(TEN_NEW_CITIES.length, 10);
  const names = new Set(TEN_NEW_CITIES.map((c) => c.name));
  assert.equal(names.size, 10);
  for (const c of TEN_NEW_CITIES) {
    assert.ok(c.centerX + c.width / 2 < EXPANDED_WORLD_BOUNDS);
    assert.ok(Math.abs(c.centerZ) + c.depth / 2 < EXPANDED_WORLD_BOUNDS);
  }
});

test('all 10 cities line-wise markets & houses have zero overlaps and align cleanly in rows', () => {
  const layout = buildAllTenCitiesLayout();
  assert.ok(layout.length >= 200, `Expected rich 10-city layout, got ${layout.length}`);
  assert.equal(verifyNoBuildingOverlap(layout), true, 'Buildings must never overlap');

  // Verify every city has strictly aligned Z rows
  for (const city of TEN_NEW_CITIES) {
    const cityBuildings = layout.filter((b) => b.cityId === city.id && b.kind !== 'warehouse' && b.kind !== 'office');
    const uniqueZs = new Set(cityBuildings.map((b) => b.z));
    assert.equal(uniqueZs.size, 4, `${city.name} must arrange markets & houses into 4 crisp straight rows`);
  }
});

test('Grand Long Suspension Bridge provides continuous raised deck profile and Long Railway Station spans 260m', () => {
  const west = sampleBridgeHeight(GRAND_BRIDGE.startX + 1, 0);
  const mid = sampleBridgeHeight((GRAND_BRIDGE.startX + GRAND_BRIDGE.endX) / 2, 0);
  const east = sampleBridgeHeight(GRAND_BRIDGE.endX - 1, 0);
  assert.ok(west !== null && mid !== null && east !== null);
  assert.ok(mid > west + 5 && mid > east + 5, 'Bridge deck should arch smoothly above the river');
  assert.equal(sampleBridgeHeight(GRAND_BRIDGE.startX - 5, 0), null);
  assert.equal(LONG_RAILWAY.stationLength, 260);
  assert.ok(LONG_RAILWAY.trackEndX - LONG_RAILWAY.trackStartX >= 900);
});

test('continuous truck routes wrap cleanly and compute valid heading angles', () => {
  const routes = buildTruckRoutes();
  assert.ok(routes.length >= 10);
  for (const r of routes) {
    const next = advanceRoutePoint(r.waypoints, 0, 0.98, r.speed, 0.5);
    assert.ok(Number.isFinite(next.x) && Number.isFinite(next.z) && Number.isFinite(next.yaw));
    assert.ok(next.segmentIndex >= 0 && next.segmentIndex < r.waypoints.length);
  }
});

test('solid truck-to-human collision kills on front impact and pushes human strictly outside truck hull', () => {
  const truck = { x: 585, z: -150, yaw: Math.PI / 2, halfWidth: 1.55, halfLength: 6.25, speed: 15 };
  // Human standing directly in front of the cab bumper (yaw=PI/2 => forward is +X)
  const hit = resolveTruckHumanCollision(truck, 589.2, -150, 0.42);
  assert.equal(hit.collided, true);
  assert.equal(hit.lethal, true);
  // Must push human strictly outside the truck front (+X > truck.x + halfLength + radius)
  assert.ok(hit.pushX >= truck.x + truck.halfLength + 0.42, 'Human must never clip/teleport inside truck');
  assert.ok(hit.knockVx > 5 && hit.knockVy > 2, 'Front impact must impart knockback launch arc');

  // Slow parked truck pushes human safely outside WITHOUT killing them
  const parked = { ...truck, speed: 0 };
  const bump = resolveTruckHumanCollision(parked, 585, -148.6, 0.42);
  assert.equal(bump.collided, true);
  assert.equal(bump.lethal, false);
  assert.ok(Math.abs(bump.pushZ - parked.z) >= parked.halfWidth + 0.42);

  // Far pedestrian does not collide
  const miss = resolveTruckHumanCollision(truck, 620, -150, 0.42);
  assert.equal(miss.collided, false);
});

test('transport business payout, fleet income, speed upgrades, and region detection work accurately', () => {
  const state = createInitialTransportState();
  const job = CARGO_CONTRACTS[0];
  const basePay = computeDeliveryPayout(job, state, job.timeLimitSec);
  assert.equal(basePay, job.basePayout + job.urgencyBonus);

  state.cargoLevel = 2;
  const upgradedPay = computeDeliveryPayout(job, state, job.timeLimitSec);
  assert.equal(upgradedPay, Math.round((job.basePayout + job.urgencyBonus) * 1.5));

  const fleetIds = [FLEET_TRUCKS[0].id, FLEET_TRUCKS[1].id];
  assert.equal(computeFleetIncomePerTick(fleetIds), FLEET_TRUCKS[0].incomePerTick + FLEET_TRUCKS[1].incomePerTick);
  assert.ok(getTruckSpeedMultiplier(3) > getTruckSpeedMultiplier(0));

  assert.equal(detectNewCityRegion(395, 0), 'Nikunj Grand Suspension Bridge');
  assert.equal(detectNewCityRegion(600, -42), 'Long Grand Railway Junction');
  assert.ok(detectNewCityRegion(585, -150)?.includes('Transport Nagar'));
});
