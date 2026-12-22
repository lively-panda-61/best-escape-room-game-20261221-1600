// game-state.js — the pure puzzle state machine. No DOM, no canvas:
// dispatch(state, action, now) mutates the state and returns sound/event tags
// the shell can react to. Tests drive this module directly.

import {
  PADLOCK_CODE, SAFE_CODE, DIAL_ORDER, DIAL_SYMBOLS, HINTS, EXAMINE_TEXT,
} from './puzzle-data.js';

export const HINT_STALL_MS = 45000;

export function createGame(now = 0) {
  return {
    wardrobeOpen: false,
    gramophoneWound: false,
    keypadPowered: false,
    safeOpen: false,
    postcardRead: false,
    waxMelted: false,
    escaped: false,
    escapedAt: null,
    inventory: [],
    selectedItem: null,
    panel: null, // 'padlock' | 'keypad' | 'dials' | 'postcard'
    padlockDigits: [0, 0, 0, 0],
    keypadEntry: '',
    dialSymbols: ['eye', 'eye', 'eye', 'eye'],
    message: 'Locked in the Peacock Suite. Three locks, one gramophone, one cat.',
    moves: 0,
    catPets: 0,
    startedAt: now,
    lastProgressAt: now,
    lastShakeAt: -Infinity,
    shakeTarget: null,
  };
}

function progress(state, now) {
  state.lastProgressAt = now;
}

function shake(state, now, target) {
  state.lastShakeAt = now;
  state.shakeTarget = target;
}

function grant(state, item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
}

export function currentObjective(state) {
  if (state.escaped) return 'You escaped the Peacock Suite.';
  if (!state.wardrobeOpen) return 'Open the wardrobe padlock — a clue hangs in plain sight.';
  if (!state.gramophoneWound) return 'Wind the gramophone with the brass key.';
  if (!state.safeOpen) return 'The waltz sings the safe code — enter it on the keypad.';
  if (!state.postcardRead) return 'Read the faded postcard with the magnifier.';
  if (!state.waxMelted) return 'Melt the wax seal on the exit door with the candle.';
  return 'Set the four feather dials in the postcard order.';
}

export function hintAvailable(state, now) {
  return !state.escaped && now - state.lastProgressAt >= HINT_STALL_MS;
}

export function hintFor(state) {
  if (!state.wardrobeOpen) return HINTS[0];
  if (!state.gramophoneWound) return HINTS[1];
  if (!state.safeOpen) return HINTS[2];
  if (!state.postcardRead) return HINTS[3];
  if (!state.waxMelted) return HINTS[4];
  return HINTS[5];
}

export function elapsedSeconds(state, now) {
  const end = state.escapedAt ?? now;
  return Math.max(0, Math.floor((end - state.startedAt) / 1000));
}

export function dispatch(state, action, now = 0) {
  const events = [];
  if (action.type === 'reset') {
    Object.assign(state, createGame(now));
    return ['reset'];
  }
  if (state.escaped && action.type !== 'examine') return events;
  state.moves += 1;

  switch (action.type) {
    case 'open-panel': {
      if (action.panel === 'padlock' && state.wardrobeOpen) {
        state.message = 'The wardrobe stands open. The brass key and candle were inside.';
        break;
      }
      if (action.panel === 'keypad' && !state.keypadPowered) {
        state.message = 'The keypad is dead. The plaque says: "I wake when the waltz plays."';
        shake(state, now, 'safe');
        events.push('denied');
        break;
      }
      if (action.panel === 'keypad' && state.safeOpen) {
        state.message = 'The safe stands open — magnifier and postcard claimed.';
        break;
      }
      if (action.panel === 'dials' && !state.waxMelted) {
        state.message = 'Burgundy wax seals the feather dials shut. Heat would melt it.';
        shake(state, now, 'door');
        events.push('denied');
        break;
      }
      state.panel = action.panel;
      events.push('panel-open');
      break;
    }
    case 'close-panel':
      state.panel = null;
      events.push('click');
      break;
    case 'padlock-set':
      state.padlockDigits[action.index] = ((action.digit % 10) + 10) % 10;
      events.push('tick');
      break;
    case 'padlock-step': {
      const i = action.index;
      state.padlockDigits[i] = (state.padlockDigits[i] + action.delta + 10) % 10;
      events.push('tick');
      break;
    }
    case 'padlock-try': {
      if (state.padlockDigits.join('') === PADLOCK_CODE) {
        state.wardrobeOpen = true;
        state.panel = null;
        grant(state, 'winding-key');
        grant(state, 'candle');
        state.message = 'The padlock snaps open! Inside: a brass winding key and a candle with matches.';
        progress(state, now);
        events.push('unlock');
      } else {
        state.message = 'The padlock holds. The menu prices, top to bottom…';
        shake(state, now, 'padlock');
        events.push('denied');
      }
      break;
    }
    case 'select-item': {
      if (state.inventory.includes(action.item)) {
        state.selectedItem = state.selectedItem === action.item ? null : action.item;
        events.push('click');
      }
      break;
    }
    case 'use-on': {
      const item = state.selectedItem;
      if (action.target === 'gramophone') {
        if (item === 'winding-key' && state.inventory.includes('winding-key')) {
          if (!state.gramophoneWound) {
            state.gramophoneWound = true;
            state.keypadPowered = true;
            state.message = 'The Peacock Waltz plays — golden notes sing 1 · 1 · 4 · 5, and the safe keypad wakes!';
            progress(state, now);
            events.push('waltz-start');
          } else {
            state.message = 'The waltz plays again: 1 · 1 · 4 · 5.';
            events.push('waltz-start');
          }
        } else if (!state.inventory.includes('winding-key')) {
          state.message = EXAMINE_TEXT.gramophone;
          events.push('click');
        } else {
          state.message = 'Select the brass winding key first, then click the gramophone.';
          events.push('denied');
        }
      } else if (action.target === 'postcard') {
        if (item === 'magnifier' && state.inventory.includes('magnifier')) {
          state.postcardRead = true;
          state.panel = 'postcard';
          state.message = 'Through the magnifier the postcard reads: FAN · EYE · FEATHER · CROWN.';
          progress(state, now);
          events.push('reveal');
        } else {
          state.message = 'The postcard ink is too faded to read with bare eyes.';
          events.push('denied');
        }
      } else if (action.target === 'door') {
        if (item === 'candle' && state.inventory.includes('candle')) {
          if (!state.waxMelted) {
            state.waxMelted = true;
            state.message = 'The candle flame melts the burgundy wax. The feather dials can turn!';
            progress(state, now);
            events.push('reveal');
          } else {
            state.panel = 'dials';
            events.push('panel-open');
          }
        } else if (!state.waxMelted) {
          state.message = EXAMINE_TEXT.door;
          events.push('click');
        } else {
          state.panel = 'dials';
          events.push('panel-open');
        }
      }
      break;
    }
    case 'keypad-press':
      if (state.keypadPowered && state.keypadEntry.length < 4) {
        state.keypadEntry += action.digit;
        events.push('beep');
      }
      break;
    case 'keypad-clear':
      state.keypadEntry = '';
      events.push('click');
      break;
    case 'keypad-enter': {
      if (state.keypadEntry === SAFE_CODE) {
        state.safeOpen = true;
        state.panel = null;
        state.keypadEntry = '';
        grant(state, 'magnifier');
        grant(state, 'postcard');
        state.message = 'The safe swings open! Inside: a magnifier and a faded postcard.';
        progress(state, now);
        events.push('unlock');
      } else {
        state.keypadEntry = '';
        state.message = 'Wrong code. Listen to the waltz — and check the stopped clock.';
        shake(state, now, 'keypad');
        events.push('denied');
      }
      break;
    }
    case 'dial-cycle': {
      const i = action.index;
      const at = DIAL_SYMBOLS.indexOf(state.dialSymbols[i]);
      state.dialSymbols[i] = DIAL_SYMBOLS[(at + 1) % DIAL_SYMBOLS.length];
      events.push('tick');
      break;
    }
    case 'dial-set':
      state.dialSymbols[action.index] = action.symbol;
      events.push('tick');
      break;
    case 'dial-try': {
      if (state.dialSymbols.join(',') === DIAL_ORDER.join(',')) {
        state.escaped = true;
        state.escapedAt = now;
        state.panel = null;
        state.message = 'Fan, eye, feather, crown — the Peacock Suite door swings wide!';
        progress(state, now);
        events.push('escape');
      } else {
        state.message = 'The dials grind and reset their pride. The postcard knows the order.';
        shake(state, now, 'dials');
        events.push('denied');
      }
      break;
    }
    case 'examine': {
      if (action.target === 'cat') {
        state.catPets += 1;
        state.message = EXAMINE_TEXT.cat;
        events.push('purr');
      } else if (action.target === 'postcard') {
        if (state.postcardRead) {
          state.panel = 'postcard';
          events.push('panel-open');
        } else {
          state.message = 'A peacock postcard, its ink faded to ghosts. Bare eyes cannot read it.';
          events.push('click');
        }
      } else if (EXAMINE_TEXT[action.target]) {
        state.message = EXAMINE_TEXT[action.target];
        events.push('click');
      }
      break;
    }
    case 'hint': {
      if (hintAvailable(state, now)) {
        state.message = `Hint: ${hintFor(state)}`;
        state.lastProgressAt = now; // next hint needs another stall
        events.push('reveal');
      }
      break;
    }
    default:
      break;
  }
  return events;
}
