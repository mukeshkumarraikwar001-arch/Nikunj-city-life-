import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_FIFTY_TWO_CITIES,
  DIFFICULTY_REWARDS_INR,
  HIGHWAY_COIN_ROUTES,
  MEGA_32_EXTRA_CITIES,
  ROADSIDE_STATIONS,
  RUPEE_BUSINESSES,
  SHOPKEEPER_MISSIONS,
  SHOPKEEPER_NPCS,
  buildHighwayCoinSpawns,
  formatINR,
  isInsideAnyCityLimits,
  isInsideMainCity,
  verifyNoFiftyTwoCityOverlap,
} from './infiniteWorldLogic';

test('world contains at least 50 unique non-overlapping cities including mega cities', () => {
  assert.ok(ALL_FIFTY_TWO_CITIES.length >= 50, `Expected >=50 cities, got ${ALL_FIFTY_TWO_CITIES.length}`);
  const ids = new Set(ALL_FIFTY_TWO_CITIES.map((c) => c.id));
  assert.equal(ids.size, ALL_FIFTY_TWO_CITIES.length);
  const megaCount = MEGA_32_EXTRA_CITIES.filter((c) => c.isMegaCity).length;
  assert.ok(megaCount >= 10, `Expected >=10 mega cities, got ${megaCount}`);
  assert.equal(verifyNoFiftyTwoCityOverlap(), true, 'All 52 cities must not overlap each other or the river');
});

test('highway coins strictly never spawn inside main city or any city boundary', () => {
  const spawns = buildHighwayCoinSpawns();
  assert.ok(spawns.length >= 40, `Expected >=40 highway coins, got ${spawns.length}`);
  for (const c of spawns) {
    assert.equal(isInsideMainCity(c.x, c.z), false, `Coin spawned inside main city at (${c.x}, ${c.z})`);
    if (c.y < 10) {
      assert.equal(
        isInsideAnyCityLimits(c.x, c.z, 12),
        false,
        `Road coin spawned inside city boundary at (${c.x}, ${c.z})`
      );
    }
  }
  assert.ok(HIGHWAY_COIN_ROUTES.length >= 5);
  assert.ok(ROADSIDE_STATIONS.length >= 6);
});

test('shopkeeper mission system covers all 8 mission types and exact ₹1L-₹20L reward tiers', () => {
  assert.equal(DIFFICULTY_REWARDS_INR.easy, 100_000);
  assert.equal(DIFFICULTY_REWARDS_INR.medium, 200_000);
  assert.equal(DIFFICULTY_REWARDS_INR.hard, 500_000);
  assert.equal(DIFFICULTY_REWARDS_INR.special, 1_000_000);
  assert.equal(DIFFICULTY_REWARDS_INR.international, 2_000_000);

  const types = new Set(SHOPKEEPER_MISSIONS.map((m) => m.type));
  assert.equal(types.size, 8, `Expected all 8 mission types, got ${[...types].join(', ')}`);

  const diffs = new Set(SHOPKEEPER_MISSIONS.map((m) => m.difficulty));
  assert.equal(diffs.size, 5, 'Expected all 5 difficulty tiers');

  const skIds = new Set(SHOPKEEPER_NPCS.map((s) => s.id));
  for (const m of SHOPKEEPER_MISSIONS) {
    assert.ok(skIds.has(m.shopkeeperId), `Unknown shopkeeper ${m.shopkeeperId}`);
    assert.equal(m.rewardInr, DIFFICULTY_REWARDS_INR[m.difficulty]);
  }
});

test('INR currency formatting and rupee businesses work accurately', () => {
  assert.equal(formatINR(100_000), '₹1,00,000');
  assert.equal(formatINR(200_000), '₹2,00,000');
  assert.equal(formatINR(500_000), '₹5,00,000');
  assert.equal(formatINR(1_000_000), '₹10,00,000');
  assert.equal(formatINR(2_000_000), '₹20,00,000');
  assert.equal(formatINR(12_500_000), '₹1,25,00,000');
  assert.ok(RUPEE_BUSINESSES.length >= 6);
});
