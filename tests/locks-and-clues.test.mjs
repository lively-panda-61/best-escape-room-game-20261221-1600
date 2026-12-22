import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BLOOM_CHART_STEMS, FIREFLY_JARS, DOOR_INSCRIPTION_ORDER,
  padlockCodeFromBloomChart, keypadCodeFromFireflyJars,
} from '../game/src/locks-and-clues.js';
import {
  createGameState, tryPadlockCode, tryKeypadCode, setDoorDial, tryDoorDials,
  collectItem, useItemOnTarget, registerStall, hintTierForState, tickTimer,
} from '../game/src/game-state.js';

test('bloom chart stems derive the padlock code left to right', () => {
  assert.deepEqual(BLOOM_CHART_STEMS.map((s) => s.gridHeight), [3, 8, 5, 2]);
  assert.equal(padlockCodeFromBloomChart(), '3852');
});

test('firefly jar counts derive the keypad code', () => {
  assert.deepEqual(FIREFLY_JARS.map((j) => j.litFireflies), [6, 1, 9, 4]);
  assert.equal(keypadCodeFromFireflyJars(), '6194');
});

test('door inscription order is leaf, moon, drop, star', () => {
  assert.deepEqual(DOOR_INSCRIPTION_ORDER, ['leaf', 'moon', 'drop', 'star']);
});

test('locks must open in chain order and wrong codes count as stalls', () => {
  const s = createGameState();
  assert.equal(tryKeypadCode(s, '6194').ok, false);
  assert.equal(tryPadlockCode(s, '0000').ok, false);
  assert.equal(s.failedAttempts, 2);
  assert.equal(tryPadlockCode(s, '3852').ok, true);
  assert.ok(s.inventory.includes('brass-key'));
  assert.ok(s.inventory.includes('seed-log'));
  assert.equal(tryPadlockCode(s, '3852').ok, false);
});

test('brass key opens bench drawer, watering can blooms moonflower, then keypad', () => {
  const s = createGameState();
  tryPadlockCode(s, '3852');
  assert.equal(useItemOnTarget(s, 'watering-can', 'moonflower').ok, false);
  assert.equal(useItemOnTarget(s, 'brass-key', 'bench-drawer').ok, true);
  assert.ok(s.inventory.includes('watering-can'));
  assert.equal(tryKeypadCode(s, '6194').ok, false, 'keypad needs bloomed clue first');
  assert.equal(useItemOnTarget(s, 'watering-can', 'moonflower').ok, true);
  assert.equal(s.moonflowerBloomed, true);
  assert.equal(tryKeypadCode(s, '6194').ok, true);
  assert.ok(s.inventory.includes('magnifier'));
});

test('magnifier reveals inscription before dials can solve the door', () => {
  const s = createGameState();
  tryPadlockCode(s, '3852');
  useItemOnTarget(s, 'brass-key', 'bench-drawer');
  useItemOnTarget(s, 'watering-can', 'moonflower');
  tryKeypadCode(s, '6194');
  ['leaf', 'moon', 'drop', 'star'].forEach((sym, i) => setDoorDial(s, i, sym));
  assert.equal(tryDoorDials(s).ok, false, 'inscription must be read first');
  assert.equal(useItemOnTarget(s, 'magnifier', 'door-inscription').ok, true);
  assert.equal(tryDoorDials(s).ok, true);
  assert.equal(s.escaped, true);
});

test('collectItem never duplicates and hint unlocks only after stall', () => {
  const s = createGameState();
  collectItem(s, 'brass-key'); collectItem(s, 'brass-key');
  assert.equal(s.inventory.filter((i) => i === 'brass-key').length, 1);
  assert.equal(hintTierForState(s), 0);
  registerStall(s); registerStall(s); registerStall(s);
  assert.equal(hintTierForState(s), 0);
  registerStall(s);
  assert.equal(hintTierForState(s), 1);
});

test('timer counts down, stops at zero, and flags time up', () => {
  const s = createGameState();
  tickTimer(s, 61);
  assert.equal(s.secondsLeft, 600 - 61);
  tickTimer(s, 9999);
  assert.equal(s.secondsLeft, 0);
  assert.equal(s.timeUp, true);
});
