// layout.js — the one 1280x720 stage: every prop rectangle and hotspot the
// renderer draws and the input handler clicks, so they can never drift apart.

export const STAGE = { width: 1280, height: 720 };
export const TOP_BAR = { x: 0, y: 0, w: 1280, h: 56 };
export const MESSAGE_BAR = { x: 0, y: 600, w: 1280, h: 40 };
export const INVENTORY_BAR = { x: 0, y: 640, w: 1280, h: 80 };

export const PROPS = {
  wardrobe: { x: 34, y: 118, w: 250, h: 442 },
  poster: { x: 306, y: 92, w: 176, h: 252 },
  gramophone: { x: 296, y: 330, w: 222, h: 230 },
  clock: { x: 500, y: 124, w: 122, h: 122 },
  safe: { x: 512, y: 268, w: 206, h: 292 },
  door: { x: 740, y: 92, w: 304, h: 468 },
  mirror: { x: 1066, y: 104, w: 182, h: 456 },
  cat: { x: 566, y: 512, w: 150, h: 76 },
};

export const PADLOCK_CENTER = { x: 159, y: 336 };
export const CLOCK_CENTER = { x: 561, y: 185, r: 58 };
export const SAFE_KEYPAD = { x: 620, y: 336, w: 76, h: 132 };
export const DIAL_CENTERS = [796, 868, 940, 1012].map((x) => ({ x, y: 306, r: 30 }));

export const BUTTONS = {
  hint: { x: 986, y: 10, w: 84, h: 36, label: 'HINT' },
  sound: { x: 1078, y: 10, w: 84, h: 36, label: 'SOUND' },
  reset: { x: 1170, y: 10, w: 96, h: 36, label: 'RESET' },
};

export function inventorySlot(index) {
  return { x: 330 + index * 158, y: 650, w: 146, h: 60 };
}

export const PANELS = {
  padlock: { x: 330, y: 142, w: 620, h: 410 },
  keypad: { x: 400, y: 118, w: 480, h: 452 },
  dials: { x: 290, y: 142, w: 700, h: 410 },
  postcard: { x: 330, y: 132, w: 620, h: 430 },
};

export function panelCloseButton(panel) {
  const p = PANELS[panel];
  return { x: p.x + p.w - 52, y: p.y + 14, w: 38, h: 38 };
}

export function padlockWheel(index) {
  return { x: 452 + index * 104, y: 300, w: 84, h: 118 };
}
export function padlockOpenButton() {
  return { x: 540, y: 452, w: 200, h: 56 };
}

export function keypadDisplay() {
  return { x: 500, y: 212, w: 280, h: 58 };
}
export function keypadButton(index) {
  // 0-8 digits 1-9, 9 = CLEAR, 10 = 0, 11 = ENTER
  const col = index % 3;
  const row = Math.floor(index / 3);
  return { x: 500 + col * 98, y: 286 + row * 66, w: 84, h: 56 };
}

export function dialWheel(index) {
  return { x: 356 + index * 152, y: 268, w: 128, h: 150 };
}
export function dialTurnButton() {
  return { x: 520, y: 452, w: 240, h: 56 };
}

export function winPlayAgainButton() {
  return { x: 540, y: 470, w: 200, h: 54 };
}

export function pointInRect(px, py, rect) {
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}

// Keyboard focus order over the room's hotspots (Tab / Shift+Tab, Enter).
export const FOCUS_ORDER = [
  'poster', 'wardrobe', 'gramophone', 'clock', 'safe', 'door', 'mirror', 'cat',
];
