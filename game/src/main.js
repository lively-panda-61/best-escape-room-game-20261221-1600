// main.js — boots THE PEACOCK SUITE: one canvas, the state machine, the
// room/panel/HUD renderers, synthesized sound, and mouse + keyboard input.

import { createGame, dispatch } from './game-state.js';
import { drawRoom } from './room-renderer.js';
import { drawPanel } from './panel-renderer.js';
import { drawHud } from './hud-renderer.js';
import { createSoundEngine } from './sound-effects.js';
import { createInputHandler } from './input-handler.js';
import { STAGE } from './layout.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const state = createGame(performance.now());
const sound = createSoundEngine();

function act(action) {
  const events = dispatch(state, action, performance.now());
  for (const event of events) {
    if (event === 'waltz-start') sound.startWaltz();
    else if (event === 'reset') sound.stopWaltz();
    else sound.play(event);
  }
  return events;
}

const input = createInputHandler({
  state,
  act,
  onSoundToggle() {
    const on = sound.toggle();
    if (on && state.gramophoneWound && !state.escaped) sound.startWaltz();
  },
});

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * STAGE.width,
    y: (event.clientY - rect.top) / rect.height * STAGE.height,
  };
}

canvas.addEventListener('pointerdown', (event) => {
  sound.unlockAudio();
  const { x, y } = canvasPoint(event);
  input.handleClick(x, y);
});

window.addEventListener('keydown', (event) => {
  sound.unlockAudio();
  if (input.handleKey(event.key, event.shiftKey)) event.preventDefault();
});

function frame(now) {
  ctx.clearRect(0, 0, STAGE.width, STAGE.height);
  drawRoom(ctx, state, now, input.focusTarget);
  drawPanel(ctx, state, now);
  drawHud(ctx, state, now, sound.enabled);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for automated playthrough checks; harmless in normal play.
window.__peacockSuite = { state, act, input };
