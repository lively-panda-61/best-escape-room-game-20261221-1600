// Tests for THE PEACOCK SUITE puzzle chain (pure state machine, no DOM).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MENU_LINES, PADLOCK_CODE, SAFE_CODE, DIAL_ORDER, DIAL_SYMBOLS, ITEMS,
} from '../game/src/puzzle-data.js';
import {
  createGame, dispatch, currentObjective, hintFor, hintAvailable, elapsedSeconds,
} from '../game/src/game-state.js';

test('menu poster prices spell the padlock code top to bottom', () => {
  assert.equal(MENU_LINES.map((l) => l.price).join(''), PADLOCK_CODE);
  assert.equal(PADLOCK_CODE.length, 4);
});

test('safe code is the stopped clock time the waltz sings', () => {
  assert.equal(SAFE_CODE, '1145');
});

test('dial order uses each peacock symbol exactly once', () => {
  assert.equal(DIAL_ORDER.length, 4);
  assert.deepEqual([...DIAL_ORDER].sort(), [...DIAL_SYMBOLS].sort());
});

test('every inventory item has a label and a use', () => {
  for (const item of Object.values(ITEMS)) {
    assert.ok(item.label.length > 2);
    assert.ok(item.use.length > 10);
  }
});

test('wardrobe padlock: wrong code stays shut, menu code opens and grants key + candle', () => {
  const g = createGame(0);
  dispatch(g, { type: 'open-panel', panel: 'padlock' });
  for (const [i, d] of [9, 9, 9, 9].entries()) dispatch(g, { type: 'padlock-set', index: i, digit: d });
  dispatch(g, { type: 'padlock-try' });
  assert.equal(g.wardrobeOpen, false);
  for (const [i, ch] of [...PADLOCK_CODE].entries()) {
    dispatch(g, { type: 'padlock-set', index: i, digit: Number(ch) });
  }
  dispatch(g, { type: 'padlock-try' });
  assert.equal(g.wardrobeOpen, true);
  assert.ok(g.inventory.includes('winding-key'));
  assert.ok(g.inventory.includes('candle'));
});

test('safe keypad is dead until the gramophone is wound with the brass key', () => {
  const g = createGame(0);
  g.wardrobeOpen = true; g.inventory.push('winding-key', 'candle');
  dispatch(g, { type: 'open-panel', panel: 'keypad' });
  assert.equal(g.panel, null);
  dispatch(g, { type: 'select-item', item: 'winding-key' });
  dispatch(g, { type: 'use-on', target: 'gramophone' });
  assert.equal(g.gramophoneWound, true);
  assert.equal(g.keypadPowered, true);
  dispatch(g, { type: 'open-panel', panel: 'keypad' });
  assert.equal(g.panel, 'keypad');
});

test('winding key cannot be used before it is found', () => {
  const g = createGame(0);
  dispatch(g, { type: 'use-on', target: 'gramophone' });
  assert.equal(g.gramophoneWound, false);
});

test('keypad: wrong code rejected, waltz code opens safe with magnifier + postcard', () => {
  const g = createGame(0);
  g.wardrobeOpen = true; g.gramophoneWound = true; g.keypadPowered = true;
  g.inventory.push('winding-key', 'candle');
  dispatch(g, { type: 'open-panel', panel: 'keypad' });
  for (const ch of '0000') dispatch(g, { type: 'keypad-press', digit: ch });
  dispatch(g, { type: 'keypad-enter' });
  assert.equal(g.safeOpen, false);
  assert.equal(g.keypadEntry, '');
  for (const ch of SAFE_CODE) dispatch(g, { type: 'keypad-press', digit: ch });
  dispatch(g, { type: 'keypad-enter' });
  assert.equal(g.safeOpen, true);
  assert.ok(g.inventory.includes('magnifier'));
  assert.ok(g.inventory.includes('postcard'));
});

test('keypad entry caps at four digits and clear empties it', () => {
  const g = createGame(0);
  g.keypadPowered = true;
  dispatch(g, { type: 'open-panel', panel: 'keypad' });
  for (const ch of '123456') dispatch(g, { type: 'keypad-press', digit: ch });
  assert.equal(g.keypadEntry.length, 4);
  dispatch(g, { type: 'keypad-clear' });
  assert.equal(g.keypadEntry, '');
});

test('postcard order is unreadable until the magnifier is used on it', () => {
  const g = createGame(0);
  g.inventory.push('postcard', 'magnifier');
  dispatch(g, { type: 'examine', target: 'postcard' });
  assert.equal(g.postcardRead, false);
  dispatch(g, { type: 'select-item', item: 'magnifier' });
  dispatch(g, { type: 'use-on', target: 'postcard' });
  assert.equal(g.postcardRead, true);
});

test('door dials are wax-sealed until the candle melts the seal', () => {
  const g = createGame(0);
  g.inventory.push('candle');
  dispatch(g, { type: 'open-panel', panel: 'dials' });
  assert.equal(g.panel, null);
  dispatch(g, { type: 'select-item', item: 'candle' });
  dispatch(g, { type: 'use-on', target: 'door' });
  assert.equal(g.waxMelted, true);
  dispatch(g, { type: 'open-panel', panel: 'dials' });
  assert.equal(g.panel, 'dials');
});

test('correct feather dial order escapes; wrong order does not', () => {
  const g = createGame(0);
  g.waxMelted = true;
  dispatch(g, { type: 'open-panel', panel: 'dials' });
  dispatch(g, { type: 'dial-try' });
  assert.equal(g.escaped, false);
  DIAL_ORDER.forEach((symbol, i) => {
    dispatch(g, { type: 'dial-set', index: i, symbol });
  });
  dispatch(g, { type: 'dial-try' });
  assert.equal(g.escaped, true);
  assert.ok(g.escapedAt !== null);
});

test('dial cycling wraps through all symbols', () => {
  const g = createGame(0);
  g.waxMelted = true;
  dispatch(g, { type: 'open-panel', panel: 'dials' });
  const first = g.dialSymbols[0];
  for (let i = 0; i < DIAL_SYMBOLS.length; i++) dispatch(g, { type: 'dial-cycle', index: 0 });
  assert.equal(g.dialSymbols[0], first);
});

test('full chain playthrough reaches escape in order', () => {
  const g = createGame(0);
  dispatch(g, { type: 'open-panel', panel: 'padlock' });
  [...PADLOCK_CODE].forEach((ch, i) => dispatch(g, { type: 'padlock-set', index: i, digit: Number(ch) }));
  dispatch(g, { type: 'padlock-try' });
  dispatch(g, { type: 'select-item', item: 'winding-key' });
  dispatch(g, { type: 'use-on', target: 'gramophone' });
  dispatch(g, { type: 'open-panel', panel: 'keypad' });
  for (const ch of SAFE_CODE) dispatch(g, { type: 'keypad-press', digit: ch });
  dispatch(g, { type: 'keypad-enter' });
  dispatch(g, { type: 'select-item', item: 'magnifier' });
  dispatch(g, { type: 'use-on', target: 'postcard' });
  dispatch(g, { type: 'select-item', item: 'candle' });
  dispatch(g, { type: 'use-on', target: 'door' });
  dispatch(g, { type: 'open-panel', panel: 'dials' });
  DIAL_ORDER.forEach((symbol, i) => dispatch(g, { type: 'dial-set', index: i, symbol }));
  dispatch(g, { type: 'dial-try' });
  assert.equal(g.escaped, true);
});

test('objective text follows the chain stage', () => {
  const g = createGame(0);
  assert.match(currentObjective(g), /wardrobe/i);
  g.wardrobeOpen = true;
  assert.match(currentObjective(g), /gramophone/i);
  g.gramophoneWound = true;
  assert.match(currentObjective(g), /safe/i);
  g.safeOpen = true;
  assert.match(currentObjective(g), /postcard|door/i);
  g.escaped = true;
  assert.match(currentObjective(g), /escaped/i);
});

test('hint unlocks only after 45 seconds without progress', () => {
  const g = createGame(1000);
  assert.equal(hintAvailable(g, 1000 + 44000), false);
  assert.equal(hintAvailable(g, 1000 + 46000), true);
  assert.ok(hintFor(g).length > 10);
});

test('progress resets the hint stall timer', () => {
  const g = createGame(0);
  dispatch(g, { type: 'open-panel', panel: 'padlock' }, 50000);
  [...PADLOCK_CODE].forEach((ch, i) =>
    dispatch(g, { type: 'padlock-set', index: i, digit: Number(ch) }, 51000));
  dispatch(g, { type: 'padlock-try' }, 52000);
  assert.equal(hintAvailable(g, 52000 + 44000), false);
});

test('reset returns to a fresh locked room', () => {
  const g = createGame(0);
  g.wardrobeOpen = true; g.inventory.push('winding-key');
  dispatch(g, { type: 'reset' }, 9000);
  assert.equal(g.wardrobeOpen, false);
  assert.deepEqual(g.inventory, []);
  assert.equal(elapsedSeconds(g, 11000), 2);
});

test('cat is a harmless easter egg that never blocks progress', () => {
  const g = createGame(0);
  dispatch(g, { type: 'examine', target: 'cat' });
  assert.equal(g.catPets, 1);
  assert.equal(g.escaped, false);
  assert.match(g.message, /cat|purr/i);
});
