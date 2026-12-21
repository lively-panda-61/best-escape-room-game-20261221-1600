// Boot and frame loop for The Ninth Bell. State lives in state.js, the
// clue chain in puzzles.js, the room in room-art.js; this file only
// wires them to the canvas and the clock.
import { createGameState } from './state.js';
import { hintForStalledRoom } from './puzzles.js';
import { hotspotAt } from './hotspots.js';
import { drawRoom } from './room-art.js';
import { drawHud, drawMessage } from './hud.js';
import { drawKeypadPanel, drawTideLogPanel, drawEscapePanel } from './panels.js';
import { canvasPoint, handleClick, handleKey } from './input.js';

const BELL_SECONDS = 600;
const canvas = document.getElementById('room');
const ctx = canvas.getContext('2d');
document.getElementById('fallback').remove();

const game = {
  state: createGameState(),
  panel: null,
  keypadEntry: '',
  message: 'Locked in the tide-keeper\u2019s vault. Three locks, one room — start by looking closely.',
  hoverSpot: null,
  draining: false,
  drainProgress: 0,
  valveAngle: 0,
  shakeUntil: 0,
  startedAt: performance.now(),
  elapsedSeconds() { return (performance.now() - this.startedAt) / 1000; },
  showHint() {
    const hint = hintForStalledRoom(this.state, this.state.secondsSinceProgress, this.state.fruitlessClicks);
    this.message = hint ?? 'No hint yet — the room only helps once you have truly stalled.';
  },
  restart() {
    this.state = createGameState();
    this.panel = null;
    this.keypadEntry = '';
    this.draining = false;
    this.drainProgress = 0;
    this.valveAngle = 0;
    this.startedAt = performance.now();
    this.message = 'Locked in again. Three locks, one room — you know where to look.';
  },
};

canvas.addEventListener('pointermove', (event) => {
  const point = canvasPoint(canvas, event);
  game.hoverSpot = game.panel ? null : hotspotAt(point.x, point.y);
  canvas.style.cursor = game.hoverSpot ? 'pointer' : 'default';
});
canvas.addEventListener('click', (event) => {
  const point = canvasPoint(canvas, event);
  handleClick(game, point.x, point.y, event.shiftKey);
});
canvas.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  const point = canvasPoint(canvas, event);
  handleClick(game, point.x, point.y, true);
});
window.addEventListener('keydown', (event) => handleKey(game, event));

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const state = game.state;
  if (!state.escaped) state.secondsSinceProgress += dt;
  if (game.draining && game.drainProgress < 1) {
    game.drainProgress = Math.min(1, game.drainProgress + dt / 1.6);
    game.valveAngle += dt * 5;
  }
  const view = {
    drainProgress: game.drainProgress,
    valveAngle: game.valveAngle,
    secondsLeft: BELL_SECONDS - game.elapsedSeconds(),
    hint: hintForStalledRoom(state, state.secondsSinceProgress, state.fruitlessClicks),
  };
  drawRoom(ctx, state, view, now / 1000, game.hoverSpot);
  drawHud(ctx, state, view);
  if (game.panel === 'keypad') {
    drawKeypadPanel(ctx, game.keypadEntry, Math.max(0, (game.shakeUntil - now) / 350));
  } else if (game.panel === 'tide-log') {
    drawTideLogPanel(ctx);
  } else if (state.escaped) {
    drawEscapePanel(ctx, state.escapedInSeconds ?? game.elapsedSeconds());
  }
  drawMessage(ctx, game.message, game.hoverSpot?.label);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
