// Top objective bar and the inventory strip: what you have found, which
// item is in hand, how many locks stand, and the hint that only appears
// once the room has stalled.
import { ITEM_LABELS } from './state.js';
import { drawItemIcon, roundedRect } from './room-art.js';

export const INVENTORY_SLOTS = ['brass-key', 'oil-can', 'tide-log', 'sun-lens'];
export const SLOT_BOXES = INVENTORY_SLOTS.map((item, i) => ({
  item, x: 196 + i * 168, y: 632, w: 156, h: 76,
}));
export const HINT_BUTTON = { x: 1086, y: 640, w: 168, h: 58 };

function lockPips(ctx, state) {
  const locks = [
    ['1 CABINET', state.locks.cabinet],
    ['2 KEYPAD', state.locks.drawer],
    ['3 DOOR', state.locks.door],
  ];
  locks.forEach(([label, open], i) => {
    const x = 856 + i * 138;
    ctx.fillStyle = open ? '#2e6b4f' : '#3a2c18';
    roundedRect(ctx, x, 12, 126, 32, 8); ctx.fill();
    ctx.strokeStyle = open ? '#7fe0a8' : '#d9ab3c'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = '#f2e6c4'; ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${open ? '✓' : '🔒'} ${label}`, x + 63, 29);
  });
}

export function drawHud(ctx, state, view) {
  ctx.fillStyle = '#0b2027'; ctx.fillRect(0, 0, 1280, 56);
  ctx.fillStyle = '#ecd9a8'; ctx.font = 'bold 25px Georgia, serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('🔔 THE NINTH BELL', 18, 29);
  ctx.font = '15px Georgia, serif'; ctx.fillStyle = '#b9cdd2';
  const mins = Math.max(0, Math.floor(view.secondsLeft / 60));
  const secs = Math.max(0, Math.floor(view.secondsLeft % 60));
  ctx.fillText(state.escaped ? 'escaped before the bell' : `ninth bell in ${mins}:${String(secs).padStart(2, '0')}`, 330, 30);
  lockPips(ctx, state);

  ctx.fillStyle = '#0b2027'; ctx.fillRect(0, 624, 1280, 96);
  ctx.strokeStyle = '#2c4a52'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 624); ctx.lineTo(1280, 624); ctx.stroke();
  ctx.fillStyle = '#ecd9a8'; ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 18, 650);
  ctx.font = '13px Georgia, serif'; ctx.fillStyle = '#93aeb5';
  ctx.fillText('click an item,', 18, 674);
  ctx.fillText('then its lock', 18, 692);

  for (const slot of SLOT_BOXES) {
    const held = state.inventory.includes(slot.item);
    const selected = state.selectedItem === slot.item;
    ctx.fillStyle = selected ? '#4a3a16' : '#132e37';
    roundedRect(ctx, slot.x, slot.y, slot.w, slot.h, 9); ctx.fill();
    ctx.strokeStyle = selected ? '#ffd678' : held ? '#d9ab3c' : '#33525c';
    ctx.lineWidth = selected ? 3.5 : 2; ctx.stroke();
    if (held) {
      drawItemIcon(ctx, slot.item, slot.x + 38, slot.y + 38, 46);
      ctx.fillStyle = '#f2e6c4'; ctx.font = 'bold 16px Georgia, serif';
      ctx.textAlign = 'left';
      const words = ITEM_LABELS[slot.item].split(' ');
      words.forEach((word, i) => ctx.fillText(word, slot.x + 72, slot.y + 30 + i * 20));
      if (selected) {
        ctx.fillStyle = '#ffd678'; ctx.font = 'bold 12px Georgia, serif';
        ctx.fillText('IN HAND', slot.x + 72, slot.y + 66);
      }
    } else {
      ctx.fillStyle = '#5d7a82'; ctx.font = '15px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('· empty ·', slot.x + slot.w / 2, slot.y + 40);
    }
  }

  const hintReady = Boolean(view.hint);
  ctx.fillStyle = hintReady ? '#6e4a12' : '#132e37';
  roundedRect(ctx, HINT_BUTTON.x, HINT_BUTTON.y, HINT_BUTTON.w, HINT_BUTTON.h, 9); ctx.fill();
  ctx.strokeStyle = hintReady ? '#ffd678' : '#33525c'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = hintReady ? '#ffe9b0' : '#5d7a82';
  ctx.font = 'bold 16px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(hintReady ? '💡 HINT (H)' : 'hint locked', HINT_BUTTON.x + HINT_BUTTON.w / 2, HINT_BUTTON.y + 24);
  ctx.font = '12px Georgia, serif';
  ctx.fillText(hintReady ? 'the room has stalled' : 'until the room stalls', HINT_BUTTON.x + HINT_BUTTON.w / 2, HINT_BUTTON.y + 44);
}

export function drawMessage(ctx, message, hoverLabel) {
  ctx.fillStyle = 'rgba(6,18,24,.88)';
  roundedRect(ctx, 270, 582, 720, 36, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(217,171,60,.65)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#f2e6c4'; ctx.font = '16px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const text = hoverLabel ? `${hoverLabel} — ${message}` : message;
  ctx.fillText(text.length > 86 ? `${text.slice(0, 85)}…` : text, 630, 601);
}
