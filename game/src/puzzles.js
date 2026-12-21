// The clue chain, as pure rules the room art and panels both obey.
// Rug -> brass key -> cabinet (lock 1) -> oil + tide log -> valve drains
// the tank -> keypad drawer (lock 2, code = tide heights + clock hour)
// -> sun lens reveals the frieze -> door dials (lock 3) -> escape.
import { addItem, hasItem, markProgress } from './state.js';

export const TIDE_HEIGHTS = [4, 1, 7];
export const CLOCK_HOUR = 9;
export const DIAL_RING = ['moon', 'wave', 'bell', 'star'];
export const FRIEZE_ORDER = ['moon', 'wave', 'bell'];

const fail = (message) => ({ ok: false, message });
const done = (state, message) => { markProgress(state); return { ok: true, message }; };

export function deriveKeypadCode(tideHeights, clockHour) {
  return [...tideHeights, clockHour].join('');
}

export function liftRug(state) {
  if (state.rugLifted) return fail('Only dust and a darker rectangle of floorboards.');
  state.rugLifted = true;
  addItem(state, 'brass-key');
  return done(state, 'Under the rug: a brass key, still warm from the floorboards. Taken.');
}

export function unlockCabinet(state) {
  if (state.locks.cabinet) return fail('The cabinet stands open already.');
  if (state.selectedItem !== 'brass-key') {
    return fail(hasItem(state, 'brass-key')
      ? 'The padlock wants the brass key. Select it in your inventory first.'
      : 'A brass padlock. The key is somewhere in this room, hidden in plain sight.');
  }
  state.locks.cabinet = true;
  addItem(state, 'oil-can');
  addItem(state, 'tide-log');
  return done(state, 'Lock 1 open. Inside: an oil can and the keeper\u2019s tide log. Both taken.');
}

export function oilValve(state) {
  if (state.valveOiled) return fail('The valve wheel already turns freely.');
  if (state.selectedItem !== 'oil-can') return fail('The wheel is rusted solid. It needs oil before force.');
  state.valveOiled = true;
  return done(state, 'Oil seeps into the rust. The wheel gives a small, willing creak.');
}

export function turnValve(state) {
  if (state.tankDrained) return fail('The tank is empty; the drain gurgles below the floor.');
  if (!state.valveOiled) return fail('The wheel will not move a millimetre. Rust has it.');
  state.tankDrained = true;
  return done(state, 'The tank drains. Behind the glass, a plate the water hid: \u201cTide heights, then the hour the clock stopped.\u201d');
}

export function submitKeypadCode(state, code) {
  if (state.locks.drawer) return fail('The drawer is open; the keypad sleeps.');
  if (!state.tankDrained) return fail('The keypad blinks, but you have nothing to feed it yet. Something in the room knows the order.');
  if (code !== deriveKeypadCode(TIDE_HEIGHTS, CLOCK_HOUR)) {
    return fail('A flat buzz. The drawer keeps its secret.');
  }
  state.locks.drawer = true;
  addItem(state, 'sun-lens');
  return done(state, 'Lock 2 open. In the drawer, nested in felt: a sun lens in a brass ring. Taken.');
}

export function revealFrieze(state) {
  if (state.friezeRevealed) return fail('The frieze glows in order: moon, wave, bell.');
  if (state.selectedItem !== 'sun-lens') {
    return fail('Salt crust whites out the carving above the door. Focused light might read it.');
  }
  state.friezeRevealed = true;
  return done(state, 'The lens gathers the lamp-light. Salt melts off the frieze: MOON, then WAVE, then BELL. The door dials thaw with it.');
}

export function turnDoorDial(state, index, step) {
  if (!state.friezeRevealed) return fail('The dials are salt-seized. They will not turn for anyone yet.');
  const at = DIAL_RING.indexOf(state.doorDials[index]);
  state.doorDials[index] = DIAL_RING[(at + step + DIAL_RING.length) % DIAL_RING.length];
  return done(state, `Dial ${index + 1} settles on ${state.doorDials[index]}.`);
}

export function tryDoorHandle(state) {
  if (state.escaped) return fail('You are already out.');
  if (!state.friezeRevealed) return fail('The handle turns, the bolt does not. Three dials guard this door.');
  if (state.doorDials.join() !== FRIEZE_ORDER.join()) {
    return fail('The bolt shudders and holds. The dials do not match the frieze.');
  }
  state.locks.door = true;
  state.escaped = true;
  return done(state, 'Lock 3 open. Cold sea air, gulls, and the ninth bell still un-rung. You are out.');
}

export function hintForStalledRoom(state, secondsStalled, fruitlessClicks) {
  if (secondsStalled < 45 && fruitlessClicks < 12) return null;
  if (!state.rugLifted) return 'Hint: the rug\u2019s corner curls like it is hiding something.';
  if (!state.locks.cabinet) return 'Hint: select the brass key, then click the cabinet padlock.';
  if (!state.valveOiled) return 'Hint: select the oil can, then click the rusted valve wheel.';
  if (!state.tankDrained) return 'Hint: the oiled valve wheel is ready to turn.';
  if (!state.locks.drawer) return 'Hint: read the tide log, look at the stopped clock, then use the keypad.';
  if (!state.friezeRevealed) return 'Hint: select the sun lens, then click the frieze above the door.';
  if (!state.escaped) return 'Hint: set the door dials to the frieze order, then pull the handle.';
  return null;
}
