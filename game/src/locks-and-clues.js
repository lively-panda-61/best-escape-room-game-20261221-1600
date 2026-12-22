// The three chained locks of the Midnight Glasshouse and the in-room clues
// that teach each answer. Every code is derived from something the player
// can see in the single room frame, never from guessing.

export const BLOOM_CHART_STEMS = [
  { flower: 'Orchid', gridHeight: 3, petal: '#ff7ac8' },
  { flower: 'Iris', gridHeight: 8, petal: '#9b8cff' },
  { flower: 'Tulip', gridHeight: 5, petal: '#ffb347' },
  { flower: 'Poppy', gridHeight: 2, petal: '#ff5d5d' },
];

export const FIREFLY_JARS = [
  { jar: 'North jar', litFireflies: 6 },
  { jar: 'East jar', litFireflies: 1 },
  { jar: 'South jar', litFireflies: 9 },
  { jar: 'West jar', litFireflies: 4 },
];

export const DIAL_SYMBOLS = ['leaf', 'moon', 'drop', 'star'];
export const DOOR_INSCRIPTION_ORDER = ['leaf', 'moon', 'drop', 'star'];

export const ITEM_CATALOG = {
  'brass-key': { label: 'Brass Key', icon: 'key', blurb: 'Warm from the seed cabinet. Fits a small drawer.' },
  'seed-log': { label: 'Seed Log', icon: 'book', blurb: '“Water the moonflower. Count what glows, jar by jar.”' },
  'watering-can': { label: 'Watering Can', icon: 'can', blurb: 'Full of fountain water, smelling of rain.' },
  'magnifier': { label: 'Magnifier', icon: 'lens', blurb: 'A brass lens for reading tiny carved letters.' },
};

export function padlockCodeFromBloomChart() {
  return BLOOM_CHART_STEMS.map((stem) => String(stem.gridHeight)).join('');
}

export function keypadCodeFromFireflyJars() {
  return FIREFLY_JARS.map((jar) => String(jar.litFireflies)).join('');
}

export function bloomChartClueText() {
  const heights = BLOOM_CHART_STEMS.map((s) => `${s.flower} climbs ${s.gridHeight}`).join(' · ');
  return `BLOOM CHART — count the grid squares each stem climbs, left to right. ${heights}.`;
}

export function fireflyClueText() {
  const counts = FIREFLY_JARS.map((j) => `${j.jar}: ${j.litFireflies} lit`).join(' · ');
  return `The bloomed moonflower wakes the fireflies. ${counts}.`;
}

export function doorInscriptionText() {
  return 'Under the lens the carving reads: “First the LEAF wakes, then the MOON, then the DROP of rain, last the STAR.”';
}
