// panel-renderer.js — the four close-up panels (padlock wheels, safe keypad,
// feather dials, magnified postcard) and the escape card. Panels dim the
// room but never hide it: the suite stays readable behind every lock.

import {
  PANELS, panelCloseButton, padlockWheel, padlockOpenButton,
  keypadDisplay, keypadButton, dialWheel, dialTurnButton, winPlayAgainButton,
} from './layout.js';
import { PALETTE, roundRect, drawSymbol, drawItemIcon } from './prop-icons.js';
import { DIAL_ORDER, SYMBOL_LABELS, elapsedText } from './panel-text.js';

export function drawPanel(ctx, state, now) {
  if (state.escaped) return drawEscapeCard(ctx, state);
  if (!state.panel) return;
  ctx.save();
  ctx.fillStyle = 'rgba(4,18,20,0.58)';
  ctx.fillRect(0, 56, 1280, 544);
  const p = PANELS[state.panel];
  const shake = state.shakeTarget === state.panel && now - state.lastShakeAt < 420
    ? Math.sin((now - state.lastShakeAt) / 28) * 6 : 0;
  ctx.translate(shake, 0);
  const card = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
  card.addColorStop(0, '#123f42');
  card.addColorStop(1, '#082528');
  ctx.fillStyle = card;
  roundRect(ctx, p.x, p.y, p.w, p.h, 18); ctx.fill();
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.strokeStyle = 'rgba(238,221,154,0.4)'; ctx.lineWidth = 1.6;
  roundRect(ctx, p.x + 9, p.y + 9, p.w - 18, p.h - 18, 13); ctx.stroke();
  const close = panelCloseButton(state.panel);
  ctx.fillStyle = PALETTE.burgundy;
  roundRect(ctx, close.x, close.y, close.w, close.h, 9); ctx.fill();
  ctx.strokeStyle = PALETTE.goldLight; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 21px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('✕', close.x + close.w / 2, close.y + close.h / 2 + 1);
  if (state.panel === 'padlock') drawPadlockPanel(ctx, state, p);
  if (state.panel === 'keypad') drawKeypadPanel(ctx, state, p);
  if (state.panel === 'dials') drawDialPanel(ctx, state, p);
  if (state.panel === 'postcard') drawPostcardPanel(ctx, state, p, now);
  ctx.restore();
}

function panelTitle(ctx, p, title, subtitle) {
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.goldLight;
  ctx.font = '700 31px Georgia, serif';
  ctx.fillText(title, p.x + p.w / 2, p.y + 50);
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillStyle = '#cfe6dd';
  ctx.fillText(subtitle, p.x + p.w / 2, p.y + 80);
}

function drawPadlockPanel(ctx, state, p) {
  panelTitle(ctx, p, '1 · WARDROBE PADLOCK', 'Four brass wheels. The breakfast menu is priced in plain sight.');
  // Shackle and body behind the wheels.
  ctx.beginPath(); ctx.arc(p.x + p.w / 2, p.y + 196, 92, Math.PI, 0);
  ctx.strokeStyle = '#d9d9d9'; ctx.lineWidth = 22; ctx.stroke();
  const body = ctx.createLinearGradient(0, p.y + 180, 0, p.y + 330);
  body.addColorStop(0, '#a87f2e');
  body.addColorStop(1, '#6e5216');
  ctx.fillStyle = body;
  roundRect(ctx, p.x + 92, p.y + 178, p.w - 184, 168, 16); ctx.fill();
  ctx.strokeStyle = '#4c380e'; ctx.lineWidth = 3; ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const wheel = padlockWheel(i);
    ctx.fillStyle = '#f7ecd2';
    roundRect(ctx, wheel.x, wheel.y, wheel.w, wheel.h, 12); ctx.fill();
    ctx.strokeStyle = PALETTE.goldDark; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = PALETTE.burgundy;
    ctx.font = '700 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('▲', wheel.x + wheel.w / 2, wheel.y + 30);
    ctx.fillText('▼', wheel.x + wheel.w / 2, wheel.y + wheel.h - 14);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '700 58px Georgia, serif';
    ctx.fillText(String(state.padlockDigits[i]), wheel.x + wheel.w / 2, wheel.y + 82);
  }
  drawGoldButton(ctx, padlockOpenButton(), 'OPEN PADLOCK');
}

function drawKeypadPanel(ctx, state, p) {
  panelTitle(ctx, p, '2 · SAFE KEYPAD', 'The waltz sings four golden notes. The stopped clock agrees.');
  const display = keypadDisplay();
  ctx.fillStyle = '#0a2a22';
  roundRect(ctx, display.x, display.y, display.w, display.h, 10); ctx.fill();
  ctx.strokeStyle = '#7dffc9'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.font = '700 38px "Courier New", monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#7dffc9';
  ctx.fillText(state.keypadEntry.padEnd(4, '·').split('').join(' '),
    display.x + display.w / 2, display.y + display.h / 2 + 2);
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLEAR', '0', 'ENTER'];
  labels.forEach((label, i) => {
    const b = keypadButton(i);
    const isEnter = label === 'ENTER';
    const isClear = label === 'CLEAR';
    const grad = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
    grad.addColorStop(0, isEnter ? '#1d7a52' : isClear ? '#82283c' : '#1d4a44');
    grad.addColorStop(1, isEnter ? '#0f4a30' : isClear ? '#571826' : '#0f2e2a');
    ctx.fillStyle = grad;
    roundRect(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(238,221,154,0.7)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = label.length > 1 ? '700 17px Georgia, serif' : '700 30px Georgia, serif';
    ctx.fillText(label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  });
}

function drawDialPanel(ctx, state, p) {
  panelTitle(ctx, p, '3 · FEATHER DIALS', state.postcardRead
    ? 'The postcard order: FAN · EYE · FEATHER · CROWN. Click a dial to turn it.'
    : 'Four peacock symbols. Somewhere, their order is written down.');
  for (let i = 0; i < 4; i++) {
    const wheel = dialWheel(i);
    const cx = wheel.x + wheel.w / 2;
    ctx.beginPath(); ctx.arc(cx, wheel.y + 62, 58, 0, Math.PI * 2);
    ctx.fillStyle = '#2a1c10'; ctx.fill();
    ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, wheel.y + 62, 49, 0, Math.PI * 2);
    const face = ctx.createRadialGradient(cx - 14, wheel.y + 44, 6, cx, wheel.y + 62, 52);
    face.addColorStop(0, '#f9efd6');
    face.addColorStop(1, '#d9c08a');
    ctx.fillStyle = face; ctx.fill();
    drawSymbol(ctx, state.dialSymbols[i], cx, wheel.y + 62, 30);
    ctx.beginPath();
    ctx.moveTo(cx, wheel.y - 2);
    ctx.lineTo(cx - 9, wheel.y - 18);
    ctx.lineTo(cx + 9, wheel.y - 18);
    ctx.closePath();
    ctx.fillStyle = PALETTE.goldLight; ctx.fill();
    ctx.font = '700 19px Georgia, serif';
    ctx.fillStyle = PALETTE.goldLight;
    ctx.textAlign = 'center';
    ctx.fillText(SYMBOL_LABELS[state.dialSymbols[i]], cx, wheel.y + 146);
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = '#9fc6bd';
    ctx.fillText(`dial ${i + 1} · click to turn`, cx, wheel.y + 168);
  }
  drawGoldButton(ctx, dialTurnButton(), 'TURN THE HANDLE');
}

function drawPostcardPanel(ctx, state, p, now) {
  panelTitle(ctx, p, 'THE FADED POSTCARD', 'Through the magnifier, the ghost ink turns legible.');
  ctx.save();
  ctx.translate(p.x + p.w / 2, p.y + 238);
  ctx.rotate(-0.015);
  const card = ctx.createLinearGradient(-260, -130, 260, 130);
  card.addColorStop(0, '#f9efd6');
  card.addColorStop(1, '#e8d5ac');
  ctx.fillStyle = card;
  roundRect(ctx, -262, -132, 524, 264, 10); ctx.fill();
  ctx.strokeStyle = PALETTE.goldDark; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(28,23,16,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(30, -116); ctx.lineTo(30, 116); ctx.stroke();
  drawSymbol(ctx, 'fan', -128, -34, 62);
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillStyle = '#5a4632';
  ctx.textAlign = 'center';
  ctx.fillText('Greetings from the', -128, 62);
  ctx.fillText('Peacock Suite', -128, 88);
  ctx.textAlign = 'left';
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('Dearest — when the', 52, -84);
  ctx.fillText('waltz stops, turn', 52, -54);
  ctx.fillText('the feathers:', 52, -24);
  ctx.restore();
  // The order, big and unmissable.
  DIAL_ORDER.forEach((symbol, i) => {
    const cx = p.x + 128 + i * 124;
    const cy = p.y + 238 + 74;
    ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(110,31,46,0.9)'; ctx.fill();
    ctx.strokeStyle = PALETTE.goldLight; ctx.lineWidth = 2.4; ctx.stroke();
    drawSymbol(ctx, symbol, cx, cy, 20);
    ctx.font = '700 16px Georgia, serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(SYMBOL_LABELS[symbol], cx, cy + 54);
    if (i < 3) {
      ctx.font = '700 26px Georgia, serif';
      ctx.fillStyle = PALETTE.goldLight;
      ctx.fillText('›', cx + 62, cy + 8);
    }
  });
  drawItemIcon(ctx, 'magnifier', p.x + p.w - 76, p.y + 118, 34, now);
}

export function drawGoldButton(ctx, rect, label) {
  const grad = ctx.createLinearGradient(0, rect.y, 0, rect.y + rect.h);
  grad.addColorStop(0, PALETTE.goldLight);
  grad.addColorStop(1, PALETTE.gold);
  ctx.fillStyle = grad;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12); ctx.fill();
  ctx.strokeStyle = PALETTE.goldDark; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#3a2a08';
  ctx.font = '700 21px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
}

function drawEscapeCard(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(4,18,20,0.42)';
  ctx.fillRect(0, 56, 1280, 544);
  const p = { x: 340, y: 150, w: 600, h: 400 };
  const card = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
  card.addColorStop(0, '#164a4e');
  card.addColorStop(1, '#082528');
  ctx.fillStyle = card;
  roundRect(ctx, p.x, p.y, p.w, p.h, 20); ctx.fill();
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 4; ctx.stroke();
  drawSymbol(ctx, 'fan', p.x + p.w / 2, p.y + 84, 46);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.goldLight;
  ctx.font = '700 42px Georgia, serif';
  ctx.fillText('YOU ESCAPED!', p.x + p.w / 2, p.y + 178);
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillStyle = '#cfe6dd';
  ctx.fillText('The Peacock Suite door swings wide — the waltz plays you out,', p.x + p.w / 2, p.y + 216);
  ctx.fillText('and the hotel cat pretends she meant to let you go.', p.x + p.w / 2, p.y + 244);
  ctx.font = '700 23px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`Time ${elapsedText(state)} · Moves ${state.moves} · Cat pets ${state.catPets}`,
    p.x + p.w / 2, p.y + 296);
  drawGoldButton(ctx, winPlayAgainButton(), 'PLAY AGAIN');
  ctx.restore();
}
