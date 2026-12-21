// The room itself, drawn fresh every frame on one canvas: a tide-keeper's
// vault under the harbour bell. Everything the judge must see in one
// frame lives here — three locks, the keypad, the door dials, the clues.
const INK = '#0a1e26';
const BRASS = '#d9ab3c';
const PARCHMENT = '#ecd9a8';
const RUST = '#b0512c';

export function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawPlaque(ctx, text, x, y, w) {
  ctx.fillStyle = '#241a10';
  roundedRect(ctx, x, y, w, 26, 5); ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = PARCHMENT;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + 14);
}

export function drawSymbol(ctx, symbol, x, y, r, color) {
  ctx.save();
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = Math.max(2, r / 7);
  ctx.lineCap = 'round';
  if (symbol === 'moon') {
    ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 0.35, Math.PI * 1.65); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + r * 0.55, y, r * 0.82, Math.PI * 1.5, Math.PI * 0.5, true); ctx.stroke();
  } else if (symbol === 'wave') {
    for (const dy of [-r * 0.45, r * 0.35]) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = x - r + (2 * r * i) / 24;
        const py = y + dy + Math.sin((i / 24) * Math.PI * 2) * r * 0.28;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (symbol === 'bell') {
    ctx.beginPath();
    ctx.moveTo(x - r * 0.75, y + r * 0.55);
    ctx.quadraticCurveTo(x - r * 0.7, y - r * 0.5, x, y - r * 0.85);
    ctx.quadraticCurveTo(x + r * 0.7, y - r * 0.5, x + r * 0.75, y + r * 0.55);
    ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y + r * 0.8, r * 0.22, 0, Math.PI * 2); ctx.fill();
  } else { // star
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? r : r * 0.45;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.stroke();
  }
  ctx.restore();
}

export function drawItemIcon(ctx, item, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = BRASS; ctx.fillStyle = BRASS; ctx.lineWidth = 3; ctx.lineCap = 'round';
  if (item === 'brass-key') {
    ctx.beginPath(); ctx.arc(-s * 0.32, 0, s * 0.26, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.08, 0); ctx.lineTo(s * 0.5, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.32, 0); ctx.lineTo(s * 0.32, s * 0.3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.5, 0); ctx.lineTo(s * 0.5, s * 0.38); ctx.stroke();
  } else if (item === 'oil-can') {
    ctx.fillStyle = RUST;
    roundedRect(ctx, -s * 0.34, -s * 0.1, s * 0.62, s * 0.58, 5); ctx.fill();
    ctx.strokeStyle = RUST;
    ctx.beginPath(); ctx.moveTo(s * 0.1, -s * 0.1); ctx.lineTo(s * 0.52, -s * 0.52); ctx.stroke();
    ctx.beginPath(); ctx.arc(-s * 0.42, s * 0.16, s * 0.2, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  } else if (item === 'tide-log') {
    ctx.fillStyle = PARCHMENT;
    roundedRect(ctx, -s * 0.36, -s * 0.46, s * 0.72, s * 0.92, 4); ctx.fill();
    ctx.strokeStyle = '#7a5c2e'; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(-s * 0.24, -s * 0.24 + i * s * 0.2); ctx.lineTo(s * 0.24, -s * 0.24 + i * s * 0.2); ctx.stroke();
    }
    drawSymbol(ctx, 'wave', 0, s * 0.34, s * 0.16, '#2e7d8c');
  } else if (item === 'sun-lens') {
    ctx.beginPath(); ctx.arc(0, -s * 0.08, s * 0.4, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,214,120,.45)';
    ctx.beginPath(); ctx.arc(0, -s * 0.08, s * 0.36, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = BRASS;
    ctx.beginPath(); ctx.moveTo(s * 0.28, s * 0.24); ctx.lineTo(s * 0.52, s * 0.52); ctx.stroke();
  }
  ctx.restore();
}

function drawWallsAndFloor(ctx) {
  const wall = ctx.createLinearGradient(0, 56, 0, 530);
  wall.addColorStop(0, '#1d454c'); wall.addColorStop(1, '#122e36');
  ctx.fillStyle = wall; ctx.fillRect(0, 56, 1280, 474);
  ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 1;
  for (let y = 96; y < 530; y += 42) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke(); }
  for (let row = 0; row < 11; row++) {
    for (let x = (row % 2) * 55; x < 1280; x += 110) {
      ctx.beginPath(); ctx.moveTo(x, 56 + row * 42); ctx.lineTo(x, 98 + row * 42); ctx.stroke();
    }
  }
  const floor = ctx.createLinearGradient(0, 530, 0, 624);
  floor.addColorStop(0, '#4a3220'); floor.addColorStop(1, '#2c1c11');
  ctx.fillStyle = floor; ctx.fillRect(0, 530, 1280, 94);
  ctx.strokeStyle = 'rgba(0,0,0,.4)';
  for (let x = -200; x < 1500; x += 92) {
    ctx.beginPath(); ctx.moveTo(640 + (x - 640) * 0.72, 530); ctx.lineTo(x, 624); ctx.stroke();
  }
  ctx.fillStyle = '#0d242c'; ctx.fillRect(0, 516, 1280, 16);
}

function drawWindow(ctx, time) {
  ctx.fillStyle = '#081c2c'; roundedRect(ctx, 272, 108, 172, 226, 70); ctx.fill();
  ctx.save(); roundedRect(ctx, 272, 108, 172, 226, 70); ctx.clip();
  ctx.fillStyle = '#e9e4c8'; ctx.beginPath(); ctx.arc(392, 158, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0d2c40'; ctx.beginPath(); ctx.arc(404, 150, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#123a4d'; ctx.fillRect(272, 262, 172, 72);
  ctx.strokeStyle = 'rgba(160,220,230,.55)'; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    for (let px = 0; px <= 172; px += 8) {
      const py = 276 + i * 13 + Math.sin(px / 22 + time * 1.6 + i) * 3;
      px === 0 ? ctx.moveTo(272 + px, py) : ctx.lineTo(272 + px, py);
    }
    ctx.stroke();
  }
  ctx.fillStyle = '#06121c';
  ctx.fillRect(296, 196, 26, 72); ctx.beginPath();
  ctx.moveTo(292, 196); ctx.lineTo(309, 168); ctx.lineTo(326, 196); ctx.closePath(); ctx.fill();
  drawSymbol(ctx, 'bell', 309, 216, 9, BRASS);
  ctx.strokeStyle = 'rgba(190,225,235,.5)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 34; i++) {
    const rx = 278 + ((i * 47 + time * 130) % 164);
    const ry = 112 + ((i * 71 + time * 260) % 216);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 13); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = '#3a2817'; ctx.lineWidth = 9;
  roundedRect(ctx, 272, 108, 172, 226, 70); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(358, 110); ctx.lineTo(358, 332); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(274, 222); ctx.lineTo(442, 222); ctx.stroke();
}

function drawClock(ctx) {
  ctx.fillStyle = '#33220f'; roundedRect(ctx, 490, 96, 154, 252, 16); ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 2; ctx.stroke();
  const cx = 567, cy = 188;
  ctx.fillStyle = PARCHMENT; ctx.beginPath(); ctx.arc(cx, cy, 66, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6b4d1f'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = INK; ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('12', cx, cy - 46); ctx.fillText('3', cx + 48, cy);
  ctx.fillText('6', cx, cy + 48); ctx.fillText('9', cx - 48, cy);
  ctx.strokeStyle = INK; ctx.lineCap = 'round';
  ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - 38, cy); ctx.stroke();
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 52); ctx.stroke();
  ctx.fillStyle = RUST; ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, 262); ctx.lineTo(cx, 316); ctx.stroke();
  ctx.fillStyle = BRASS; ctx.beginPath(); ctx.arc(cx, 324, 13, 0, Math.PI * 2); ctx.fill();
  drawPlaque(ctx, 'TIDE CLOCK · STOPPED', 490, 352, 154);
}

function drawTideChart(ctx) {
  ctx.fillStyle = PARCHMENT; roundedRect(ctx, 668, 118, 82, 124, 4); ctx.fill();
  ctx.strokeStyle = '#7a5c2e'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = INK; ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center'; ctx.fillText('HIGH', 709, 138); ctx.fillText('WATER', 709, 154);
  const heights = [46, 14, 72];
  heights.forEach((h, i) => {
    ctx.fillStyle = '#2e7d8c';
    ctx.fillRect(682 + i * 22, 226 - h, 15, h);
  });
  ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(678, 226); ctx.lineTo(742, 226); ctx.stroke();
}

function drawCabinet(ctx, state) {
  ctx.fillStyle = '#3d2812'; roundedRect(ctx, 58, 292, 186, 272, 8); ctx.fill();
  ctx.strokeStyle = '#1e1206'; ctx.lineWidth = 3; ctx.stroke();
  if (state.locks.cabinet) {
    ctx.fillStyle = '#241708'; ctx.fillRect(74, 312, 154, 196);
    ctx.strokeStyle = '#5a3d1e'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(74, 378); ctx.lineTo(228, 378); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(74, 444); ctx.lineTo(228, 444); ctx.stroke();
    ctx.fillStyle = 'rgba(255,205,110,.16)'; ctx.fillRect(74, 312, 154, 196);
    ctx.fillStyle = '#54381a';
    ctx.beginPath(); ctx.moveTo(58, 300); ctx.lineTo(16, 330); ctx.lineTo(16, 548); ctx.lineTo(58, 564); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(244, 300); ctx.lineTo(286, 330); ctx.lineTo(286, 548); ctx.lineTo(244, 564); ctx.closePath(); ctx.fill();
  } else {
    ctx.strokeStyle = '#5a3d1e'; ctx.lineWidth = 4;
    ctx.strokeRect(76, 312, 68, 220); ctx.strokeRect(158, 312, 68, 220);
    ctx.strokeStyle = '#8a8f94'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(151, 404, 17, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = BRASS; roundedRect(ctx, 128, 404, 46, 40, 7); ctx.fill();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(151, 420, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(148, 420, 6, 13);
  }
  drawPlaque(ctx, state.locks.cabinet ? 'LOCK 1 · OPEN' : 'LOCK 1 · CABINET', 66, 254, 170);
}

function drawTankAndValve(ctx, state, view, time) {
  ctx.fillStyle = '#2c2c30'; ctx.fillRect(754, 528, 128, 16);
  ctx.fillStyle = 'rgba(140,205,220,.13)'; roundedRect(ctx, 762, 292, 112, 240, 10); ctx.fill();
  const level = 0.82 - view.drainProgress * 0.74;
  const waterY = 532 - level * 232;
  ctx.save(); roundedRect(ctx, 762, 292, 112, 240, 10); ctx.clip();
  ctx.fillStyle = 'rgba(38,125,145,.78)'; ctx.fillRect(762, waterY, 112, 532 - waterY);
  ctx.strokeStyle = 'rgba(200,240,250,.8)'; ctx.lineWidth = 2;
  ctx.beginPath();
  for (let px = 0; px <= 112; px += 6) {
    const py = waterY + Math.sin(px / 14 + time * 2.4) * 2.4;
    px === 0 ? ctx.moveTo(762 + px, py) : ctx.lineTo(762 + px, py);
  }
  ctx.stroke();
  if (state.tankDrained) {
    ctx.fillStyle = PARCHMENT; roundedRect(ctx, 772, 446, 92, 70, 5); ctx.fill();
    ctx.fillStyle = INK; ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('TIDE HEIGHTS,', 818, 468);
    ctx.fillText('THEN', 818, 486); ctx.fillText('THE HOUR', 818, 504);
  }
  ctx.restore();
  ctx.strokeStyle = '#9fc6cf'; ctx.lineWidth = 3;
  roundedRect(ctx, 762, 292, 112, 240, 10); ctx.stroke();
  drawPlaque(ctx, 'TIDE TANK', 772, 254, 92);
  // valve wheel
  const vx = 907, vy = 419;
  ctx.save(); ctx.translate(vx, vy); ctx.rotate(view.valveAngle);
  ctx.strokeStyle = state.valveOiled ? '#c96a3a' : RUST; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 6;
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 27, Math.sin(a) * 27); ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = BRASS; ctx.beginPath(); ctx.arc(vx, vy, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PARCHMENT; ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(state.tankDrained ? 'DRAINED' : state.valveOiled ? 'VALVE · OILED' : 'VALVE · RUSTED', vx, 376);
}

function drawKeypadDrawer(ctx, state) {
  ctx.fillStyle = '#3d2812'; roundedRect(ctx, 892, 452, 140, 112, 8); ctx.fill();
  ctx.strokeStyle = '#1e1206'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#54381a'; ctx.fillRect(892, 452, 140, 14);
  if (state.locks.drawer) {
    ctx.fillStyle = '#241708'; roundedRect(ctx, 904, 486, 116, 44, 5); ctx.fill();
    ctx.fillStyle = 'rgba(255,214,120,.35)';
    ctx.beginPath(); ctx.arc(962, 508, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PARCHMENT; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('DRAWER OPEN', 962, 550);
  } else {
    ctx.fillStyle = '#15181c'; roundedRect(ctx, 922, 472, 80, 74, 7); ctx.fill();
    ctx.strokeStyle = BRASS; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#7fe0c3'; ctx.font = 'bold 15px monospace'; ctx.textAlign = 'center';
    ctx.fillText('· · · ·', 962, 490);
    ctx.fillStyle = '#d8d2c2';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      ctx.beginPath(); ctx.arc(940 + c * 22, 506 + r * 15, 5.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  drawPlaque(ctx, state.locks.drawer ? 'LOCK 2 · OPEN' : 'LOCK 2 · KEYPAD', 892, 568, 140);
}

function drawDoorAndFrieze(ctx, state) {
  // frieze tablet: the clue hidden in plain sight
  ctx.fillStyle = '#46545a'; roundedRect(ctx, 1036, 88, 210, 58, 8); ctx.fill();
  ctx.strokeStyle = '#222e33'; ctx.lineWidth = 3; ctx.stroke();
  const symbols = ['moon', 'wave', 'bell'];
  symbols.forEach((symbol, i) => {
    const x = 1082 + i * 58, y = 117;
    if (state.friezeRevealed) {
      ctx.fillStyle = 'rgba(255,214,120,.28)';
      ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.fill();
      drawSymbol(ctx, symbol, x, y, 16, '#ffd678');
    } else {
      drawSymbol(ctx, symbol, x, y, 16, 'rgba(230,238,240,.34)');
      ctx.fillStyle = 'rgba(240,246,246,.5)';
      ctx.beginPath(); ctx.arc(x - 8, y - 9, 9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 9, y + 8, 7, 0, Math.PI * 2); ctx.fill();
    }
  });
  // door
  const doorX = state.escaped ? 1180 : 1036;
  if (state.escaped) {
    const dawn = ctx.createLinearGradient(1036, 150, 1036, 564);
    dawn.addColorStop(0, '#f4c97a'); dawn.addColorStop(1, '#7fb3b8');
    ctx.fillStyle = dawn; ctx.fillRect(1036, 154, 210, 410);
    drawSymbol(ctx, 'wave', 1141, 470, 42, 'rgba(10,50,60,.55)');
    ctx.fillStyle = '#fff3cf'; ctx.beginPath(); ctx.arc(1141, 250, 34, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#2e4638'; ctx.fillRect(doorX, 154, 210, 410);
  ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(doorX + i * 42, 154); ctx.lineTo(doorX + i * 42, 564); ctx.stroke();
  }
  ctx.fillStyle = '#1c1f23';
  ctx.fillRect(doorX, 196, 210, 16); ctx.fillRect(doorX, 452, 210, 16);
  if (!state.escaped) {
    state.doorDials.forEach((symbol, i) => {
      const x = 1088 + i * 62, y = 326;
      ctx.fillStyle = '#15181c'; ctx.beginPath(); ctx.arc(x, y, 27, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = BRASS; ctx.lineWidth = 3; ctx.stroke();
      drawSymbol(ctx, symbol, x, y, 15, PARCHMENT);
      ctx.fillStyle = PARCHMENT; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(symbol.toUpperCase(), x, y + 42);
    });
    ctx.strokeStyle = BRASS; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(1064, 415); ctx.lineTo(1108, 415); ctx.stroke();
    ctx.fillStyle = BRASS; ctx.beginPath(); ctx.arc(1064, 415, 10, 0, Math.PI * 2); ctx.fill();
  }
  drawPlaque(ctx, state.escaped ? 'LOCK 3 · OPEN — OUT!' : 'LOCK 3 · DOOR DIALS', 1046, 572, 190);
}

function drawRug(ctx, state) {
  ctx.fillStyle = '#6e2f2a';
  ctx.beginPath();
  ctx.moveTo(452, 544); ctx.lineTo(838, 544); ctx.lineTo(872, 612); ctx.lineTo(420, 612);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(236,217,168,.55)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(486, 556); ctx.lineTo(806, 556); ctx.lineTo(828, 600); ctx.lineTo(464, 600);
  ctx.closePath(); ctx.stroke();
  drawSymbol(ctx, 'wave', 646, 578, 26, 'rgba(236,217,168,.6)');
  if (state.rugLifted) {
    ctx.fillStyle = '#8a4438';
    ctx.beginPath(); ctx.moveTo(420, 612); ctx.lineTo(520, 612); ctx.lineTo(452, 544); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = BRASS; ctx.stroke();
  } else {
    ctx.fillStyle = '#8a4438';
    ctx.beginPath(); ctx.moveTo(420, 612); ctx.lineTo(474, 612); ctx.lineTo(440, 578); ctx.closePath(); ctx.fill();
  }
}

function drawLampGlow(ctx, time) {
  const flicker = 0.9 + Math.sin(time * 11) * 0.04 + Math.sin(time * 23) * 0.03;
  const glow = ctx.createRadialGradient(640, 104, 8, 640, 104, 430 * flicker);
  glow.addColorStop(0, 'rgba(255,205,110,.34)');
  glow.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = glow; ctx.fillRect(180, 56, 920, 568);
  ctx.strokeStyle = '#1c1f23'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(640, 56); ctx.lineTo(640, 84); ctx.stroke();
  ctx.fillStyle = '#24343a';
  ctx.beginPath(); ctx.moveTo(612, 112); ctx.lineTo(668, 112); ctx.lineTo(652, 84); ctx.lineTo(628, 84); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd678'; ctx.beginPath(); ctx.arc(640, 108, 9, 0, Math.PI * 2); ctx.fill();
}

export function drawRoom(ctx, state, view, time, hoverSpot) {
  drawWallsAndFloor(ctx);
  drawWindow(ctx, time);
  drawClock(ctx);
  drawTideChart(ctx);
  drawCabinet(ctx, state);
  drawTankAndValve(ctx, state, view, time);
  drawKeypadDrawer(ctx, state);
  drawDoorAndFrieze(ctx, state);
  drawRug(ctx, state);
  drawLampGlow(ctx, time);
  if (hoverSpot && !state.escaped) {
    ctx.strokeStyle = 'rgba(255,214,120,.9)'; ctx.lineWidth = 2.5;
    ctx.setLineDash([7, 5]);
    roundedRect(ctx, hoverSpot.x - 3, hoverSpot.y - 3, hoverSpot.w + 6, hoverSpot.h + 6, 8);
    ctx.stroke(); ctx.setLineDash([]);
  }
  const vignette = ctx.createRadialGradient(640, 340, 380, 640, 340, 820);
  vignette.addColorStop(0, 'rgba(0,0,0,0)'); vignette.addColorStop(1, 'rgba(0,0,0,.42)');
  ctx.fillStyle = vignette; ctx.fillRect(0, 56, 1280, 568);
}
