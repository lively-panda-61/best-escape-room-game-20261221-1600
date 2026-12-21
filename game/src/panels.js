// Close-up panels that open over the room: the keypad you type on, the
// tide log you read, and the dawn you escape into.
import { roundedRect, drawSymbol } from './room-art.js';

export const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⏎'];
export const keypadKeyBox = (i) => ({
  x: 512 + (i % 3) * 92, y: 322 + Math.floor(i / 3) * 66, w: 80, h: 56,
});
export const PANEL_CLOSE = { x: 788, y: 150, w: 44, h: 44 };

function panelShell(ctx, title) {
  ctx.fillStyle = 'rgba(4,12,17,.62)'; ctx.fillRect(0, 56, 1280, 568);
  ctx.fillStyle = '#10262f';
  roundedRect(ctx, 440, 138, 400, 510, 16); ctx.fill();
  ctx.strokeStyle = '#d9ab3c'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#ecd9a8'; ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(title, 640, 176);
  ctx.fillStyle = '#3a2c18';
  roundedRect(ctx, PANEL_CLOSE.x, PANEL_CLOSE.y, PANEL_CLOSE.w, PANEL_CLOSE.h, 9); ctx.fill();
  ctx.strokeStyle = '#d9ab3c'; ctx.stroke();
  ctx.fillStyle = '#f2e6c4'; ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('✕', PANEL_CLOSE.x + 22, PANEL_CLOSE.y + 23);
}

export function drawKeypadPanel(ctx, entered, shake) {
  panelShell(ctx, '🔢 KEYPAD · LOCK 2');
  ctx.save();
  if (shake > 0) ctx.translate(Math.sin(shake * 40) * 6, 0);
  ctx.fillStyle = '#0a1418';
  roundedRect(ctx, 512, 216, 256, 76, 10); ctx.fill();
  ctx.strokeStyle = '#7fe0c3'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#7fe0c3'; ctx.font = 'bold 44px monospace'; ctx.textAlign = 'center';
  const shown = (entered + '····').slice(0, 4).split('').join(' ');
  ctx.fillText(shown, 640, 256);
  ctx.fillStyle = '#b9cdd2'; ctx.font = '16px Georgia, serif';
  ctx.fillText('four digits · type or click · Esc closes', 640, 312);
  KEYPAD_KEYS.forEach((key, i) => {
    const box = keypadKeyBox(i);
    ctx.fillStyle = key === '⏎' ? '#2e6b4f' : key === 'C' ? '#6e2f2a' : '#1d3d47';
    roundedRect(ctx, box.x, box.y, box.w, box.h, 10); ctx.fill();
    ctx.strokeStyle = '#d9ab3c'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = '#f2e6c4'; ctx.font = 'bold 28px Georgia, serif';
    ctx.fillText(key, box.x + box.w / 2, box.y + box.h / 2 + 1);
  });
  ctx.restore();
}

export function drawTideLogPanel(ctx) {
  panelShell(ctx, '📜 THE KEEPER’S TIDE LOG');
  ctx.fillStyle = '#ecd9a8';
  roundedRect(ctx, 486, 216, 308, 360, 8); ctx.fill();
  ctx.fillStyle = '#33220f'; ctx.textAlign = 'left';
  ctx.font = 'italic 19px Georgia, serif';
  const lines = [
    'Last entry, in a shaking hand:',
    '',
    '“The drawer keeps the lens.',
    'Its code is no secret to',
    'anyone who reads this room:',
    '',
    '   the three high-water',
    '   heights, in order,',
    '   then the hour the',
    '   tide clock stopped.”',
    '',
    'High water tonight:',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 516, 252 + i * 27));
  ctx.font = 'bold 34px Georgia, serif'; ctx.fillStyle = '#8a3b1e';
  ctx.textAlign = 'center';
  ctx.fillText('4    1    7', 640, 592);
  drawSymbol(ctx, 'wave', 640, 552, 22, '#2e7d8c');
}

export function drawEscapePanel(ctx, secondsTaken) {
  ctx.fillStyle = 'rgba(20,16,6,.45)'; ctx.fillRect(0, 56, 1280, 568);
  ctx.fillStyle = 'rgba(16,38,47,.94)';
  roundedRect(ctx, 340, 196, 600, 300, 18); ctx.fill();
  ctx.strokeStyle = '#ffd678'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffd678'; ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🌅 YOU ARE OUT', 640, 262);
  ctx.fillStyle = '#f2e6c4'; ctx.font = '20px Georgia, serif';
  ctx.fillText('Three locks, one room, and the ninth bell', 640, 322);
  ctx.fillText('still un-rung behind you.', 640, 352);
  const mins = Math.floor(secondsTaken / 60), secs = Math.floor(secondsTaken % 60);
  ctx.font = 'bold 22px Georgia, serif'; ctx.fillStyle = '#7fe0a8';
  ctx.fillText(`escaped in ${mins}:${String(secs).padStart(2, '0')}`, 640, 404);
  ctx.fillStyle = '#b9cdd2'; ctx.font = '17px Georgia, serif';
  ctx.fillText('press R or click anywhere to play again', 640, 448);
}
