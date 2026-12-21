// Mouse and keyboard routing: room hotspots, inventory slots, panels.
// Every action answers at once — a sound, a message, a changed room.
import { hotspotAt } from './hotspots.js';
import { SLOT_BOXES, HINT_BUTTON } from './hud.js';
import { KEYPAD_KEYS, keypadKeyBox, PANEL_CLOSE } from './panels.js';
import { selectItem } from './state.js';
import {
  liftRug, unlockCabinet, oilValve, turnValve, submitKeypadCode,
  revealFrieze, turnDoorDial, tryDoorHandle,
} from './puzzles.js';
import { playClick, playClunk, playBuzz, playDialTurn, playDrain, playBell } from './audio.js';

const inBox = (x, y, box) => x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

function report(game, result, sound) {
  game.message = result.message;
  if (result.ok) { sound(); game.state.secondsSinceProgress = 0; }
  else { playBuzz(); game.state.fruitlessClicks += 1; }
  return result;
}

export function pressKeypadKey(game, key) {
  if (key === 'C') { game.keypadEntry = ''; playClick(); return; }
  if (key === '⏎') {
    const result = submitKeypadCode(game.state, game.keypadEntry);
    if (result.ok) { game.panel = null; game.keypadEntry = ''; report(game, result, playClunk); }
    else { game.shakeUntil = performance.now() + 350; game.keypadEntry = ''; report(game, result, playBuzz); }
    return;
  }
  if (game.keypadEntry.length < 4) { game.keypadEntry += key; playClick(); }
}

export function clickRoomHotspot(game, spot, reverse) {
  const s = game.state;
  switch (spot.id) {
    case 'rug': return report(game, liftRug(s), playClunk);
    case 'cabinet': return report(game, unlockCabinet(s), playClunk);
    case 'window':
      game.message = 'Rain, harbour lights, and the bell tower. The ninth bell rings at the hour — be out before it.';
      playClick(); return null;
    case 'clock':
      game.message = 'The tide clock stopped with its hour hand on 9 and its minute hand straight up.';
      playClick(); return null;
    case 'tide-chart':
      game.message = 'A tide chart: three high-water bars. The keeper\u2019s log would name their heights.';
      playClick(); return null;
    case 'tank':
      game.message = s.tankDrained
        ? 'Empty glass, and the plate the water hid: tide heights, then the hour.'
        : 'Green water fills the tide tank. Something pale is written behind it, unreadable.';
      playClick(); return null;
    case 'valve': {
      if (!s.valveOiled && s.selectedItem === 'oil-can') return report(game, oilValve(s), playClunk);
      const result = turnValve(s);
      if (result.ok) game.draining = true;
      return report(game, result, playDrain);
    }
    case 'keypad':
      if (s.locks.drawer) { game.message = 'The drawer stands open, felt nest empty.'; playClick(); }
      else { game.panel = 'keypad'; game.keypadEntry = ''; playClick(); }
      return null;
    case 'frieze': return report(game, revealFrieze(s), playBell);
    case 'dial-0': case 'dial-1': case 'dial-2':
      return report(game, turnDoorDial(s, Number(spot.id.slice(-1)), reverse ? -1 : 1), playDialTurn);
    case 'door-handle': {
      const result = tryDoorHandle(s);
      if (result.ok) { s.escapedInSeconds = game.elapsedSeconds(); playBell(); }
      return report(game, result, playClunk);
    }
    case 'lamp':
      game.message = 'The lamp burns steady. Focused through good glass, its light could read salt.';
      playClick(); return null;
    default: return null;
  }
}

export function handleClick(game, x, y, reverse) {
  if (game.state.escaped) { game.restart(); return; }
  if (game.panel) {
    if (inBox(x, y, PANEL_CLOSE)) { game.panel = null; playClick(); return; }
    if (game.panel === 'keypad') {
      const i = KEYPAD_KEYS.findIndex((_, idx) => inBox(x, y, keypadKeyBox(idx)));
      if (i >= 0) pressKeypadKey(game, KEYPAD_KEYS[i]);
    }
    return;
  }
  for (const slot of SLOT_BOXES) {
    if (inBox(x, y, slot) && game.state.inventory.includes(slot.item)) {
      if (slot.item === 'tide-log' && game.state.selectedItem === 'tide-log') {
        game.panel = 'tide-log'; playClick(); return;
      }
      selectItem(game.state, slot.item);
      game.message = game.state.selectedItem
        ? `${slot.item.replace('-', ' ')} in hand. Click where it belongs.${slot.item === 'tide-log' ? ' Click it again to read.' : ''}`
        : 'Hands empty.';
      playClick();
      return;
    }
  }
  if (inBox(x, y, HINT_BUTTON)) { game.showHint(); return; }
  const spot = hotspotAt(x, y);
  if (spot) clickRoomHotspot(game, spot, reverse);
}

export function handleKey(game, event) {
  if (game.state.escaped && (event.key === 'r' || event.key === 'R')) { game.restart(); return; }
  if (event.key === 'Escape') { game.panel = null; return; }
  if (game.panel === 'keypad') {
    if (/^[0-9]$/.test(event.key)) pressKeypadKey(game, event.key);
    else if (event.key === 'Enter') pressKeypadKey(game, '⏎');
    else if (event.key === 'Backspace') game.keypadEntry = game.keypadEntry.slice(0, -1);
    return;
  }
  if (event.key === 'h' || event.key === 'H') game.showHint();
  if (['1', '2', '3'].includes(event.key)) {
    const index = Number(event.key) - 1;
    report(game, turnDoorDial(game.state, index, event.shiftKey ? -1 : 1), playDialTurn);
  }
}
