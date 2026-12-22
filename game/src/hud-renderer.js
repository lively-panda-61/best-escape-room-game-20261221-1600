// hud-renderer.js — the frame around the room: title bar with objective,
// timer and buttons; the message strip; and the inventory of found items.

import { TOP_BAR, MESSAGE_BAR, INVENTORY_BAR, BUTTONS, inventorySlot } from './layout.js';
import { PALETTE, roundRect, drawItemIcon, drawSymbol } from './prop-icons.js';
import { GAME_TITLE, ITEMS } from './puzzle-data.js';
import { currentObjective, hintAvailable, elapsedSeconds } from './game-state.js';
import { formatClock } from './panel-text.js';

export function drawHud(ctx, state, now, soundOn) {
  drawTopBar(ctx, state, now, soundOn);
  drawMessageBar(ctx, state);
  drawInventoryBar(ctx, state, now);
}

function drawTopBar(ctx, state, now, soundOn) {
  const grad = ctx.createLinearGradient(0, 0, 0, TOP_BAR.h);
  grad.addColorStop(0, '#0e3a3d');
  grad.addColorStop(1, '#062022');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, TOP_BAR.w, TOP_BAR.h);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(0, TOP_BAR.h - 3, TOP_BAR.w, 3);
  drawSymbol(ctx, 'fan', 34, 30, 17);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.goldLight;
  ctx.font = '700 25px Georgia, serif';
  ctx.fillText(GAME_TITLE, 62, 22);
  ctx.font = 'italic 14.5px Georgia, serif';
  ctx.fillStyle = '#9fc6bd';
  ctx.fillText('Wind the gramophone — the waltz sings the safe code', 63, 43);
  // Objective, centred.
  ctx.textAlign = 'center';
  ctx.font = '700 16.5px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`Objective: ${currentObjective(state)}`, 668, 29);
  // Timer.
  ctx.font = '700 22px "Courier New", monospace';
  ctx.fillStyle = PALETTE.goldLight;
  ctx.textAlign = 'right';
  ctx.fillText(formatClock(elapsedSeconds(state, now)), 972, 29);
  drawTopButton(ctx, BUTTONS.hint, hintAvailable(state, now), 'HINT');
  drawTopButton(ctx, BUTTONS.sound, soundOn, soundOn ? 'SOUND ♪' : 'MUTED');
  drawTopButton(ctx, BUTTONS.reset, true, 'RESET');
}

function drawTopButton(ctx, rect, enabled, label) {
  ctx.save();
  ctx.globalAlpha = enabled ? 1 : 0.42;
  const grad = ctx.createLinearGradient(0, rect.y, 0, rect.y + rect.h);
  grad.addColorStop(0, '#1d4a44');
  grad.addColorStop(1, '#0f2e2a');
  ctx.fillStyle = grad;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 9); ctx.fill();
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
  ctx.restore();
}

function drawMessageBar(ctx, state) {
  ctx.fillStyle = '#0a2426';
  ctx.fillRect(MESSAGE_BAR.x, MESSAGE_BAR.y, MESSAGE_BAR.w, MESSAGE_BAR.h);
  ctx.fillStyle = 'rgba(201,162,75,0.7)';
  ctx.fillRect(0, MESSAGE_BAR.y, 1280, 2);
  ctx.font = 'italic 18.5px Georgia, serif';
  ctx.fillStyle = PALETTE.cream;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(state.message, 640, MESSAGE_BAR.y + 21);
}

function drawInventoryBar(ctx, state, now) {
  const grad = ctx.createLinearGradient(0, INVENTORY_BAR.y, 0, 720);
  grad.addColorStop(0, '#0e3a3d');
  grad.addColorStop(1, '#051a1c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, INVENTORY_BAR.y, 1280, INVENTORY_BAR.h);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(0, INVENTORY_BAR.y, 1280, 3);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.goldLight;
  ctx.font = '700 17px Georgia, serif';
  ctx.fillText('INVENTORY', 28, 668);
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillStyle = '#9fc6bd';
  ctx.fillText('click an item, then click where it belongs', 28, 692);
  ctx.textAlign = 'right';
  ctx.fillText('Tab + Enter · 1–4 items · Esc close · H hint', 1252, 692);
  const order = ['winding-key', 'candle', 'magnifier', 'postcard'];
  order.forEach((item, i) => {
    const slot = inventorySlot(i);
    const held = state.inventory.includes(item);
    const selected = state.selectedItem === item;
    ctx.fillStyle = selected ? 'rgba(201,162,75,0.30)' : 'rgba(255,255,255,0.05)';
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 11); ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.goldLight : 'rgba(201,162,75,0.55)';
    ctx.lineWidth = selected ? 3.4 : 1.8;
    ctx.stroke();
    if (held) {
      drawItemIcon(ctx, item, slot.x + 34, slot.y + slot.h / 2, 23, now);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 16.5px Georgia, serif';
      ctx.fillText(ITEMS[item].label, slot.x + 64, slot.y + 24);
      ctx.font = '13px Georgia, serif';
      ctx.fillStyle = '#9fc6bd';
      ctx.fillText(selected ? 'selected ✓' : `key ${i + 1}`, slot.x + 64, slot.y + 44);
    } else {
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(159,198,189,0.45)';
      ctx.font = 'italic 15px Georgia, serif';
      ctx.fillText('· not found yet ·', slot.x + slot.w / 2, slot.y + slot.h / 2 + 1);
    }
  });
}
