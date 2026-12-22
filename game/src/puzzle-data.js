// puzzle-data.js — every clue, code and item of THE PEACOCK SUITE in one place.
// The chain: breakfast menu -> wardrobe padlock -> brass winding key ->
// gramophone waltz sings the safe code -> keypad safe -> magnifier reads the
// faded postcard -> candle melts the wax -> feather dials -> escape.

export const GAME_TITLE = 'THE PEACOCK SUITE';
export const GAME_TAGLINE = 'Wind the gramophone — the waltz sings the safe code';

// The breakfast menu poster hangs in plain sight; its prices, top to bottom,
// are the wardrobe padlock combination.
export const MENU_LINES = [
  { dish: 'TEA', price: 3 },
  { dish: 'TOAST', price: 1 },
  { dish: 'EGGS', price: 4 },
  { dish: 'JAM', price: 2 },
];
export const PADLOCK_CODE = '3142';

// The wall clock stopped at 11:45. Wound up, the gramophone's waltz sings
// those four digits as golden notes and powers the safe's dead keypad.
export const CLOCK_HOUR = 11;
export const CLOCK_MINUTE = 45;
export const SAFE_CODE = '1145';

// Four peacock symbols guard the exit door. The faded postcard in the safe,
// read through the magnifier, gives their order.
export const DIAL_SYMBOLS = ['eye', 'fan', 'crown', 'feather'];
export const DIAL_ORDER = ['fan', 'eye', 'feather', 'crown'];
export const SYMBOL_LABELS = {
  eye: 'EYE',
  fan: 'FAN',
  crown: 'CROWN',
  feather: 'FEATHER',
};

export const ITEMS = {
  'winding-key': {
    label: 'Brass Key',
    use: 'Select it, then click the gramophone to wind it up.',
  },
  candle: {
    label: 'Candle',
    use: 'Select it, then click the exit door to melt the wax seal.',
  },
  magnifier: {
    label: 'Magnifier',
    use: 'Select it, then click the postcard to read the faded ink.',
  },
  postcard: {
    label: 'Postcard',
    use: 'Faded ink. It needs the magnifier before it can be read.',
  },
};

export const HINTS = [
  'The breakfast menu is priced in plain sight — read it top to bottom.',
  'Something brass in the wardrobe fits the gramophone. Wind it and listen.',
  'The waltz sings four golden notes. The stopped clock agrees with them.',
  'The postcard ink is faded. The magnifier makes it legible.',
  'Wax seals the door dials. A candle flame melts wax.',
  'Set the feather dials in the order the postcard names.',
];

export const EXAMINE_TEXT = {
  poster: 'Breakfast menu, priced in plain sight: tea 3, toast 1, eggs 4, jam 2.',
  clock: 'The wall clock stopped at 11:45. It has not ticked all night.',
  gramophone: 'A brass gramophone. Its winding socket is empty and its label reads: "The Peacock Waltz — it sings what the clock saw."',
  wardrobe: 'A lacquered wardrobe, padlocked. Something brass glints through the keyhole.',
  safe: 'A wall safe with a dead keypad. A plaque reads: "I wake when the waltz plays."',
  door: 'The exit door. Four feather dials sit under a seal of burgundy wax.',
  mirror: 'The vanity mirror shows the suite reversed — and you, still locked in.',
  cat: 'The hotel cat purrs and kneads the rug. She owns this suite; you are the guest.',
};
