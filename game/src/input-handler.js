// input-handler.js — mouse and keyboard, translated into state-machine
// actions. Clicking a prop does the obvious thing with the selected item;
// Tab walks the room's hotspots and Enter activates them, so the whole
// escape is playable without a mouse.

import {
  PROPS, BUTTONS, FOCUS_ORDER, pointInRect, inventorySlot, panelCloseButton,
  padlockWheel, padlockOpenButton, keypadButton, dialWheel, dialTurnButton,
  winPlayAgainButton,
} from './layout.js';

const ITEM_ORDER = ['winding-key', 'candle', 'magnifier', 'postcard'];

export function createInputHandler({ state, act, onSoundToggle }) {
  let focusIndex = -1;
  let padlockCursor = 0;

  function activateProp(target) {
    if (target === 'wardrobe') {
      act(state.wardrobeOpen
        ? { type: 'examine', target: 'wardrobe' }
        : { type: 'open-panel', panel: 'padlock' });
    } else if (target === 'safe') {
      act({ type: 'open-panel', panel: 'keypad' });
    } else if (target === 'door') {
      act({ type: 'use-on', target: 'door' });
    } else if (target === 'gramophone') {
      act({ type: 'use-on', target: 'gramophone' });
    } else {
      act({ type: 'examine', target });
    }
  }

  function clickInventory(index) {
    const item = ITEM_ORDER[index];
    if (!state.inventory.includes(item)) return;
    // Magnifier + postcard combine in either click order.
    const pair = { magnifier: 'postcard', postcard: 'magnifier' };
    if (state.selectedItem === pair[item] && state.inventory.includes(pair[item])) {
      if (item === 'postcard') act({ type: 'use-on', target: 'postcard' });
      else {
        act({ type: 'select-item', item: 'magnifier' });
        act({ type: 'use-on', target: 'postcard' });
      }
      return;
    }
    if (item === 'postcard' && state.selectedItem !== 'magnifier' && state.postcardRead) {
      act({ type: 'examine', target: 'postcard' });
      return;
    }
    act({ type: 'select-item', item });
  }

  function clickPanel(x, y) {
    const panel = state.panel;
    if (pointInRect(x, y, panelCloseButton(panel))) {
      act({ type: 'close-panel' });
      return true;
    }
    if (panel === 'padlock') {
      for (let i = 0; i < 4; i++) {
        const wheel = padlockWheel(i);
        if (pointInRect(x, y, wheel)) {
          act({ type: 'padlock-step', index: i, delta: y < wheel.y + wheel.h / 2 ? 1 : -1 });
          return true;
        }
      }
      if (pointInRect(x, y, padlockOpenButton())) act({ type: 'padlock-try' });
      return true;
    }
    if (panel === 'keypad') {
      const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLEAR', '0', 'ENTER'];
      for (let i = 0; i < 12; i++) {
        if (pointInRect(x, y, keypadButton(i))) {
          if (labels[i] === 'CLEAR') act({ type: 'keypad-clear' });
          else if (labels[i] === 'ENTER') act({ type: 'keypad-enter' });
          else act({ type: 'keypad-press', digit: labels[i] });
          return true;
        }
      }
      return true;
    }
    if (panel === 'dials') {
      for (let i = 0; i < 4; i++) {
        if (pointInRect(x, y, dialWheel(i))) {
          act({ type: 'dial-cycle', index: i });
          return true;
        }
      }
      if (pointInRect(x, y, dialTurnButton())) act({ type: 'dial-try' });
      return true;
    }
    return true; // postcard panel: any click keeps it open except ✕ / Esc
  }

  return {
    get focusTarget() {
      return focusIndex >= 0 ? FOCUS_ORDER[focusIndex] : null;
    },
    handleClick(x, y) {
      if (pointInRect(x, y, BUTTONS.hint)) { act({ type: 'hint' }); return; }
      if (pointInRect(x, y, BUTTONS.sound)) { onSoundToggle(); return; }
      if (pointInRect(x, y, BUTTONS.reset)) { act({ type: 'reset' }); return; }
      if (state.escaped) {
        if (pointInRect(x, y, winPlayAgainButton())) act({ type: 'reset' });
        return;
      }
      if (state.panel) { clickPanel(x, y); return; }
      for (let i = 0; i < 4; i++) {
        if (pointInRect(x, y, inventorySlot(i))) { clickInventory(i); return; }
      }
      // Smallest props first so the cat wins over the rug and door.
      for (const target of ['cat', 'clock', 'poster', 'gramophone', 'safe', 'wardrobe', 'door', 'mirror']) {
        if (pointInRect(x, y, PROPS[target])) { activateProp(target); return; }
      }
    },
    handleKey(key, shiftKey) {
      if (key === 'Tab') {
        focusIndex = (focusIndex + (shiftKey ? -1 : 1) + FOCUS_ORDER.length) % FOCUS_ORDER.length;
        return true;
      }
      if (key === 'Escape') {
        if (state.panel) act({ type: 'close-panel' });
        return true;
      }
      if (key === 'Enter' || key === ' ') {
        if (state.panel === 'padlock') act({ type: 'padlock-try' });
        else if (state.panel === 'keypad') act({ type: 'keypad-enter' });
        else if (state.panel === 'dials') act({ type: 'dial-try' });
        else if (state.escaped) act({ type: 'reset' });
        else if (focusIndex >= 0) activateProp(FOCUS_ORDER[focusIndex]);
        return true;
      }
      if (key >= '1' && key <= '4' && !state.panel) {
        clickInventory(Number(key) - 1);
        return true;
      }
      if ((key === 'h' || key === 'H') && !state.panel) {
        act({ type: 'hint' });
        return true;
      }
      if (state.panel === 'keypad' && key >= '0' && key <= '9') {
        act({ type: 'keypad-press', digit: key });
        return true;
      }
      if (state.panel === 'keypad' && key === 'Backspace') {
        act({ type: 'keypad-clear' });
        return true;
      }
      if (state.panel === 'padlock' && key >= '0' && key <= '9') {
        act({ type: 'padlock-set', index: padlockCursor % 4, digit: Number(key) });
        padlockCursor += 1;
        return true;
      }
      if (state.panel === 'dials' && key >= '1' && key <= '4') {
        act({ type: 'dial-cycle', index: Number(key) - 1 });
        return true;
      }
      return false;
    },
  };
}
