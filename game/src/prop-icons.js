// prop-icons.js — small vector drawings shared by the room, the inventory
// bar and the panels: item icons and the four peacock dial symbols.

export const PALETTE = {
  tealDeep: '#07272b',
  teal: '#0d3b3e',
  tealBright: '#14655f',
  peacock: '#1b8a7d',
  peacockLight: '#3fc1a8',
  gold: '#c9a24b',
  goldLight: '#eedd9a',
  goldDark: '#8a6a24',
  burgundy: '#6e1f2e',
  burgundyDark: '#47121e',
  cream: '#f3e5c3',
  ink: '#1c1710',
  eyeBlue: '#2456a6',
};

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawSymbol(ctx, symbol, cx, cy, size) {
  const s = size;
  ctx.save();
  ctx.translate(cx, cy);
  if (symbol === 'eye') {
    ctx.beginPath();
    ctx.moveTo(-s, 0);
    ctx.quadraticCurveTo(0, -s * 0.95, s, 0);
    ctx.quadraticCurveTo(0, s * 0.95, -s, 0);
    ctx.fillStyle = PALETTE.cream;
    ctx.fill();
    ctx.strokeStyle = PALETTE.goldDark;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, s * 0.46, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.eyeBlue; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, s * 0.22, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.ink; ctx.fill();
    ctx.beginPath(); ctx.arc(-s * 0.14, -s * 0.14, s * 0.09, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff'; ctx.fill();
  } else if (symbol === 'fan') {
    for (let i = 0; i < 7; i++) {
      const angle = Math.PI * (0.08 + i * 0.14);
      const tipX = Math.cos(angle) * s * 1.05;
      const tipY = -Math.sin(angle) * s * 1.05 + s * 0.55;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.62);
      ctx.lineTo(tipX, tipY);
      ctx.strokeStyle = i % 2 ? PALETTE.peacock : PALETTE.gold;
      ctx.lineWidth = s * 0.16;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.beginPath(); ctx.arc(tipX, tipY, s * 0.17, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 ? PALETTE.eyeBlue : PALETTE.peacockLight;
      ctx.fill();
      ctx.beginPath(); ctx.arc(tipX, tipY, s * 0.07, 0, Math.PI * 2);
      ctx.fillStyle = PALETTE.goldLight; ctx.fill();
    }
    ctx.beginPath(); ctx.arc(0, s * 0.62, s * 0.2, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.gold; ctx.fill();
  } else if (symbol === 'crown') {
    ctx.beginPath();
    ctx.moveTo(-s * 0.95, s * 0.55);
    ctx.lineTo(-s * 0.95, -s * 0.35);
    ctx.lineTo(-s * 0.45, s * 0.05);
    ctx.lineTo(0, -s * 0.75);
    ctx.lineTo(s * 0.45, s * 0.05);
    ctx.lineTo(s * 0.95, -s * 0.35);
    ctx.lineTo(s * 0.95, s * 0.55);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, -s, 0, s);
    grad.addColorStop(0, PALETTE.goldLight);
    grad.addColorStop(1, PALETTE.goldDark);
    ctx.fillStyle = grad; ctx.fill();
    ctx.strokeStyle = PALETTE.goldDark; ctx.lineWidth = 2; ctx.stroke();
    for (const [jx, jy, color] of [[-0.5, 0.28, PALETTE.burgundy], [0, 0.18, PALETTE.eyeBlue], [0.5, 0.28, PALETTE.peacock]]) {
      ctx.beginPath(); ctx.arc(jx * s, jy * s, s * 0.14, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();
    }
    ctx.fillStyle = PALETTE.goldDark;
    ctx.fillRect(-s * 0.95, s * 0.55, s * 1.9, s * 0.18);
  } else if (symbol === 'feather') {
    ctx.beginPath();
    ctx.moveTo(0, s * 1.05);
    ctx.quadraticCurveTo(-s * 0.72, s * 0.2, -s * 0.4, -s * 0.72);
    ctx.quadraticCurveTo(0, -s * 1.05, s * 0.4, -s * 0.72);
    ctx.quadraticCurveTo(s * 0.72, s * 0.2, 0, s * 1.05);
    const grad = ctx.createLinearGradient(0, -s, 0, s);
    grad.addColorStop(0, PALETTE.peacockLight);
    grad.addColorStop(1, PALETTE.tealBright);
    ctx.fillStyle = grad; ctx.fill();
    ctx.strokeStyle = PALETTE.goldDark; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -s * 0.42, s * 0.3, s * 0.42, 0, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.eyeBlue; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -s * 0.42, s * 0.16, s * 0.24, 0, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.gold; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, s * 1.05); ctx.lineTo(0, -s * 0.1);
    ctx.strokeStyle = PALETTE.cream; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.restore();
}

export function drawItemIcon(ctx, item, cx, cy, size, timeMs = 0) {
  const s = size;
  ctx.save();
  ctx.translate(cx, cy);
  if (item === 'winding-key') {
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = s * 0.14;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-s * 0.42, 0, s * 0.34, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.1, 0); ctx.lineTo(s * 0.72, 0);
    ctx.moveTo(s * 0.45, 0); ctx.lineTo(s * 0.45, s * 0.34);
    ctx.moveTo(s * 0.72, 0); ctx.lineTo(s * 0.72, s * 0.42);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(-s * 0.42, 0, s * 0.13, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.goldLight; ctx.fill();
  } else if (item === 'candle') {
    const flicker = Math.sin(timeMs / 90) * s * 0.05;
    ctx.fillStyle = PALETTE.cream;
    roundRect(ctx, -s * 0.26, -s * 0.1, s * 0.52, s * 0.85, s * 0.08); ctx.fill();
    ctx.fillStyle = 'rgba(201,162,75,0.55)';
    ctx.fillRect(-s * 0.26, s * 0.42, s * 0.52, s * 0.12);
    ctx.beginPath();
    ctx.moveTo(flicker, -s * 0.78);
    ctx.quadraticCurveTo(s * 0.3, -s * 0.38, 0, -s * 0.16);
    ctx.quadraticCurveTo(-s * 0.3, -s * 0.38, flicker, -s * 0.78);
    ctx.fillStyle = '#ffb347'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -s * 0.34, s * 0.1, s * 0.18, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#fff3b0'; ctx.fill();
    ctx.fillStyle = PALETTE.goldDark;
    ctx.fillRect(-s * 0.44, s * 0.75, s * 0.88, s * 0.14);
  } else if (item === 'magnifier') {
    ctx.beginPath(); ctx.arc(-s * 0.18, -s * 0.18, s * 0.52, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(190,230,240,0.35)'; ctx.fill();
    ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = s * 0.13; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.2, s * 0.2); ctx.lineTo(s * 0.72, s * 0.72);
    ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = s * 0.2; ctx.lineCap = 'round'; ctx.stroke();
    ctx.beginPath();
    ctx.arc(-s * 0.34, -s * 0.36, s * 0.2, Math.PI * 0.9, Math.PI * 1.5);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = s * 0.08; ctx.stroke();
  } else if (item === 'postcard') {
    ctx.rotate(-0.06);
    ctx.fillStyle = PALETTE.cream;
    roundRect(ctx, -s * 0.85, -s * 0.55, s * 1.7, s * 1.1, 4); ctx.fill();
    ctx.strokeStyle = PALETTE.goldDark; ctx.lineWidth = 2; ctx.stroke();
    drawSymbol(ctx, 'feather', -s * 0.38, 0, s * 0.34);
    ctx.strokeStyle = 'rgba(28,23,16,0.55)'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(s * 0.05, -s * 0.3 + i * s * 0.3);
      ctx.lineTo(s * 0.68, -s * 0.3 + i * s * 0.3);
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.burgundy;
    ctx.fillRect(s * 0.52, -s * 0.5, s * 0.26, s * 0.3);
  }
  ctx.restore();
}

export function drawPlaque(ctx, cx, y, text, solved = false) {
  ctx.save();
  ctx.font = '700 17px Georgia, "Times New Roman", serif';
  const w = ctx.measureText(text).width + 34;
  const grad = ctx.createLinearGradient(0, y, 0, y + 30);
  grad.addColorStop(0, solved ? '#1d6b4f' : '#2a1c10');
  grad.addColorStop(1, solved ? '#123f2e' : '#170f08');
  ctx.fillStyle = grad;
  roundRect(ctx, cx - w / 2, y, w, 30, 8); ctx.fill();
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = PALETTE.goldLight;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText((solved ? '✓ ' : '') + text, cx, y + 16);
  ctx.restore();
}
