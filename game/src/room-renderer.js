// room-renderer.js — draws the whole Peacock Suite in one frame: teal and
// gold art-deco walls, the three labelled locks, the breakfast-menu clue in
// plain sight, the gramophone whose waltz sings the safe code as golden
// notes, the stopped clock, the vanity mirror and the hotel cat.

import { PROPS, PADLOCK_CENTER, CLOCK_CENTER, SAFE_KEYPAD, DIAL_CENTERS } from './layout.js';
import { PALETTE, roundRect, drawSymbol, drawItemIcon, drawPlaque } from './prop-icons.js';
import { MENU_LINES, CLOCK_HOUR, CLOCK_MINUTE, SAFE_CODE } from './puzzle-data.js';

function shakeOffset(state, target, now) {
  if (state.shakeTarget !== target) return 0;
  const age = now - state.lastShakeAt;
  if (age > 420) return 0;
  return Math.sin(age / 28) * 6 * (1 - age / 420);
}

export function drawRoom(ctx, state, now, focusTarget) {
  drawWallsAndFloor(ctx);
  drawRug(ctx);
  drawChandelier(ctx, now);
  drawWardrobe(ctx, state, now);
  drawMenuPoster(ctx);
  drawGramophone(ctx, state, now);
  drawSafe(ctx, state, now);
  drawStoppedClock(ctx);
  if (state.gramophoneWound) drawSingingNotes(ctx, 454, 374, now);
  drawExitDoor(ctx, state, now);
  drawVanityMirror(ctx, state, now);
  drawHotelCat(ctx, 692, 562, now);
  drawDustMotes(ctx, now);
  if (focusTarget && PROPS[focusTarget]) {
    const r = PROPS[focusTarget];
    ctx.save();
    ctx.strokeStyle = PALETTE.goldLight;
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 7]);
    roundRect(ctx, r.x - 6, r.y - 6, r.w + 12, r.h + 12, 14);
    ctx.stroke();
    ctx.restore();
  }
}

function drawWallsAndFloor(ctx) {
  const wall = ctx.createLinearGradient(0, 56, 0, 470);
  wall.addColorStop(0, '#11484b');
  wall.addColorStop(0.6, PALETTE.teal);
  wall.addColorStop(1, '#0a2e31');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 56, 1280, 414);
  // Deco wall panels: gold pinstripes and stepped arches.
  ctx.strokeStyle = 'rgba(201,162,75,0.35)';
  ctx.lineWidth = 2;
  for (let x = 20; x < 1280; x += 160) {
    ctx.strokeRect(x, 76, 132, 372);
    ctx.beginPath();
    ctx.arc(x + 66, 76, 66, Math.PI, 0);
    ctx.stroke();
  }
  // Peacock-eye wallpaper motif, faint.
  ctx.fillStyle = 'rgba(63,193,168,0.10)';
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 16; col++) {
      const x = 46 + col * 80 + (row % 2) * 40;
      const y = 120 + row * 92;
      ctx.beginPath(); ctx.ellipse(x, y, 9, 15, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Wainscot rail.
  ctx.fillStyle = '#3a2413';
  ctx.fillRect(0, 452, 1280, 18);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(0, 452, 1280, 3);
  // Perspective floorboards.
  const floor = ctx.createLinearGradient(0, 470, 0, 600);
  floor.addColorStop(0, '#5a3a1e');
  floor.addColorStop(1, '#2e1c0d');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 470, 1280, 130);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let i = -8; i <= 8; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 74, 470);
    ctx.lineTo(640 + i * 150, 600);
    ctx.stroke();
  }
  for (const y of [492, 522, 560]) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
  }
  // Warm pool of chandelier light.
  const glow = ctx.createRadialGradient(640, 300, 60, 640, 340, 640);
  glow.addColorStop(0, 'rgba(255,214,140,0.20)');
  glow.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 56, 1280, 544);
}

function drawChandelier(ctx, now) {
  const cx = 640;
  ctx.save();
  ctx.strokeStyle = PALETTE.goldDark;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, 56); ctx.lineTo(cx, 92); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, 104, 52, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const x = cx - 64 + i * 32;
    const y = 96 + Math.abs(i - 2) * 7;
    const flicker = 0.85 + Math.sin(now / 160 + i * 1.7) * 0.15;
    const halo = ctx.createRadialGradient(x, y, 2, x, y, 34);
    halo.addColorStop(0, `rgba(255,220,150,${0.55 * flicker})`);
    halo.addColorStop(1, 'rgba(255,220,150,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(x, y, 34, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe9b0'; ctx.fill();
    ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 1.6; ctx.stroke();
  }
  ctx.restore();
}

function drawWardrobe(ctx, state, now) {
  const { x, y, w, h } = PROPS.wardrobe;
  ctx.save();
  ctx.translate(shakeOffset(state, 'padlock', now), 0);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + h + 8, w / 2, 14, 0, 0, Math.PI * 2); ctx.fill();
  const body = ctx.createLinearGradient(x, y, x + w, y);
  body.addColorStop(0, '#4c1622');
  body.addColorStop(0.5, '#7c2438');
  body.addColorStop(1, '#43121e');
  ctx.fillStyle = body;
  roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 3; ctx.stroke();
  // Stepped deco cornice.
  ctx.fillStyle = PALETTE.goldDark;
  ctx.fillRect(x - 6, y - 12, w + 12, 14);
  ctx.fillRect(x + 26, y - 24, w - 52, 12);
  drawSymbol(ctx, 'fan', x + w / 2, y + 26, 30);
  const doorW = (w - 28) / 2;
  if (!state.wardrobeOpen) {
    for (const side of [0, 1]) {
      const dx = x + 12 + side * (doorW + 4);
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      roundRect(ctx, dx, y + 66, doorW, h - 150, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(238,221,154,0.6)'; ctx.lineWidth = 2; ctx.stroke();
      drawSymbol(ctx, 'feather', dx + doorW / 2, y + 168, 44);
    }
    // The big brass padlock.
    const { x: px, y: py } = PADLOCK_CENTER;
    ctx.beginPath(); ctx.arc(px, py - 26, 30, Math.PI, 0);
    ctx.strokeStyle = '#d9d9d9'; ctx.lineWidth = 13; ctx.stroke();
    const lockGrad = ctx.createLinearGradient(px - 42, py, px + 42, py + 78);
    lockGrad.addColorStop(0, PALETTE.goldLight);
    lockGrad.addColorStop(1, PALETTE.goldDark);
    ctx.fillStyle = lockGrad;
    roundRect(ctx, px - 44, py - 28, 88, 84, 12); ctx.fill();
    ctx.strokeStyle = '#5e4712'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath(); ctx.arc(px, py + 8, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(px - 5, py + 8, 10, 24);
    ctx.font = '700 19px Georgia, serif';
    ctx.fillStyle = '#5e4712';
    ctx.textAlign = 'center';
    ctx.fillText(state.padlockDigits.join(' '), px, py + 50);
  } else {
    // Open: dark interior, hanging gown, shelf where the items sat.
    ctx.fillStyle = '#1d0a10';
    roundRect(ctx, x + 12, y + 66, w - 24, h - 150, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(238,221,154,0.6)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 78, y + 92);
    ctx.quadraticCurveTo(x + 58, y + 220, x + 44, y + 330);
    ctx.lineTo(x + 116, y + 330);
    ctx.quadraticCurveTo(x + 100, y + 220, x + 84, y + 92);
    ctx.closePath();
    const gown = ctx.createLinearGradient(0, y + 90, 0, y + 330);
    gown.addColorStop(0, PALETTE.peacockLight);
    gown.addColorStop(1, PALETTE.tealBright);
    ctx.fillStyle = gown; ctx.fill();
    ctx.strokeStyle = 'rgba(7,39,43,0.5)'; ctx.lineWidth = 2.4;
    for (const fx of [62, 80, 98]) {
      ctx.beginPath();
      ctx.moveTo(x + fx, y + 130);
      ctx.quadraticCurveTo(x + fx - 6, y + 240, x + fx - 10, y + 326);
      ctx.stroke();
    }
    ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + 66, y + 96); ctx.lineTo(x + 80, y + 84); ctx.lineTo(x + 94, y + 96); ctx.stroke();
    drawSymbol(ctx, 'eye', x + 80, y + 240, 20);
    ctx.fillStyle = '#3a2413';
    ctx.fillRect(x + 132, y + 252, 96, 10);
    drawItemIcon(ctx, 'winding-key', x + 164, y + 224, 26, now);
    drawItemIcon(ctx, 'candle', x + 208, y + 218, 26, now);
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillStyle = PALETTE.cream;
    ctx.textAlign = 'center';
    ctx.fillText('key + candle taken', x + 180, y + 292);
    // Doors swung wide.
    ctx.fillStyle = 'rgba(124,36,56,0.92)';
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 66); ctx.lineTo(x - 26, y + 96); ctx.lineTo(x - 26, y + h - 60); ctx.lineTo(x + 12, y + h - 84);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 2; ctx.stroke();
  }
  drawPlaque(ctx, x + w / 2, y + h - 80, '1 · WARDROBE PADLOCK', state.wardrobeOpen);
  ctx.restore();
}

function drawMenuPoster(ctx) {
  const { x, y, w, h } = PROPS.poster;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  roundRect(ctx, x + 6, y + 8, w, h, 6); ctx.fill();
  const paper = ctx.createLinearGradient(x, y, x, y + h);
  paper.addColorStop(0, '#f7ecd2');
  paper.addColorStop(1, '#e8d5ac');
  ctx.fillStyle = paper;
  roundRect(ctx, x, y, w, h, 6); ctx.fill();
  ctx.strokeStyle = PALETTE.goldDark; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = PALETTE.burgundy; ctx.lineWidth = 2;
  ctx.strokeRect(x + 10, y + 10, w - 20, h - 20);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.burgundy;
  ctx.font = '700 19px Georgia, serif';
  ctx.fillText('HOTEL PEACOCK', x + w / 2, y + 36);
  ctx.font = '700 16px Georgia, serif';
  ctx.fillStyle = PALETTE.teal;
  ctx.fillText('— BREAKFAST MENU —', x + w / 2, y + 60);
  drawSymbol(ctx, 'fan', x + w / 2, y + 84, 15);
  MENU_LINES.forEach((line, i) => {
    const ly = y + 122 + i * 31;
    ctx.textAlign = 'left';
    ctx.font = '700 21px Georgia, serif';
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(line.dish, x + 26, ly);
    ctx.textAlign = 'right';
    ctx.font = '700 27px Georgia, serif';
    ctx.fillStyle = PALETTE.burgundy;
    ctx.fillText(String(line.price), x + w - 26, ly + 2);
    ctx.strokeStyle = 'rgba(28,23,16,0.4)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([2, 5]);
    ctx.beginPath();
    ctx.moveTo(x + 96, ly - 4);
    ctx.lineTo(x + w - 52, ly - 4);
    ctx.stroke();
    ctx.setLineDash([]);
  });
  ctx.restore();
}

function drawGramophone(ctx, state, now) {
  const { x, y, w } = PROPS.gramophone;
  ctx.save();
  // Side table.
  ctx.fillStyle = '#3a2413';
  ctx.fillRect(x + 18, y + 150, w - 36, 14);
  ctx.fillRect(x + 30, y + 164, 12, 62);
  ctx.fillRect(x + w - 42, y + 164, 12, 62);
  ctx.fillStyle = PALETTE.goldDark;
  ctx.fillRect(x + 18, y + 150, w - 36, 3);
  // Cabinet and record.
  const cab = ctx.createLinearGradient(x + 40, y + 96, x + w - 40, y + 150);
  cab.addColorStop(0, '#6b4423');
  cab.addColorStop(1, '#40260f');
  ctx.fillStyle = cab;
  roundRect(ctx, x + 42, y + 100, w - 84, 52, 6); ctx.fill();
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 2; ctx.stroke();
  const recX = x + 92;
  const recY = y + 102;
  ctx.beginPath(); ctx.ellipse(recX, recY, 52, 15, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#14100c'; ctx.fill();
  ctx.strokeStyle = 'rgba(238,221,154,0.5)'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(recX, recY, 17, 5.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.burgundy; ctx.fill();
  if (state.gramophoneWound) {
    const spin = now / 140;
    ctx.strokeStyle = PALETTE.goldLight;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(recX, recY);
    ctx.lineTo(recX + Math.cos(spin) * 46, recY + Math.sin(spin) * 13);
    ctx.stroke();
  }
  // Brass horn, bell toward the room.
  const hornX = x + 158;
  const hornY = y + 44;
  ctx.beginPath();
  ctx.moveTo(x + 118, y + 104);
  ctx.quadraticCurveTo(x + 150, y + 74, hornX - 12, hornY + 30);
  ctx.strokeStyle = PALETTE.goldDark; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke();
  const bell = ctx.createRadialGradient(hornX - 14, hornY - 16, 8, hornX, hornY, 74);
  bell.addColorStop(0, '#ffe9a8');
  bell.addColorStop(0.55, PALETTE.gold);
  bell.addColorStop(1, '#7a5a16');
  ctx.beginPath(); ctx.ellipse(hornX, hornY, 66, 58, -0.32, 0, Math.PI * 2);
  ctx.fillStyle = bell; ctx.fill();
  ctx.strokeStyle = '#5e4712'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(hornX - 4, hornY + 2, 44, 37, -0.32, 0, Math.PI * 2);
  ctx.fillStyle = '#8a6a24'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(hornX - 6, hornY + 3, 27, 21, -0.32, 0, Math.PI * 2);
  ctx.fillStyle = '#4c380e'; ctx.fill();
  // Scalloped bell rim.
  ctx.fillStyle = PALETTE.goldLight;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(hornX + Math.cos(a - 0.32) * 64, hornY + Math.sin(a - 0.32) * 56, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  drawPlaque(ctx, x + w / 2, y + 168, state.gramophoneWound ? '♪ THE WALTZ SINGS ♪' : 'GRAMOPHONE', state.gramophoneWound);
  ctx.restore();
}

// The twist, visible: golden notes float from the horn, each carrying one
// digit of the safe code in order.
function drawSingingNotes(ctx, hornX, hornY, now) {
  // Four notes stationed along an arc from horn to safe, left to right in
  // code order, each swelling on its beat of the waltz.
  const stations = [[490, 338], [538, 314], [586, 298], [634, 290]];
  const beat = Math.floor(now / 680) % 4;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  stations.forEach(([sx, sy], i) => {
    const bob = Math.sin(now / 520 + i * 1.4) * 5;
    const active = i === beat;
    ctx.globalAlpha = active ? 1 : 0.72;
    ctx.font = `700 ${active ? 36 : 30}px Georgia, serif`;
    ctx.fillStyle = PALETTE.goldLight;
    ctx.fillText('♪', sx, sy + bob);
    ctx.beginPath(); ctx.arc(sx + 19, sy + 15 + bob, active ? 14 : 12, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.burgundy; ctx.fill();
    ctx.strokeStyle = PALETTE.goldLight; ctx.lineWidth = 2; ctx.stroke();
    ctx.font = '700 17px Georgia, serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(SAFE_CODE[i], sx + 19, sy + 16 + bob);
  });
  ctx.restore();
}

function drawStoppedClock(ctx) {
  const { x: cx, y: cy, r } = CLOCK_CENTER;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx + 5, cy + 7, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  const face = ctx.createRadialGradient(cx - 16, cy - 18, 8, cx, cy, r);
  face.addColorStop(0, '#f9efD6');
  face.addColorStop(1, '#e3cf9f');
  ctx.fillStyle = face; ctx.fill();
  ctx.strokeStyle = PALETTE.goldDark; ctx.lineWidth = 7; ctx.stroke();
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, r - 7, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 19px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const [label, angle] of [['12', -Math.PI / 2], ['3', 0], ['6', Math.PI / 2], ['9', Math.PI]]) {
    ctx.fillText(label, cx + Math.cos(angle) * (r - 20), cy + Math.sin(angle) * (r - 20));
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r - 12), cy + Math.sin(a) * (r - 12));
    ctx.lineTo(cx + Math.cos(a) * (r - 8), cy + Math.sin(a) * (r - 8));
    ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2.4; ctx.stroke();
  }
  const hourAngle = ((CLOCK_HOUR % 12) + CLOCK_MINUTE / 60) / 12 * Math.PI * 2 - Math.PI / 2;
  const minuteAngle = CLOCK_MINUTE / 60 * Math.PI * 2 - Math.PI / 2;
  ctx.lineCap = 'round';
  ctx.strokeStyle = PALETTE.burgundy; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourAngle) * (r - 30), cy + Math.sin(hourAngle) * (r - 30)); ctx.stroke();
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minuteAngle) * (r - 16), cy + Math.sin(minuteAngle) * (r - 16)); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.goldDark; ctx.fill();
  drawPlaque(ctx, cx, cy + r + 8, 'STOPPED CLOCK');
  ctx.restore();
}

function drawSafe(ctx, state, now) {
  const { x, y, w, h } = PROPS.safe;
  ctx.save();
  ctx.translate(shakeOffset(state, 'safe', now), 0);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + h + 6, w / 2, 13, 0, 0, Math.PI * 2); ctx.fill();
  const steel = ctx.createLinearGradient(x, y, x + w, y + h);
  steel.addColorStop(0, '#2c4a4e');
  steel.addColorStop(0.5, '#183336');
  steel.addColorStop(1, '#0d2124');
  ctx.fillStyle = steel;
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(238,221,154,0.45)'; ctx.lineWidth = 2;
  roundRect(ctx, x + 12, y + 12, w - 24, h - 24, 10); ctx.stroke();
  for (const [rx, ry] of [[x + 22, y + 22], [x + w - 22, y + 22], [x + 22, y + h - 22], [x + w - 22, y + h - 22]]) {
    ctx.beginPath(); ctx.arc(rx, ry, 5, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.gold; ctx.fill();
  }
  if (!state.safeOpen) {
    // Spoked wheel handle.
    const hx = x + 56;
    const hy = y + 132;
    ctx.beginPath(); ctx.arc(hx, hy, 40, 0, Math.PI * 2);
    ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 7; ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const a = i * Math.PI / 3 + 0.4;
      ctx.beginPath();
      ctx.moveTo(hx - Math.cos(a) * 38, hy - Math.sin(a) * 38);
      ctx.lineTo(hx + Math.cos(a) * 38, hy + Math.sin(a) * 38);
      ctx.strokeStyle = PALETTE.goldDark; ctx.lineWidth = 6; ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(hx, hy, 11, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.goldLight; ctx.fill();
    drawSafeKeypadFace(ctx, state, now);
  } else {
    ctx.fillStyle = '#08181a';
    roundRect(ctx, x + 24, y + 58, w - 48, h - 140, 10); ctx.fill();
    ctx.strokeStyle = PALETTE.goldDark; ctx.lineWidth = 2; ctx.stroke();
    const glow = ctx.createRadialGradient(x + w / 2, y + 150, 10, x + w / 2, y + 150, 110);
    glow.addColorStop(0, 'rgba(255,220,150,0.4)');
    glow.addColorStop(1, 'rgba(255,220,150,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x + 24, y + 58, w - 48, h - 140);
    drawItemIcon(ctx, 'magnifier', x + 62, y + 140, 34, now);
    drawItemIcon(ctx, 'postcard', x + 140, y + 140, 34, now);
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText('magnifier + postcard taken', x + w / 2, y + 206);
  }
  drawPlaque(ctx, x + w / 2, y + h - 80, '2 · SAFE KEYPAD', state.safeOpen);
  ctx.restore();
}

function drawSafeKeypadFace(ctx, state, now) {
  const { x, y, w } = SAFE_KEYPAD;
  ctx.save();
  ctx.fillStyle = '#0a1c1e';
  roundRect(ctx, x, y, w, 132, 9); ctx.fill();
  ctx.strokeStyle = state.keypadPowered ? PALETTE.peacockLight : '#39585c';
  ctx.lineWidth = 2.4; ctx.stroke();
  // Display.
  ctx.fillStyle = state.keypadPowered ? '#123f33' : '#10181a';
  roundRect(ctx, x + 8, y + 8, w - 16, 26, 5); ctx.fill();
  ctx.font = '700 17px "Courier New", monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = state.keypadPowered ? '#7dffc9' : '#4a5a5c';
  const shown = state.keypadPowered
    ? (state.keypadEntry.padEnd(4, '·').split('').join(' '))
    : '— — — —';
  ctx.fillText(shown, x + w / 2, y + 22);
  // Digit keys.
  ctx.font = '700 14px Georgia, serif';
  for (let i = 0; i < 9; i++) {
    const kx = x + 8 + (i % 3) * 22;
    const ky = y + 42 + Math.floor(i / 3) * 26;
    ctx.fillStyle = state.keypadPowered ? '#1d4a44' : '#16282b';
    roundRect(ctx, kx, ky, 18, 21, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(238,221,154,0.5)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = state.keypadPowered ? PALETTE.cream : '#6d8582';
    ctx.fillText(String(i + 1), kx + 9, ky + 11);
  }
  const pulse = state.keypadPowered ? 0.6 + Math.sin(now / 300) * 0.4 : 0.25;
  ctx.beginPath(); ctx.arc(x + w / 2, y + 124, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = state.keypadPowered ? `rgba(125,255,201,${pulse})` : '#39585c';
  ctx.fill();
  ctx.restore();
}

function drawExitDoor(ctx, state, now) {
  const { x, y, w, h } = PROPS.door;
  ctx.save();
  ctx.translate(shakeOffset(state, 'door', now), 0);
  // Deco sunburst above the arch.
  ctx.save();
  ctx.translate(x + w / 2, y + 66);
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 118, Math.sin(a) * 118);
    ctx.lineTo(Math.cos(a) * 152, Math.sin(a) * 152);
    ctx.strokeStyle = 'rgba(201,162,75,0.65)';
    ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke();
  }
  ctx.restore();
  // Frame with arched top.
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 92);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 92);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  const frame = ctx.createLinearGradient(x, y, x + w, y);
  frame.addColorStop(0, '#8a6a24');
  frame.addColorStop(0.5, PALETTE.gold);
  frame.addColorStop(1, '#8a6a24');
  ctx.fillStyle = frame; ctx.fill();
  const ix = x + 16;
  const iw = w - 32;
  ctx.beginPath();
  ctx.moveTo(ix, y + h);
  ctx.lineTo(ix, y + 96);
  ctx.quadraticCurveTo(ix, y + 16, x + w / 2, y + 16);
  ctx.quadraticCurveTo(ix + iw, y + 16, ix + iw, y + 96);
  ctx.lineTo(ix + iw, y + h);
  ctx.closePath();
  if (state.escaped) {
    const hall = ctx.createLinearGradient(0, y, 0, y + h);
    hall.addColorStop(0, '#ffe9b0');
    hall.addColorStop(1, '#c98a3a');
    ctx.fillStyle = hall; ctx.fill();
    ctx.fillStyle = 'rgba(110,31,46,0.85)';
    ctx.fillRect(ix, y + h - 90, iw, 90);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '700 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦ ESCAPE ✦', x + w / 2, y + 190);
  } else {
    const doorGrad = ctx.createLinearGradient(ix, y, ix + iw, y);
    doorGrad.addColorStop(0, '#571826');
    doorGrad.addColorStop(0.5, '#82283c');
    doorGrad.addColorStop(1, '#4c1421');
    ctx.fillStyle = doorGrad; ctx.fill();
    // Double-door seam and panels.
    ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x + w / 2, y + 30); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
    ctx.strokeStyle = 'rgba(238,221,154,0.55)'; ctx.lineWidth = 2.4;
    for (const px of [ix + 18, x + w / 2 + 18]) {
      roundRect(ctx, px, y + 84, iw / 2 - 36, 120, 10); ctx.stroke();
      roundRect(ctx, px, y + 292, iw / 2 - 36, 118, 10); ctx.stroke();
    }
    drawSymbol(ctx, 'fan', x + w / 2, y + 108, 40);
    // The four feather dials.
    DIAL_CENTERS.forEach((dial, i) => {
      ctx.beginPath(); ctx.arc(dial.x, dial.y, dial.r + 5, 0, Math.PI * 2);
      ctx.fillStyle = '#2a1c10'; ctx.fill();
      ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.arc(dial.x, dial.y, dial.r - 3, 0, Math.PI * 2);
      const face = ctx.createRadialGradient(dial.x - 8, dial.y - 10, 4, dial.x, dial.y, dial.r);
      face.addColorStop(0, '#f7ecd2');
      face.addColorStop(1, '#d9c08a');
      ctx.fillStyle = face; ctx.fill();
      drawSymbol(ctx, state.dialSymbols[i], dial.x, dial.y, 17);
      ctx.beginPath();
      ctx.moveTo(dial.x, dial.y - dial.r - 2);
      ctx.lineTo(dial.x - 6, dial.y - dial.r - 13);
      ctx.lineTo(dial.x + 6, dial.y - dial.r - 13);
      ctx.closePath();
      ctx.fillStyle = PALETTE.goldLight; ctx.fill();
    });
    if (!state.waxMelted) {
      // Burgundy wax seal smeared over the dials.
      ctx.save();
      ctx.globalAlpha = 0.92;
      ctx.fillStyle = '#7c1d30';
      ctx.beginPath();
      ctx.ellipse(x + w / 2, 306, 148, 40, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#93263c';
      for (const [dx, dy, r] of [[-90, 26, 16], [-30, 38, 12], [44, 34, 15], [104, 22, 11], [0, -30, 18]]) {
        ctx.beginPath(); ctx.arc(x + w / 2 + dx, 306 + dy, r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.beginPath(); ctx.arc(x + w / 2, 306, 27, 0, Math.PI * 2);
      ctx.fillStyle = '#5e1222'; ctx.fill();
      ctx.strokeStyle = PALETTE.goldLight; ctx.lineWidth = 2; ctx.stroke();
      drawSymbol(ctx, 'feather', x + w / 2, 306, 15);
      ctx.font = '700 15px Georgia, serif';
      ctx.fillStyle = PALETTE.cream;
      ctx.textAlign = 'center';
      ctx.fillText('WAX SEAL', x + w / 2, 362);
      ctx.restore();
    }
    // Handles.
    for (const hx of [x + w / 2 - 26, x + w / 2 + 26]) {
      ctx.beginPath(); ctx.arc(hx, y + 372, 13, 0, Math.PI * 2);
      ctx.strokeStyle = PALETTE.goldLight; ctx.lineWidth = 5; ctx.stroke();
    }
  }
  drawPlaque(ctx, x + w / 2, y + h - 80, '3 · FEATHER DIALS', state.escaped);
  ctx.restore();
}

function drawVanityMirror(ctx, state, now) {
  const { x, y, w } = PROPS.mirror;
  ctx.save();
  // Arched mirror.
  ctx.beginPath();
  ctx.moveTo(x + 18, y + 276);
  ctx.lineTo(x + 18, y + 84);
  ctx.quadraticCurveTo(x + 18, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w - 18, y, x + w - 18, y + 84);
  ctx.lineTo(x + w - 18, y + 276);
  ctx.closePath();
  const glass = ctx.createLinearGradient(x, y, x + w, y + 276);
  glass.addColorStop(0, '#9fd8d2');
  glass.addColorStop(0.45, '#3d7f7c');
  glass.addColorStop(1, '#17494b');
  ctx.fillStyle = glass; ctx.fill();
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 6; ctx.stroke();
  // Reversed room hinted in the glass: door arch + clock, flipped.
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = PALETTE.cream; ctx.lineWidth = 3;
  ctx.strokeRect(x + 96, y + 92, 52, 150);
  ctx.beginPath(); ctx.arc(x + 62, y + 108, 24, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 62, y + 108); ctx.lineTo(x + 50, y + 92);
  ctx.moveTo(x + 62, y + 108); ctx.lineTo(x + 44, y + 108);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.moveTo(x + 44, y + 276); ctx.lineTo(x + 96, y + 30); ctx.lineTo(x + 124, y + 30); ctx.lineTo(x + 78, y + 276);
  ctx.closePath(); ctx.fill();
  drawSymbol(ctx, 'eye', x + w / 2, y + 300, 17);
  // Vanity table with feather vase and perfume bottles.
  ctx.fillStyle = '#3a2413';
  ctx.fillRect(x + 4, y + 330, w - 8, 14);
  ctx.fillRect(x + 16, y + 344, 11, 104);
  ctx.fillRect(x + w - 27, y + 344, 11, 104);
  ctx.fillStyle = PALETTE.goldDark;
  ctx.fillRect(x + 4, y + 330, w - 8, 3);
  for (let i = 0; i < 5; i++) {
    const lean = (i - 2) * 0.22;
    ctx.save();
    ctx.translate(x + 52, y + 330);
    ctx.rotate(lean);
    drawSymbol(ctx, 'feather', 0, -52, 30);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.moveTo(x + 34, y + 330); ctx.lineTo(x + 42, y + 292); ctx.lineTo(x + 62, y + 292); ctx.lineTo(x + 70, y + 330);
  ctx.closePath();
  ctx.fillStyle = PALETTE.eyeBlue; ctx.fill();
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 2; ctx.stroke();
  for (const [bx, color] of [[x + 104, PALETTE.burgundy], [x + 132, PALETTE.peacock]]) {
    ctx.fillStyle = color;
    roundRect(ctx, bx, y + 296, 22, 34, 5); ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(bx + 7, y + 284, 8, 12);
  }
  // Lit candle sconce once the wax is melted.
  if (state.waxMelted) drawItemIcon(ctx, 'candle', x + w - 24, y + 300, 24, now);
  drawPlaque(ctx, x + w / 2, y + 412, 'VANITY MIRROR');
  ctx.restore();
}

function drawRug(ctx) {
  ctx.save();
  // Burgundy rug with gold border and peacock-eye pattern.
  ctx.beginPath(); ctx.ellipse(640, 562, 330, 42, 0, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.burgundyDark; ctx.fill();
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(640, 562, 296, 33, 0, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.burgundy; ctx.fill();
  ctx.strokeStyle = 'rgba(238,221,154,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i < 7; i++) {
    drawSymbol(ctx, 'eye', 430 + i * 70, 562, 13);
  }
  ctx.restore();
}

function drawHotelCat(ctx, cx, cy, now) {
  const breathe = Math.sin(now / 620) * 1.6;
  const tailSway = Math.sin(now / 480) * 9;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(0, 30, 66, 10, 0, 0, Math.PI * 2); ctx.fill();
  // Tail curling around.
  ctx.beginPath();
  ctx.moveTo(48, 22);
  ctx.quadraticCurveTo(88, 26, 82 + tailSway, -8);
  ctx.strokeStyle = '#2b2b33'; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.stroke();
  ctx.beginPath(); ctx.arc(82 + tailSway, -10, 8, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.cream; ctx.fill();
  // Loaf body.
  ctx.beginPath(); ctx.ellipse(0, 8 + breathe * 0.3, 58, 27 + breathe, 0, 0, Math.PI * 2);
  const fur = ctx.createLinearGradient(0, -24, 0, 34);
  fur.addColorStop(0, '#3d3d47');
  fur.addColorStop(1, '#1d1d24');
  ctx.fillStyle = fur; ctx.fill();
  // Gold collar with a peacock-eye tag.
  ctx.beginPath(); ctx.ellipse(-38, -8, 20, 15, 0.5, 0.2, Math.PI * 1.25);
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 5; ctx.stroke();
  drawSymbol(ctx, 'eye', -50, 6, 8);
  // Head resting, eyes closed in contentment.
  ctx.beginPath(); ctx.arc(-42, -12, 25, 0, Math.PI * 2);
  ctx.fillStyle = '#33333d'; ctx.fill();
  for (const ex of [-58, -28]) {
    ctx.beginPath();
    ctx.moveTo(ex, -30); ctx.lineTo(ex + 6, -48); ctx.lineTo(ex + 15, -31);
    ctx.closePath();
    ctx.fillStyle = '#33333d'; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(ex + 4, -33); ctx.lineTo(ex + 7, -43); ctx.lineTo(ex + 11, -33);
    ctx.closePath();
    ctx.fillStyle = '#c98a9a'; ctx.fill();
  }
  ctx.strokeStyle = PALETTE.cream; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (const ex of [-54, -34]) {
    ctx.beginPath(); ctx.arc(ex, -14, 6, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  }
  ctx.fillStyle = '#c98a9a';
  ctx.beginPath();
  ctx.moveTo(-47, -4); ctx.lineTo(-41, -4); ctx.lineTo(-44, 0);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(243,229,195,0.75)'; ctx.lineWidth = 1.6;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-44 + side * 8, -2 + i * 3);
      ctx.lineTo(-44 + side * 30, -6 + i * 5);
      ctx.stroke();
    }
  }
  // Front paws.
  ctx.fillStyle = '#26262f';
  ctx.beginPath(); ctx.ellipse(-30, 30, 17, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(2, 31, 17, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawDustMotes(ctx, now) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,233,176,0.5)';
  for (let i = 0; i < 26; i++) {
    const x = (i * 173 + Math.sin(now / 2400 + i) * 26 + 1280) % 1280;
    const y = 110 + ((i * 97 + now / 90) % 430);
    ctx.beginPath(); ctx.arc(x, y, 1.7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
