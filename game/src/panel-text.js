// panel-text.js — text helpers the panels share: clock formatting and the
// dial vocabulary, re-exported so panel code reads from one place.

import { elapsedSeconds } from './game-state.js';

export { DIAL_ORDER, SYMBOL_LABELS } from './puzzle-data.js';

export function formatClock(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function elapsedText(state, now = state.escapedAt ?? 0) {
  return formatClock(elapsedSeconds(state, now));
}
