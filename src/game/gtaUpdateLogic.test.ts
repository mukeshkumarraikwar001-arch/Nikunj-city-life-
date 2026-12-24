import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GTA_BRIDGES,
  GTA_TUNNELS,
  OPEN_SHOPS_CATALOG,
  PRISON_COMPLEX,
  STORY_CHAPTERS,
  TOTAL_STORY_MISSIONS,
  getActiveStoryCheckpoint,
  resolvePoliceBribe,
  resolveStoryEnding,
  sampleGtaBridgeHeight,
  verifyPrisonAndShopsBounds,
} from './gtaUpdateLogic';
import {
  DECOR_ITEMS_CATALOG,
  DINING_HOTELS_CATALOG,
  EXTREME_VEHICLES_CATALOG,
  PROPERTIES_CATALOG,
  ULTIMATE_MISSIONS_100,
  resolveVirtualCasinoSpin,
  sanitizeChatMessage,
} from './ultimateWorldLogic';

test('police bribe accepts even small amounts and never exceeds wallet', () => {
  const tiny = resolvePoliceBribe(100, 50_000);
  assert.equal(tiny.accepted, true);
  assert.equal(tiny.paidInr, 100);
  const capped = resolvePoliceBribe(10_000, 350);
  assert.equal(capped.accepted, true);
  assert.equal(capped.paidInr, 350);
  const broke = resolvePoliceBribe(500, 0);
  assert.equal(broke.accepted, false);
});

test('story mode defines 6 chapters and 24 connected cinematic missions with choices & endings', () => {
  assert.equal(STORY_CHAPTERS.length, 6);
  assert.equal(TOTAL_STORY_MISSIONS, 24);
  for (let i = 0; i < STORY_CHAPTERS.length; i++) {
    const ch = STORY_CHAPTERS[i];
    assert.equal(ch.number, i + 1);
    assert.equal(ch.checkpoints.length, 4);
    for (const cp of ch.checkpoints) {
      assert.ok(cp.dialogue.length >= 1, `Checkpoint ${cp.id} needs dialogue`);
      assert.ok(cp.rewardInr > 0, `Checkpoint ${cp.id} needs ₹ reward`);
    }
  }
  assert.equal(getActiveStoryCheckpoint(0, [])?.checkpoint.id, 'c1_cp1');
  assert.equal(getActiveStoryCheckpoint(0, ['c1_cp1'])?.checkpoint.id, 'c1_cp2');
  assert.equal(resolveStoryEnding({ civic: 5, syndicate: 1, shadow: 0 }).id, 'civic_legend');
  assert.equal(resolveStoryEnding({ civic: 1, syndicate: 5, shadow: 0 }).id, 'highway_kingpin');
  assert.equal(resolveStoryEnding({ civic: 1, syndicate: 1, shadow: 4 }).id, 'shadow_strategist');
});

test('huge bridges & mountain tunnels return smooth driveable elevations', () => {
  assert.equal(GTA_BRIDGES.length, 3);
  assert.equal(GTA_TUNNELS.length, 2);
  const suspension = GTA_BRIDGES[0];
  assert.equal(sampleGtaBridgeHeight((suspension.minX + suspension.maxX) / 2, suspension.centerZ), suspension.deckHeight);
  const rampStart = sampleGtaBridgeHeight(suspension.minX + 1, suspension.centerZ);
  assert.ok(rampStart !== null && rampStart >= 0 && rampStart < suspension.deckHeight);
  assert.equal(sampleGtaBridgeHeight(0, 0), null);
});

test('open shops, dining/hotels, properties, extreme vehicles, 100+ missions & prison pass bounds checks', () => {
  assert.equal(verifyPrisonAndShopsBounds(), true);
  assert.ok(OPEN_SHOPS_CATALOG.length >= 10);
  assert.ok(DINING_HOTELS_CATALOG.length >= 9);
  assert.ok(PROPERTIES_CATALOG.length >= 9);
  assert.ok(DECOR_ITEMS_CATALOG.length >= 6);
  assert.ok(EXTREME_VEHICLES_CATALOG.length >= 12);
  assert.ok(ULTIMATE_MISSIONS_100.length >= 100);
  assert.ok(PRISON_COMPLEX.bailAmountInr > 0);
  assert.equal(PRISON_COMPLEX.workTasks.length, 3);
  const spin = resolveVirtualCasinoSpin(1000, 'lucky_wheel', 42);
  assert.equal(typeof spin.won, 'boolean');
  assert.equal(sanitizeChatMessage('hello scam world'), 'hello *** world');
});
