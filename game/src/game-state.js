// Pure game state for the Midnight Glasshouse: lock chain, inventory,
// item use, stall-based hints and the countdown. No DOM, so node tests
// can drive the whole escape end to end.
import {
  padlockCodeFromBloomChart, keypadCodeFromFireflyJars,
  DOOR_INSCRIPTION_ORDER, DIAL_SYMBOLS,
} from './locks-and-clues.js';

export const START_SECONDS = 600;
export const STALLS_TO_UNLOCK_HINT = 4;
export const STALL_SECONDS_TO_UNLOCK_HINT = 90;

export function createGameState() {
  return {
    lock1PadlockOpen: false,
    lock2KeypadOpen: false,
    lock3DoorOpen: false,
    benchDrawerOpen: false,
    moonflowerBloomed: false,
    inscriptionRead: false,
    escaped: false,
    timeUp: false,
    inventory: [],
    selectedItem: null,
    dials: ['star', 'leaf', 'moon', 'drop'],
    failedAttempts: 0,
    stallClicks: 0,
    secondsSinceProgress: 0,
    secondsLeft: START_SECONDS,
    hintsUsed: 0,
    message: 'Midnight. The glasshouse door has locked itself. Three locks, one room — start with what the room shows you.',
  };
}

export function collectItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
  return state.inventory;
}

function noteProgress(state, message) {
  state.secondsSinceProgress = 0;
  state.stallClicks = 0;
  state.message = message;
}

function noteFailure(state, message) {
  state.failedAttempts += 1;
  state.stallClicks += 1;
  state.message = message;
  return { ok: false, message };
}

export function tryPadlockCode(state, code) {
  if (state.lock1PadlockOpen) return { ok: false, message: 'The seed cabinet already stands open.' };
  if (code !== padlockCodeFromBloomChart()) {
    return noteFailure(state, 'The padlock clicks and refuses. The bloom chart on the wall knows the heights.');
  }
  state.lock1PadlockOpen = true;
  collectItem(state, 'brass-key');
  collectItem(state, 'seed-log');
  noteProgress(state, 'LOCK 1 OPEN! Inside the seed cabinet: a Brass Key and the Seed Log. Read the log, then try the key on the potting-bench drawer.');
  return { ok: true, message: state.message };
}

export function tryKeypadCode(state, code) {
  if (state.lock2KeypadOpen) return { ok: false, message: 'The iron box already stands open.' };
  if (!state.lock1PadlockOpen) return noteFailure(state, 'The keypad is dark. Something earlier in the chain must wake it.');
  if (!state.moonflowerBloomed) {
    return noteFailure(state, 'The keypad blinks “NO SIGNAL”. The seed log said to water the moonflower first.');
  }
  if (code !== keypadCodeFromFireflyJars()) {
    return noteFailure(state, 'Wrong code. Count the lit fireflies in each jar, north to west.');
  }
  state.lock2KeypadOpen = true;
  collectItem(state, 'magnifier');
  noteProgress(state, 'LOCK 2 OPEN! The iron box holds a brass Magnifier. Something tiny is carved above the door dials…');
  return { ok: true, message: state.message };
}

export function setDoorDial(state, index, symbol) {
  if (!DIAL_SYMBOLS.includes(symbol) || index < 0 || index > 3) return state.dials;
  state.dials[index] = symbol;
  return state.dials;
}

export function cycleDoorDial(state, index) {
  const next = DIAL_SYMBOLS[(DIAL_SYMBOLS.indexOf(state.dials[index]) + 1) % DIAL_SYMBOLS.length];
  return setDoorDial(state, index, next);
}

export function tryDoorDials(state) {
  if (state.lock3DoorOpen) return { ok: false, message: 'The door already stands open to the night garden.' };
  if (!state.lock2KeypadOpen) return noteFailure(state, 'The dials turn, but the door mechanism is still asleep.');
  if (!state.inscriptionRead) {
    return noteFailure(state, 'You could spin symbols all night. Read the tiny inscription above the dials first — with the right lens.');
  }
  const matches = state.dials.every((symbol, i) => symbol === DOOR_INSCRIPTION_ORDER[i]);
  if (!matches) return noteFailure(state, 'The door hums, then settles. Leaf wakes first… re-read the inscription order.');
  state.lock3DoorOpen = true;
  state.escaped = true;
  noteProgress(state, 'LOCK 3 OPEN! Leaf, moon, drop, star — the iron door swings into moonlight. You escaped the Midnight Glasshouse!');
  return { ok: true, message: state.message };
}

export function useItemOnTarget(state, itemId, targetId) {
  if (!state.inventory.includes(itemId)) {
    return { ok: false, message: 'You do not carry that yet.' };
  }
  if (itemId === 'brass-key' && targetId === 'bench-drawer') {
    if (state.benchDrawerOpen) return { ok: false, message: 'The bench drawer is already open.' };
    state.benchDrawerOpen = true;
    collectItem(state, 'watering-can');
    noteProgress(state, 'The Brass Key turns. Inside the bench drawer: a full Watering Can. The dry moonflower by the fountain is thirsty.');
    return { ok: true, message: state.message };
  }
  if (itemId === 'watering-can' && targetId === 'moonflower') {
    if (state.moonflowerBloomed) return { ok: false, message: 'The moonflower already glows, petals wide.' };
    state.moonflowerBloomed = true;
    noteProgress(state, 'The moonflower bursts into silver bloom — and every firefly jar lights up: North 6 · East 1 · South 9 · West 4. The keypad wakes.');
    return { ok: true, message: state.message };
  }
  if (itemId === 'magnifier' && targetId === 'door-inscription') {
    state.inscriptionRead = true;
    noteProgress(state, 'Through the Magnifier: “First the LEAF wakes, then the MOON, then the DROP of rain, last the STAR.” Set the four dials in that order.');
    return { ok: true, message: state.message };
  }
  if (itemId === 'seed-log') {
    state.message = 'Seed Log: “Bloom heights guard the seeds. Water the moonflower; count what glows, jar by jar. Tiny carvings need a lens.”';
    return { ok: true, message: state.message };
  }
  return noteFailure(state, 'That does not fit there. Look at what the room is asking for.');
}

export function registerStall(state) {
  state.stallClicks += 1;
  return state.stallClicks;
}

export function hintTierForState(state) {
  const stalled = state.stallClicks >= STALLS_TO_UNLOCK_HINT
    || state.secondsSinceProgress >= STALL_SECONDS_TO_UNLOCK_HINT;
  return stalled ? 1 : 0;
}

export function tickTimer(state, elapsedSeconds) {
  if (state.escaped || state.timeUp) return state;
  state.secondsLeft = Math.max(0, state.secondsLeft - elapsedSeconds);
  state.secondsSinceProgress += elapsedSeconds;
  if (state.secondsLeft === 0) {
    state.timeUp = true;
    state.message = 'The last lamp gutters out. Reset and try the chain again — the clues are all in plain sight.';
  }
  return state;
}

export function locksSolvedCount(state) {
  return [state.lock1PadlockOpen, state.lock2KeypadOpen, state.lock3DoorOpen].filter(Boolean).length;
}
