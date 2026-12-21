// Every clickable thing in the room, in canvas coordinates (1280x720).
// The art draws inside these boxes; input hit-tests the same boxes, so
// what you see is exactly what you can click.
export const HOTSPOTS = [
  { id: 'rug', label: 'Worn rug', x: 420, y: 540, w: 450, h: 74 },
  { id: 'cabinet', label: 'Cabinet · Lock 1 (padlock)', x: 58, y: 292, w: 186, h: 272 },
  { id: 'window', label: 'Window over the harbour', x: 272, y: 108, w: 172, h: 226 },
  { id: 'clock', label: 'Tide clock, stopped', x: 478, y: 96, w: 178, h: 252 },
  { id: 'tide-chart', label: 'Tide chart on the wall', x: 668, y: 118, w: 82, h: 124 },
  { id: 'tank', label: 'Glass tide tank', x: 762, y: 292, w: 112, h: 252 },
  { id: 'valve', label: 'Rusted valve wheel', x: 876, y: 388, w: 62, h: 62 },
  { id: 'keypad', label: 'Keypad drawer · Lock 2', x: 904, y: 452, w: 128, h: 112 },
  { id: 'frieze', label: 'Salt-crusted frieze', x: 1036, y: 88, w: 210, h: 58 },
  { id: 'dial-0', label: 'Door dial 1 · Lock 3', x: 1062, y: 300, w: 52, h: 52 },
  { id: 'dial-1', label: 'Door dial 2 · Lock 3', x: 1124, y: 300, w: 52, h: 52 },
  { id: 'dial-2', label: 'Door dial 3 · Lock 3', x: 1186, y: 300, w: 52, h: 52 },
  { id: 'door-handle', label: 'Door handle', x: 1052, y: 398, w: 66, h: 34 },
  { id: 'lamp', label: 'Oil lamp', x: 606, y: 56, w: 68, h: 58 },
];

export function hotspotAt(x, y) {
  // Smallest box wins, so dials beat the door area around them.
  let best = null;
  for (const spot of HOTSPOTS) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) {
      if (!best || spot.w * spot.h < best.w * best.h) best = spot;
    }
  }
  return best;
}
