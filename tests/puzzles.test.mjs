import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGameState, addItem, hasItem, selectItem } from '../game/src/state.js';
import {
  liftRug, unlockCabinet, oilValve, turnValve, submitKeypadCode,
  turnDoorDial, tryDoorHandle, deriveKeypadCode, hintForStalledRoom,
} from '../game/src/puzzles.js';

test('rug hides the brass key, once', () => {
  const s = createGameState();
  assert.equal(liftRug(s).ok, true);
  assert.equal(hasItem(s, 'brass-key'), true);
  assert.equal(liftRug(s).ok, false);
});

test('cabinet needs the brass key selected, then yields oil and tide log', () => {
  const s = createGameState();
  assert.equal(unlockCabinet(s).ok, false);
  liftRug(s);
  assert.equal(unlockCabinet(s).ok, false, 'key must be selected, not just held');
  selectItem(s, 'brass-key');
  assert.equal(unlockCabinet(s).ok, true);
  assert.equal(hasItem(s, 'oil-can'), true);
  assert.equal(hasItem(s, 'tide-log'), true);
  assert.equal(s.locks.cabinet, true);
});

test('valve is rusted shut until oiled, then drains the tank', () => {
  const s = createGameState();
  liftRug(s); selectItem(s, 'brass-key'); unlockCabinet(s);
  assert.equal(turnValve(s).ok, false);
  selectItem(s, 'oil-can');
  assert.equal(oilValve(s).ok, true);
  assert.equal(turnValve(s).ok, true);
  assert.equal(s.tankDrained, true);
});

test('keypad code is derived from tide log heights plus the stopped clock hour', () => {
  assert.equal(deriveKeypadCode([4, 1, 7], 9), '4179');
  const s = createGameState();
  assert.equal(submitKeypadCode(s, '4179').ok, false, 'drawer stays shut before the tank drains');
  liftRug(s); selectItem(s, 'brass-key'); unlockCabinet(s);
  selectItem(s, 'oil-can'); oilValve(s); turnValve(s);
  assert.equal(submitKeypadCode(s, '0000').ok, false);
  assert.equal(submitKeypadCode(s, '4179').ok, true);
  assert.equal(hasItem(s, 'sun-lens'), true);
  assert.equal(s.locks.drawer, true);
});

test('door dials reward the frieze order, and only after the lens reveals it', () => {
  const s = createGameState();
  liftRug(s); selectItem(s, 'brass-key'); unlockCabinet(s);
  selectItem(s, 'oil-can'); oilValve(s); turnValve(s);
  submitKeypadCode(s, '4179');
  // dials start salt-seized at [star, moon, wave]; frieze order is moon, wave, bell
  assert.equal(turnDoorDial(s, 0, 1).ok, false, 'dials stay seized until the lens frees them');
  assert.equal(tryDoorHandle(s).ok, false);
  s.friezeRevealed = true;
  turnDoorDial(s, 0, 1); // star -> moon (ring: moon, wave, bell, star)
  turnDoorDial(s, 1, 1); // moon -> wave
  turnDoorDial(s, 2, 1); // wave -> bell
  assert.deepEqual(s.doorDials, ['moon', 'wave', 'bell']);
  assert.equal(tryDoorHandle(s).ok, true);
  assert.equal(s.escaped, true);
});

test('wrong dial order never opens the door', () => {
  const s = createGameState();
  s.friezeRevealed = true;
  assert.equal(tryDoorHandle(s).ok, false);
  assert.equal(s.escaped, false);
});

test('hint stays hidden until the room stalls', () => {
  const s = createGameState();
  assert.equal(hintForStalledRoom(s, 10, 2), null);
  assert.match(hintForStalledRoom(s, 60, 0), /rug/i);
  liftRug(s);
  assert.match(hintForStalledRoom(s, 0, 12), /cabinet/i);
});

test('inventory never duplicates an item', () => {
  const s = createGameState();
  addItem(s, 'brass-key'); addItem(s, 'brass-key');
  assert.equal(s.inventory.filter((i) => i === 'brass-key').length, 1);
});
