// Game state for The Ninth Bell: one room, three locks, one inventory.

export const ITEM_LABELS = {
  'brass-key': 'Brass Key',
  'oil-can': 'Oil Can',
  'tide-log': 'Tide Log',
  'sun-lens': 'Sun Lens',
};

export function createGameState() {
  return {
    inventory: [],
    selectedItem: null,
    rugLifted: false,
    locks: { cabinet: false, drawer: false, door: false },
    valveOiled: false,
    tankDrained: false,
    friezeRevealed: false,
    doorDials: ['star', 'moon', 'wave'],
    escaped: false,
    fruitlessClicks: 0,
    secondsSinceProgress: 0,
    startedAt: null,
    escapedInSeconds: null,
  };
}

export function addItem(state, item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
  return state;
}

export function hasItem(state, item) {
  return state.inventory.includes(item);
}

export function selectItem(state, item) {
  state.selectedItem = state.selectedItem === item ? null : item;
  return state.selectedItem;
}

export function markProgress(state) {
  state.fruitlessClicks = 0;
  state.secondsSinceProgress = 0;
}
