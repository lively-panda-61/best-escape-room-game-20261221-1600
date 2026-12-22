// Canvas painter for the one-room Midnight Glasshouse: moonlit glass dome,
// hanging lamps, tropical planting, fountain, statue, and the three locks
// composed so each reads at a glance in a single 1280x720 frame.
import { BLOOM_CHART_STEMS, FIREFLY_JARS } from './locks-and-clues.js';

export const ROOM_WIDTH = 1280;
export const ROOM_HEIGHT = 720;

// Clickable regions, shared by mouse input and hover highlighting.
export const ROOM_HOTSPOTS = [
  { id: 'seed-cabinet', label: 'LOCK 1 · Seed Cabinet padlock', x: 36, y: 196, w: 206, h: 330 },
  { id: 'bloom-chart', label: 'Bloom Chart clue', x: 258, y: 138, w: 208, h: 272 },
  { id: 'bench-drawer', label: 'Potting bench drawer', x: 252, y: 452, w: 224, h: 140 },
  { id: 'fountain', label: 'Fountain', x: 512, y: 356, w: 240, h: 248 },
  { id: 'moonflower', label: 'Moonflower', x: 822, y: 252, w: 140, h: 196 },
  { id: 'keypad-box', label: 'LOCK 2 · Keypad iron box', x: 764, y: 452, w: 164, h: 142 },
  { id: 'door', label: 'LOCK 3 · Symbol-dial door', x: 952, y: 128, w: 262, h: 476 },
];

function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function labelPill(ctx, x, y, text, fill, ink = '#fff8e6') {
  ctx.font = '800 19px Georgia, serif';
  const w = ctx.measureText(text).width + 26;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.55)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  roundedRect(ctx, x - w / 2, y - 17, w, 34, 17);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(255,240,200,.85)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
  ctx.restore();
  return w;
}

function drawNightSkyAndDome(ctx, rand) {
  const sky = ctx.createLinearGradient(0, 0, 0, 720);
  sky.addColorStop(0, '#0a1e4a');
  sky.addColorStop(0.42, '#123a6e');
  sky.addColorStop(0.72, '#0d4a4e');
  sky.addColorStop(1, '#06231f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, ROOM_WIDTH, ROOM_HEIGHT);
  for (let i = 0; i < 150; i += 1) {
    const x = rand() * ROOM_WIDTH;
    const y = rand() * 330;
    ctx.globalAlpha = 0.35 + rand() * 0.65;
    ctx.fillStyle = rand() > 0.85 ? '#ffe9a8' : '#dbeafe';
    ctx.beginPath();
    ctx.arc(x, y, rand() * 1.7 + 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Moon with halo, upper centre-left.
  const halo = ctx.createRadialGradient(618, 108, 8, 618, 108, 150);
  halo.addColorStop(0, 'rgba(220,238,255,.95)');
  halo.addColorStop(0.32, 'rgba(165,205,255,.42)');
  halo.addColorStop(1, 'rgba(165,205,255,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(440, -60, 360, 330);
  ctx.beginPath();
  ctx.arc(618, 108, 44, 0, Math.PI * 2);
  ctx.fillStyle = '#f4f8ff';
  ctx.fill();
  ctx.fillStyle = 'rgba(170,195,230,.55)';
  [[600, 92, 9], [634, 122, 7], [612, 128, 5], [640, 88, 5]].forEach(([x, y, r]) => {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  });
  // Glass dome ribs and panes.
  ctx.strokeStyle = 'rgba(160,225,235,.5)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 8; i += 1) {
    const x = 30 + i * 152;
    ctx.beginPath();
    ctx.moveTo(x, 640);
    ctx.quadraticCurveTo(640 + (x - 640) * 0.42, 26, 640 + (x - 640) * 0.1, 18);
    ctx.stroke();
  }
  [92, 176, 268, 372].forEach((y, i) => {
    ctx.beginPath();
    ctx.ellipse(640, y + 150, 660 - i * 66, 168 - i * 20, 0, Math.PI * 1.04, Math.PI * 1.96);
    ctx.strokeStyle = 'rgba(150,220,235,.34)';
    ctx.stroke();
  });
  // Condensation sheen streaks on the glass.
  ctx.strokeStyle = 'rgba(210,245,255,.16)';
  ctx.lineWidth = 7;
  [[180, 90, 300, 300], [880, 70, 990, 280], [480, 60, 540, 230]].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  });
  // Moonlight shafts.
  [[560, 130, 420, 640], [660, 140, 700, 640], [610, 150, 560, 640]].forEach(([x1, y1, x2, y2]) => {
    const shaft = ctx.createLinearGradient(x1, y1, x2, y2);
    shaft.addColorStop(0, 'rgba(190,225,255,.20)');
    shaft.addColorStop(1, 'rgba(190,225,255,0)');
    ctx.fillStyle = shaft;
    ctx.beginPath();
    ctx.moveTo(x1 - 34, y1); ctx.lineTo(x1 + 34, y1);
    ctx.lineTo(x2 + 90, y2); ctx.lineTo(x2 - 90, y2);
    ctx.closePath(); ctx.fill();
  });
}

function drawBrickBackWallAndFloor(ctx, rand) {
  const wall = ctx.createLinearGradient(0, 400, 0, 640);
  wall.addColorStop(0, '#274e46');
  wall.addColorStop(1, '#12332c');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 408, ROOM_WIDTH, 232);
  ctx.strokeStyle = 'rgba(0,0,0,.28)';
  ctx.lineWidth = 1.4;
  for (let row = 0; row < 9; row += 1) {
    const y = 414 + row * 26;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(ROOM_WIDTH, y); ctx.stroke();
    for (let col = 0; col < 18; col += 1) {
      const x = col * 74 + (row % 2) * 37;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 26); ctx.stroke();
    }
  }
  for (let i = 0; i < 260; i += 1) {
    ctx.globalAlpha = 0.05 + rand() * 0.1;
    ctx.fillStyle = rand() > 0.5 ? '#7fd8a4' : '#000000';
    ctx.fillRect(rand() * ROOM_WIDTH, 408 + rand() * 230, 3 + rand() * 9, 2 + rand() * 4);
  }
  ctx.globalAlpha = 1;
  // Stone tile floor in perspective.
  const floor = ctx.createLinearGradient(0, 600, 0, 720);
  floor.addColorStop(0, '#1d4a42');
  floor.addColorStop(1, '#0a2620');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 600, ROOM_WIDTH, 120);
  ctx.strokeStyle = 'rgba(190,255,225,.20)';
  ctx.lineWidth = 2;
  for (let i = -6; i <= 14; i += 1) {
    ctx.beginPath(); ctx.moveTo(640 + i * 46, 600); ctx.lineTo(640 + i * 128, 720); ctx.stroke();
  }
  [622, 652, 690].forEach((y) => {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(ROOM_WIDTH, y); ctx.stroke();
  });
  const pool = ctx.createRadialGradient(640, 668, 10, 640, 668, 330);
  pool.addColorStop(0, 'rgba(150,225,255,.20)');
  pool.addColorStop(1, 'rgba(150,225,255,0)');
  ctx.fillStyle = pool;
  ctx.fillRect(280, 596, 720, 124);
}

function drawLeaf(ctx, x, y, length, angle, hue) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const grad = ctx.createLinearGradient(0, 0, length, 0);
  grad.addColorStop(0, `hsl(${hue} 62% 20%)`);
  grad.addColorStop(0.6, `hsl(${hue} 70% 34%)`);
  grad.addColorStop(1, `hsl(${hue + 18} 78% 46%)`);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.45, -length * 0.34, length, 0);
  ctx.quadraticCurveTo(length * 0.45, length * 0.3, 0, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,255,225,.4)';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(2, 0); ctx.quadraticCurveTo(length * 0.5, -2, length - 3, 0); ctx.stroke();
  ctx.restore();
}

function drawPlantCluster(ctx, rand, baseX, baseY, scale, count) {
  for (let i = 0; i < count; i += 1) {
    const angle = -Math.PI / 2 + (rand() - 0.5) * 1.9;
    const length = (52 + rand() * 96) * scale;
    drawLeaf(ctx, baseX + (rand() - 0.5) * 54 * scale, baseY - rand() * 26 * scale,
      length, angle, 128 + rand() * 44);
  }
  for (let i = 0; i < count / 4; i += 1) {
    const x = baseX + (rand() - 0.5) * 130 * scale;
    const y = baseY - (30 + rand() * 105) * scale;
    const petals = ['#ff7ac8', '#ffb347', '#ff5d5d', '#c4b5fd', '#fde68a'][Math.floor(rand() * 5)];
    ctx.fillStyle = petals;
    for (let p = 0; p < 5; p += 1) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(a) * 7 * scale, y + Math.sin(a) * 7 * scale,
        7 * scale, 4.4 * scale, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath(); ctx.arc(x, y, 3.4 * scale, 0, Math.PI * 2); ctx.fill();
  }
}

function drawHangingLamp(ctx, x, y, sway) {
  ctx.strokeStyle = 'rgba(20,16,8,.9)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, 40); ctx.lineTo(x + sway, y); ctx.stroke();
  const glow = ctx.createRadialGradient(x + sway, y + 16, 4, x + sway, y + 16, 118);
  glow.addColorStop(0, 'rgba(255,196,86,.85)');
  glow.addColorStop(0.35, 'rgba(255,160,60,.32)');
  glow.addColorStop(1, 'rgba(255,160,60,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x + sway - 120, y - 104, 240, 240);
  ctx.fillStyle = '#3a2a12';
  ctx.beginPath();
  ctx.moveTo(x + sway - 30, y + 12); ctx.lineTo(x + sway + 30, y + 12);
  ctx.lineTo(x + sway + 13, y - 16); ctx.lineTo(x + sway - 13, y - 16);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath(); ctx.arc(x + sway, y + 18, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff6d8';
  ctx.beginPath(); ctx.arc(x + sway, y + 18, 6, 0, Math.PI * 2); ctx.fill();
}

function drawSeedCabinet(ctx, state) {
  const x = 42; const y = 214; const w = 196; const h = 312;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
  const wood = ctx.createLinearGradient(x, y, x + w, y + h);
  wood.addColorStop(0, '#7a4a22'); wood.addColorStop(0.5, '#5d3517'); wood.addColorStop(1, '#3d2210');
  roundedRect(ctx, x, y, w, h, 10); ctx.fillStyle = wood; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = '#c98d4b'; ctx.lineWidth = 3; ctx.stroke();
  // Glass doors with seed jars inside.
  [x + 14, x + w / 2 + 5].forEach((doorX) => {
    const glass = ctx.createLinearGradient(doorX, y + 16, doorX + 82, y + h - 16);
    glass.addColorStop(0, 'rgba(190,240,235,.34)');
    glass.addColorStop(0.5, 'rgba(120,200,190,.14)');
    glass.addColorStop(1, 'rgba(70,140,130,.30)');
    roundedRect(ctx, doorX, y + 16, 80, h - 32, 6);
    ctx.fillStyle = glass; ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,160,.65)'; ctx.lineWidth = 2; ctx.stroke();
  });
  const jarColors = ['#ffb347', '#ff7ac8', '#8be28b', '#7dd3fc', '#fca5a5', '#fde68a'];
  for (let shelf = 0; shelf < 3; shelf += 1) {
    const shelfY = y + 96 + shelf * 82;
    ctx.fillStyle = '#2c1a0b'; ctx.fillRect(x + 14, shelfY + 34, w - 28, 7);
    for (let jar = 0; jar < 4; jar += 1) {
      const jx = x + 30 + jar * 42;
      roundedRect(ctx, jx, shelfY - 8, 30, 42, 6);
      ctx.fillStyle = 'rgba(230,250,245,.28)'; ctx.fill();
      ctx.fillStyle = jarColors[(shelf * 4 + jar) % jarColors.length];
      ctx.beginPath(); ctx.ellipse(jx + 15, shelfY + 22, 11, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8a5a2b'; ctx.fillRect(jx + 3, shelfY - 14, 24, 8);
    }
  }
  if (state.lock1PadlockOpen) {
    ctx.fillStyle = 'rgba(255,214,110,.20)';
    roundedRect(ctx, x + 8, y + 8, w - 16, h - 16, 9); ctx.fill();
  }
  // Big padlock, centre of the doors.
  const px = x + w / 2; const py = y + 168;
  ctx.strokeStyle = state.lock1PadlockOpen ? '#a7f3c9' : '#e8eef4';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(px, py - 26, 27, Math.PI, state.lock1PadlockOpen ? Math.PI * 1.72 : Math.PI * 2);
  ctx.stroke();
  const brass = ctx.createLinearGradient(px - 38, py - 28, px + 38, py + 46);
  brass.addColorStop(0, '#ffe08a'); brass.addColorStop(0.5, '#d99a2b'); brass.addColorStop(1, '#9a6212');
  roundedRect(ctx, px - 40, py - 28, 80, 76, 12);
  ctx.fillStyle = brass; ctx.fill();
  ctx.strokeStyle = '#6b4308'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#2b1c05';
  ctx.beginPath(); ctx.arc(px, py + 2, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(px - 4, py + 4, 8, 20);
  ctx.font = '800 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3cf';
  ctx.fillText(state.lock1PadlockOpen ? 'OPEN' : '4 DIGITS', px, py + 66);
  ctx.restore();
  labelPill(ctx, x + w / 2, y - 26, state.lock1PadlockOpen ? '✓ LOCK 1 · CABINET' : 'LOCK 1 · CABINET',
    state.lock1PadlockOpen ? '#146c43' : '#8a4b12');
}

function drawBloomChartPoster(ctx) {
  const x = 262; const y = 122; const w = 200; const h = 264;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
  const paper = ctx.createLinearGradient(x, y, x, y + h);
  paper.addColorStop(0, '#fff6dc'); paper.addColorStop(1, '#f3dfae');
  roundedRect(ctx, x, y, w, h, 8); ctx.fillStyle = paper; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = '#9a6a2f'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#5b3a12'; ctx.textAlign = 'center';
  ctx.font = '900 24px Georgia, serif';
  ctx.fillText('BLOOM CHART', x + w / 2, y + 34);
  ctx.font = '700 13.5px Georgia, serif';
  ctx.fillStyle = '#7a5320';
  ctx.fillText('clue in plain sight — count', x + w / 2, y + 56);
  ctx.fillText('the grid each stem climbs', x + w / 2, y + 74);
  // Grid: 9 rows, stems rise to their clue height.
  const gridX = x + 22; const gridY = y + 88; const gridW = w - 44; const gridH = 128;
  const rowH = gridH / 9;
  ctx.strokeStyle = 'rgba(120,90,40,.35)'; ctx.lineWidth = 1;
  for (let r = 0; r <= 9; r += 1) {
    ctx.beginPath(); ctx.moveTo(gridX, gridY + r * rowH); ctx.lineTo(gridX + gridW, gridY + r * rowH); ctx.stroke();
  }
  BLOOM_CHART_STEMS.forEach((stem, i) => {
    const sx = gridX + 22 + i * ((gridW - 36) / 3);
    const topY = gridY + gridH - stem.gridHeight * rowH;
    ctx.strokeStyle = '#2e7d46'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(sx, gridY + gridH);
    ctx.quadraticCurveTo(sx + 6, (topY + gridY + gridH) / 2, sx, topY + 12); ctx.stroke();
    drawLeaf(ctx, sx, gridY + gridH - stem.gridHeight * rowH * 0.45, 30, -0.7, 140);
    ctx.fillStyle = stem.petal;
    for (let p = 0; p < 6; p += 1) {
      const a = (p / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(sx + Math.cos(a) * 11, topY + Math.sin(a) * 11, 11, 7, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath(); ctx.arc(sx, topY, 6, 0, Math.PI * 2); ctx.fill();
    ctx.font = '800 13.5px Georgia, serif'; ctx.fillStyle = '#5b3a12';
    ctx.fillText(stem.flower, sx, y + h - 26);
    ctx.font = '900 21px Georgia, serif'; ctx.fillStyle = '#b3541e';
    ctx.fillText(`= ${stem.gridHeight}`, sx, y + h - 4);
  });
  ctx.restore();
}

function drawPottingBench(ctx, state, rand) {
  const x = 256; const y = 470; const w = 216;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 7;
  const wood = ctx.createLinearGradient(x, y, x, y + 120);
  wood.addColorStop(0, '#8a5a2e'); wood.addColorStop(1, '#4c2c12');
  roundedRect(ctx, x, y, w, 26, 5); ctx.fillStyle = wood; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;
  ctx.fillStyle = '#3d2210';
  ctx.fillRect(x + 12, y + 26, 16, 96); ctx.fillRect(x + w - 28, y + 26, 16, 96);
  // Drawer with brass knob; glows once the key has opened it.
  roundedRect(ctx, x + 42, y + 36, w - 84, 52, 7);
  ctx.fillStyle = state.benchDrawerOpen ? '#a06a34' : '#6b421e'; ctx.fill();
  ctx.strokeStyle = '#d9a45b'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath(); ctx.arc(x + w / 2, y + 62, 9, 0, Math.PI * 2); ctx.fill();
  ctx.font = '800 15px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe9bd';
  ctx.fillText(state.benchDrawerOpen ? 'DRAWER OPEN' : 'KEY DRAWER', x + w / 2, y + 108);
  // Terracotta pots and tools on top.
  [[x + 34, '#c65b32'], [x + 92, '#d97b4a'], [x + 168, '#b34a28']].forEach(([px, color]) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(px - 24, y - 2); ctx.lineTo(px + 24, y - 2);
    ctx.lineTo(px + 16, y - 38); ctx.lineTo(px - 16, y - 38);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(px - 27, y - 46, 54, 10);
    drawPlantCluster(ctx, rand, px, y - 44, 0.3, 6);
  });
  ctx.restore();
}

function drawFountainAndStatue(ctx, state, t) {
  const cx = 632;
  // Stone statue behind the fountain, arms raised to the moon.
  ctx.save();
  const stone = ctx.createLinearGradient(cx - 40, 250, cx + 40, 470);
  stone.addColorStop(0, '#cfe3e2'); stone.addColorStop(1, '#7fa3a5');
  ctx.fillStyle = stone;
  ctx.beginPath(); ctx.arc(cx, 282, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5f8f96';
  ctx.beginPath(); ctx.arc(cx, 268, 23, Math.PI, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx, 248, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9a45b';
  for (let i = 0; i < 7; i += 1) {
    const a = Math.PI + (i / 6) * Math.PI;
    ctx.beginPath();
    ctx.ellipse(cx + Math.cos(a) * 24, 272 + Math.sin(a) * 16, 6, 3.4, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(cx - 20, 308); ctx.quadraticCurveTo(cx - 66, 262, cx - 84, 218);
  ctx.lineTo(cx - 66, 210); ctx.quadraticCurveTo(cx - 40, 256, cx - 12, 292);
  ctx.lineTo(cx + 12, 292); ctx.quadraticCurveTo(cx + 40, 256, cx + 66, 210);
  ctx.lineTo(cx + 84, 218); ctx.quadraticCurveTo(cx + 66, 262, cx + 20, 308);
  ctx.quadraticCurveTo(cx + 30, 400, cx + 38, 462); ctx.lineTo(cx - 38, 462);
  ctx.quadraticCurveTo(cx - 30, 400, cx - 20, 308);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(40,80,85,.5)'; ctx.lineWidth = 2;
  [340, 380, 420].forEach((y) => {
    ctx.beginPath(); ctx.moveTo(cx - 26, y); ctx.quadraticCurveTo(cx, y + 14, cx + 26, y); ctx.stroke();
  });
  ctx.restore();
  // Tiered fountain basin.
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 8;
  const basin = ctx.createLinearGradient(cx - 130, 470, cx + 130, 600);
  basin.addColorStop(0, '#9fc6c9'); basin.addColorStop(0.5, '#5f8f96'); basin.addColorStop(1, '#33565e');
  ctx.beginPath(); ctx.ellipse(cx, 548, 132, 42, 0, 0, Math.PI * 2);
  ctx.fillStyle = basin; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;
  ctx.beginPath(); ctx.ellipse(cx, 536, 124, 36, 0, 0, Math.PI * 2);
  const water = ctx.createRadialGradient(cx, 530, 8, cx, 536, 124);
  water.addColorStop(0, '#b8f1ff'); water.addColorStop(0.6, '#3fa7c4'); water.addColorStop(1, '#17607e');
  ctx.fillStyle = water; ctx.fill();
  ctx.strokeStyle = 'rgba(230,255,255,.75)'; ctx.lineWidth = 2.4;
  [0.42, 0.68, 0.9].forEach((scale, i) => {
    ctx.beginPath();
    ctx.ellipse(cx, 536, 124 * scale, 36 * scale, 0,
      t * (0.4 + i * 0.17), t * (0.4 + i * 0.17) + Math.PI * 1.25);
    ctx.stroke();
  });
  ctx.fillStyle = '#7fa8ad';
  ctx.fillRect(cx - 13, 452, 26, 84);
  ctx.beginPath(); ctx.ellipse(cx, 452, 58, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx, 448, 52, 14, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#7fd4ea'; ctx.fill();
  // Falling water arcs.
  ctx.strokeStyle = 'rgba(190,240,255,.85)'; ctx.lineWidth = 3.4;
  [-46, -22, 22, 46].forEach((dx) => {
    ctx.beginPath();
    ctx.moveTo(cx + dx * 0.4, 414);
    ctx.quadraticCurveTo(cx + dx, 452, cx + dx * 1.9, 532);
    ctx.stroke();
  });
  ctx.beginPath(); ctx.moveTo(cx, 452); ctx.lineTo(cx, 398); ctx.stroke();
  ctx.fillStyle = '#dff7ff';
  ctx.beginPath(); ctx.arc(cx, 392, 9 + Math.sin(t * 3) * 1.6, 0, Math.PI * 2); ctx.fill();
  // Lily pads and a pink lotus.
  [[cx - 74, 548], [cx + 66, 556], [cx + 18, 524]].forEach(([x, y]) => {
    ctx.fillStyle = '#2e9e5b';
    ctx.beginPath(); ctx.ellipse(x, y, 24, 9, 0.2, 0, Math.PI * 2); ctx.fill();
  });
  ctx.fillStyle = '#ff9ecf';
  for (let p = -2; p <= 2; p += 1) {
    ctx.beginPath();
    ctx.ellipse(cx - 74 + p * 8, 536 - Math.abs(p) * -2, 8, 13, p * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

}

function drawFireflyJars(ctx, state, rand, t) {
  const y = 318;
  ctx.fillStyle = '#2c1a0b';
  ctx.fillRect(442, y + 52, 176, 10);
  ctx.fillRect(672, y + 52, 176, 10);
  const jarXs = [458, 546, 688, 776];
  FIREFLY_JARS.forEach((jar, i) => {
    const x = jarXs[i];
    roundedRect(ctx, x, y - 6, 58, 60, 12);
    ctx.fillStyle = state.moonflowerBloomed ? 'rgba(255,226,140,.30)' : 'rgba(200,235,240,.16)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(235,255,250,.8)'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(x + 8, y - 16, 42, 12);
    const lit = state.moonflowerBloomed ? jar.litFireflies : 0;
    for (let f = 0; f < 9; f += 1) {
      const fx = x + 10 + rand() * 38;
      const fy = y + 6 + rand() * 40 + Math.sin(t * 2 + f * 1.7 + i) * 2.4;
      if (f < lit) {
        const glow = ctx.createRadialGradient(fx, fy, 0, fx, fy, 13);
        glow.addColorStop(0, 'rgba(255,240,150,1)');
        glow.addColorStop(1, 'rgba(255,240,150,0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(fx, fy, 13, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff7b0';
        ctx.beginPath(); ctx.arc(fx, fy, 3.2, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(180,210,200,.4)';
        ctx.beginPath(); ctx.arc(fx, fy, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.font = '800 14px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillStyle = '#ffeec2';
    ctx.fillText(jar.jar.replace(' jar', '').toUpperCase(), x + 29, y - 24);
    if (state.moonflowerBloomed) {
      ctx.font = '900 24px Georgia, serif'; ctx.fillStyle = '#7c4a03';
      ctx.fillText(String(jar.litFireflies), x + 29, y + 50);
    }
  });
}

function drawMoonflower(ctx, state, rand) {
  const x = 895; const baseY = 448;
  ctx.fillStyle = '#a34a28';
  ctx.beginPath();
  ctx.moveTo(x - 46, baseY); ctx.lineTo(x + 46, baseY);
  ctx.lineTo(x + 34, baseY - 66); ctx.lineTo(x - 34, baseY - 66);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c65b32'; ctx.fillRect(x - 50, baseY - 80, 100, 16);
  drawPlantCluster(ctx, rand, x, baseY - 76, 0.85, 12);
  const blooms = state.moonflowerBloomed
    ? [[x - 52, baseY - 168], [x + 6, baseY - 196], [x + 58, baseY - 160]]
    : [[x + 6, baseY - 176]];
  blooms.forEach(([bx, by]) => {
    if (state.moonflowerBloomed) {
      const glow = ctx.createRadialGradient(bx, by, 2, bx, by, 62);
      glow.addColorStop(0, 'rgba(230,245,255,.95)');
      glow.addColorStop(0.4, 'rgba(170,215,255,.4)');
      glow.addColorStop(1, 'rgba(170,215,255,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(bx, by, 62, 0, Math.PI * 2); ctx.fill();
    }
    for (let p = 0; p < 7; p += 1) {
      const a = (p / 7) * Math.PI * 2;
      ctx.fillStyle = state.moonflowerBloomed ? '#f4fbff' : '#9db8a8';
      ctx.beginPath();
      ctx.ellipse(bx + Math.cos(a) * 17, by + Math.sin(a) * 17,
        state.moonflowerBloomed ? 19 : 11, state.moonflowerBloomed ? 10 : 6, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = state.moonflowerBloomed ? '#ffd94d' : '#6d8a76';
    ctx.beginPath(); ctx.arc(bx, by, 8, 0, Math.PI * 2); ctx.fill();
  });
  labelPill(ctx, x - 62, baseY - 238, state.moonflowerBloomed ? 'MOONFLOWER ✓' : 'DRY MOONFLOWER',
    state.moonflowerBloomed ? '#17557c' : '#3f5a4a');
}

function drawKeypadBox(ctx, state) {
  const x = 772; const y = 470; const w = 148; const h = 124;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 7;
  const iron = ctx.createLinearGradient(x, y, x + w, y + h);
  iron.addColorStop(0, '#3d5a66'); iron.addColorStop(0.5, '#22363f'); iron.addColorStop(1, '#101e26');
  roundedRect(ctx, x, y, w, h, 12); ctx.fillStyle = iron; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = '#9fd8e8'; ctx.lineWidth = 2.6; ctx.stroke();
  [[x + 12, y + 12], [x + w - 12, y + 12], [x + 12, y + h - 12], [x + w - 12, y + h - 12]].forEach(([rx, ry]) => {
    ctx.fillStyle = '#cfe8f2'; ctx.beginPath(); ctx.arc(rx, ry, 4.4, 0, Math.PI * 2); ctx.fill();
  });
  // Display strip.
  roundedRect(ctx, x + 22, y + 14, w - 44, 30, 6);
  ctx.fillStyle = state.lock2KeypadOpen ? '#14532d' : (state.moonflowerBloomed ? '#7c2d12' : '#1f2937');
  ctx.fill();
  ctx.font = '900 19px "Courier New", monospace'; ctx.textAlign = 'center';
  ctx.fillStyle = state.lock2KeypadOpen ? '#86efac' : '#ffd94d';
  ctx.fillText(state.lock2KeypadOpen ? 'OPEN ✓' : (state.moonflowerBloomed ? 'ENTER CODE' : 'NO SIGNAL'), x + w / 2, y + 36);
  // 3x4 keypad grid, readable in the cover.
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '✓'];
  keys.forEach((key, i) => {
    const kx = x + 24 + (i % 3) * 36;
    const ky = y + 54 + Math.floor(i / 3) * 17;
    roundedRect(ctx, kx, ky, 30, 14, 4);
    ctx.fillStyle = key === '✓' ? '#22c55e' : '#e8f4f8';
    ctx.fill();
    ctx.font = '900 12px Georgia, serif'; ctx.fillStyle = '#12303c';
    ctx.fillText(key, kx + 15, ky + 11);
  });
  ctx.restore();
  labelPill(ctx, x + w / 2, y - 22, state.lock2KeypadOpen ? '✓ LOCK 2 · KEYPAD BOX' : 'LOCK 2 · KEYPAD BOX',
    state.lock2KeypadOpen ? '#146c43' : '#8a4b12');
}

const DIAL_GLYPHS = { leaf: '🌿', moon: '☾', drop: '💧', star: '★' };

function drawSymbolDial(ctx, x, y, symbol, lit) {
  const ring = ctx.createRadialGradient(x - 8, y - 10, 4, x, y, 34);
  ring.addColorStop(0, lit ? '#ffe9a8' : '#d7e6ea');
  ring.addColorStop(0.65, lit ? '#c98d2b' : '#6d8a96');
  ring.addColorStop(1, '#2c454f');
  ctx.beginPath(); ctx.arc(x, y, 32, 0, Math.PI * 2);
  ctx.fillStyle = ring; ctx.fill();
  ctx.strokeStyle = '#0e222b'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 23, 0, Math.PI * 2);
  ctx.fillStyle = '#10262f'; ctx.fill();
  ctx.font = '26px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText(DIAL_GLYPHS[symbol], x, y + 1);
  ctx.textBaseline = 'alphabetic';
}

function drawArchedDoor(ctx, state) {
  const x = 962; const y = 150; const w = 240; const h = 452;
  ctx.save();
  // Rose window above the door: four stained panes, the dial symbols.
  const roseX = x + w / 2; const roseY = y - 6;
  ctx.beginPath(); ctx.arc(roseX, roseY, 56, 0, Math.PI * 2);
  ctx.fillStyle = '#1b2f4a'; ctx.fill();
  ctx.strokeStyle = '#d9a45b'; ctx.lineWidth = 5; ctx.stroke();
  const paneColors = ['#34d399', '#fbbf24', '#38bdf8', '#f472b6'];
  ['leaf', 'moon', 'drop', 'star'].forEach((symbol, i) => {
    const a = (i / 4) * Math.PI * 2 - Math.PI / 2;
    const px = roseX + Math.cos(a) * 30;
    const py = roseY + Math.sin(a) * 30;
    ctx.beginPath(); ctx.arc(px, py, 23, 0, Math.PI * 2);
    ctx.fillStyle = paneColors[i]; ctx.globalAlpha = 0.88; ctx.fill();
    ctx.globalAlpha = 1;
    ctx.font = '24px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#10222e';
    ctx.fillText(DIAL_GLYPHS[symbol], px, py + 1);
  });
  ctx.textBaseline = 'alphabetic';
  // Door body: arched iron with riveted bands, or open to dawn light.
  ctx.shadowColor = 'rgba(0,0,0,.65)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 9;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 110);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 110);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  if (state.lock3DoorOpen) {
    const dawn = ctx.createLinearGradient(x, y, x, y + h);
    dawn.addColorStop(0, '#fff7cf'); dawn.addColorStop(0.55, '#ffd97a'); dawn.addColorStop(1, '#7fd8a4');
    ctx.fillStyle = dawn;
  } else {
    const iron = ctx.createLinearGradient(x, y, x + w, y + h);
    iron.addColorStop(0, '#2e6b5e'); iron.addColorStop(0.5, '#17453c'); iron.addColorStop(1, '#0a2a24');
    ctx.fillStyle = iron;
  }
  ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = '#d9a45b'; ctx.lineWidth = 5; ctx.stroke();
  if (!state.lock3DoorOpen) {
    ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 3;
    [y + 150, y + 300, y + 420].forEach((bandY) => {
      ctx.beginPath(); ctx.moveTo(x + 8, bandY); ctx.lineTo(x + w - 8, bandY); ctx.stroke();
    });
    ctx.beginPath(); ctx.moveTo(x + w / 2, y + 26); ctx.lineTo(x + w / 2, y + h - 8); ctx.stroke();
    // Tiny inscription plaque above the dials.
    roundedRect(ctx, x + 34, y + 176, w - 68, 34, 8);
    ctx.fillStyle = state.inscriptionRead ? '#fff3cf' : '#cbb98a'; ctx.fill();
    ctx.strokeStyle = '#8a6a2f'; ctx.lineWidth = 2; ctx.stroke();
    ctx.font = '800 14.5px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#5b3a12';
    ctx.fillText(state.inscriptionRead ? 'LEAF → MOON → DROP → STAR' : 'tiny carving — need 🔍', x + w / 2, y + 198);
    // Four symbol dials in a row.
    state.dials.forEach((symbol, i) => {
      drawSymbolDial(ctx, x + 38 + i * 56, y + 258, symbol, state.inscriptionRead);
    });
    ctx.font = '800 15px Georgia, serif'; ctx.fillStyle = '#ffe9bd';
    ctx.fillText('click dials · then TRY DOOR', x + w / 2, y + 318);
    // Ring handle.
    ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(x + w - 42, y + 372, 24, 0, Math.PI * 2); ctx.stroke();
  } else {
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    ctx.beginPath();
    ctx.moveTo(x + 30, y + h); ctx.lineTo(x + w / 2, y + 60); ctx.lineTo(x + w - 30, y + h);
    ctx.closePath(); ctx.fill();
    ctx.font = '900 30px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#5b3a12';
    ctx.fillText('ESCAPED!', x + w / 2, y + 250);
  }
  ctx.restore();
  labelPill(ctx, x + w / 2, y + h - 26, state.lock3DoorOpen ? '✓ LOCK 3 · OPEN' : 'LOCK 3 · DIALS',
    state.lock3DoorOpen ? '#146c43' : '#8a4b12');
}

function drawFirefliesAndMist(ctx, rand, t, bloomed) {
  for (let i = 0; i < (bloomed ? 46 : 22); i += 1) {
    const x = (rand() * ROOM_WIDTH + Math.sin(t * 0.7 + i * 2.1) * 18 + ROOM_WIDTH) % ROOM_WIDTH;
    const y = 150 + rand() * 420 + Math.cos(t * 0.9 + i * 1.3) * 12;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 12);
    glow.addColorStop(0, 'rgba(255,240,150,.95)');
    glow.addColorStop(1, 'rgba(255,240,150,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff7b0';
    ctx.beginPath(); ctx.arc(x, y, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  const mist = ctx.createLinearGradient(0, 540, 0, 640);
  mist.addColorStop(0, 'rgba(210,245,240,0)');
  mist.addColorStop(0.6, 'rgba(210,245,240,.13)');
  mist.addColorStop(1, 'rgba(210,245,240,0)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, 540, ROOM_WIDTH, 100);
}

export function drawGlasshouseRoom(ctx, state, timeSeconds = 0) {
  const rand = seededRandom(20261222);
  drawNightSkyAndDome(ctx, rand);
  drawBrickBackWallAndFloor(ctx, rand);
  drawHangingLamp(ctx, 330, 118, Math.sin(timeSeconds * 0.8) * 5);
  drawHangingLamp(ctx, 930, 104, Math.cos(timeSeconds * 0.7) * 5);
  drawPlantCluster(ctx, rand, 70, 640, 1.25, 26);
  drawPlantCluster(ctx, rand, 1216, 646, 1.2, 24);
  drawPlantCluster(ctx, rand, 500, 626, 0.8, 14);
  drawPlantCluster(ctx, rand, 18, 724, 1.5, 18);
  drawPlantCluster(ctx, rand, 1268, 724, 1.5, 18);
  drawSeedCabinet(ctx, state);
  drawBloomChartPoster(ctx);
  drawPottingBench(ctx, state, rand);
  drawFireflyJars(ctx, state, rand, timeSeconds);
  drawFountainAndStatue(ctx, state, timeSeconds);
  drawMoonflower(ctx, state, rand);
  drawKeypadBox(ctx, state);
  drawArchedDoor(ctx, state);
  drawFirefliesAndMist(ctx, rand, timeSeconds, state.moonflowerBloomed);
  // Gentle vignette for unease at the edges.
  const vignette = ctx.createRadialGradient(640, 360, 330, 640, 360, 780);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(2,10,14,.52)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, ROOM_WIDTH, ROOM_HEIGHT);
}

export function hotspotAtPoint(x, y) {
  return ROOM_HOTSPOTS.find((spot) => x >= spot.x && x <= spot.x + spot.w
    && y >= spot.y && y <= spot.y + spot.h) || null;
}
