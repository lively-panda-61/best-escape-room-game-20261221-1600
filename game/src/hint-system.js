// Stall-gated tiered hints: the hint button stays locked until the player
// has truly stalled (repeated failures or 90 quiet seconds), then each
// press reveals one more concrete step of the current lock in the chain.
import { hintTierForState } from './game-state.js';

export function currentObjectiveHint(state, tier) {
  if (state.escaped) return 'You are out. Reset to run the chain again faster.';
  if (!state.lock1PadlockOpen) {
    return tier >= 2
      ? 'Read the BLOOM CHART left to right: Orchid 3, Iris 8, Tulip 5, Poppy 2 — that height order is the padlock code.'
      : 'The padlock code is written on the wall. Count how high each flower stem climbs on the bloom chart grid.';
  }
  if (!state.benchDrawerOpen) {
    return tier >= 2
      ? 'Select the Brass Key in your inventory, then click the potting-bench drawer.'
      : 'A key wants a drawer. Select an inventory item, then click where it belongs.';
  }
  if (!state.moonflowerBloomed) {
    return tier >= 2
      ? 'Select the Watering Can, then click the dry moonflower right of the fountain.'
      : 'The seed log says: water the moonflower, then count what glows.';
  }
  if (!state.lock2KeypadOpen) {
    return tier >= 2
      ? 'Lit fireflies, north to west: 6, 1, 9, 4. Type that into the keypad box.'
      : 'Count the lit fireflies in each jar above the fountain, in jar order.';
  }
  if (!state.inscriptionRead) {
    return tier >= 2
      ? 'Select the Magnifier, then click the door to read the tiny carving above the dials.'
      : 'Tiny carvings need a lens. You just found one in the iron box.';
  }
  return tier >= 2
    ? 'Set the dials LEAF → MOON → DROP → STAR, then press TRY DOOR.'
    : 'The inscription gave an order of four symbols. Turn each dial to match, then try the door.';
}

export function hintButtonLabel(state) {
  return hintTierForState(state) > 0 ? '💡 Hint' : '🔒 Hint';
}
