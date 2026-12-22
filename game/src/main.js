// Wiring for the Midnight Glasshouse: canvas room, hotspot clicks, item
// use, code/dial panels, countdown, stall hints and deterministic
// screenshot states (?shot=cover|keypad|dials|escape) for the maker.
import {
  createGameState, tryPadlockCode, tryKeypadCode, cycleDoorDial, tryDoorDials,
  useItemOnTarget, registerStall, tickTimer, locksSolvedCount, START_SECONDS,
} from './game-state.js';
import { drawGlasshouseRoom, hotspotAtPoint } from './room-renderer.js';
import { renderInventoryBar } from './inventory-bar.js';
import { openPadlockPanel, openKeypadPanel } from './keypad-panel.js';
import { openDialPanel, openEscapePanel } from './dial-panel.js';
import { currentObjectiveHint, hintButtonLabel } from './hint-system.js';
import { bloomChartClueText } from './locks-and-clues.js';
import {
  playClickSound, playDialTurnSound, playWrongSound, playUnlockSound,
  playBloomSound, playEscapeSound, setSoundMuted, isSoundMuted,
} from './sound-effects.js';

const canvas = document.getElementById('room-canvas');
const ctx = canvas.getContext('2d');
const messageBar = document.getElementById('message-bar');
const inventoryBar = document.getElementById('inventory-bar');
const panelRoot = document.getElementById('panel-root');
const countdownEl = document.getElementById('countdown');
const hintButton = document.getElementById('hint-button');
const hoverLabel = document.getElementById('hover-label');

const shotMode = new URLSearchParams(location.search).get('shot');
let state = createGameState();
let openPanel = null;

function applyShotPreset(name) {
  const s = createGameState();
  s.secondsLeft = 462;
  if (name === 'cover' || name === 'keypad' || name === 'dials' || name === 'escape') {
    tryPadlockCode(s, '3852');
    useItemOnTarget(s, 'brass-key', 'bench-drawer');
    useItemOnTarget(s, 'watering-can', 'moonflower');
  }
  if (name === 'dials' || name === 'escape') {
    tryKeypadCode(s, '6194');
    useItemOnTarget(s, 'magnifier', 'door-inscription');
    s.dials = ['leaf', 'moon', 'drop', 'star'];
  }
  if (name === 'escape') {
    tryDoorDials(s);
    s.secondsLeft = 318;
  }
  if (name === 'cover') {
    s.message = 'LOCK 1 open — bloom heights 3·8·5·2. The moonflower bloomed and the firefly jars lit up: 6 · 1 · 9 · 4. Now the keypad box…';
  }
  return s;
}
if (shotMode) state = applyShotPreset(shotMode);

function formatCountdown(seconds) {
  const m = Math.floor(seconds / 60);
  const s = String(seconds % 60).padStart(2, '0');
  return `⏳ ${m}:${s}`;
}

function refreshHud() {
  messageBar.textContent = state.message;
  countdownEl.textContent = formatCountdown(state.secondsLeft);
  countdownEl.classList.toggle('urgent', state.secondsLeft <= 60 && !state.escaped);
  const chips = [
    ['chip-lock1', state.lock1PadlockOpen, 'LOCK 1 · PADLOCK'],
    ['chip-lock2', state.lock2KeypadOpen, 'LOCK 2 · KEYPAD'],
    ['chip-lock3', state.lock3DoorOpen, 'LOCK 3 · DIALS'],
  ];
  chips.forEach(([id, solved, label]) => {
    const chip = document.getElementById(id);
    chip.textContent = `${solved ? '✓' : '🔒'} ${label}`;
    chip.classList.toggle('solved', solved);
  });
  hintButton.textContent = hintButtonLabel(state);
  hintButton.classList.toggle('locked', hintButtonLabel(state).startsWith('🔒'));
  renderInventoryBar(inventoryBar, state, selectInventoryItem);
}

function selectInventoryItem(itemId) {
  playClickSound();
  if (itemId === 'seed-log') {
    useItemOnTarget(state, 'seed-log', 'read');
    state.selectedItem = null;
  } else {
    state.selectedItem = state.selectedItem === itemId ? null : itemId;
    if (state.selectedItem) state.message = 'Selected. Now click the lock or object it belongs to.';
  }
  refreshHud();
}

function closePanel() {
  if (openPanel) openPanel.remove();
  openPanel = null;
}

function showPanel(panel) {
  closePanel();
  openPanel = panel;
  panelRoot.appendChild(panel);
}

function afterAttempt(result, successSound = playUnlockSound) {
  if (result.ok) successSound();
  else playWrongSound();
  refreshHud();
  return result.ok;
}

function openPadlock() {
  showPanel(openPadlockPanel({
    onClose: closePanel,
    onSubmit: (code) => {
      if (afterAttempt(tryPadlockCode(state, code))) closePanel();
    },
  }));
}

function openKeypad() {
  showPanel(openKeypadPanel({
    onClose: closePanel,
    onSubmit: (code) => {
      if (afterAttempt(tryKeypadCode(state, code))) closePanel();
    },
  }));
}

function openDials() {
  showPanel(openDialPanel({
    state,
    onClose: closePanel,
    onTurnDial: (index) => { cycleDoorDial(state, index); playDialTurnSound(); refreshHud(); },
    onTryDoor: () => {
      if (afterAttempt(tryDoorDials(state), playEscapeSound)) {
        closePanel();
        showEscape();
      }
    },
  }));
}

function showEscape() {
  showPanel(openEscapePanel({
    state,
    secondsUsed: START_SECONDS - state.secondsLeft,
    onClose: closePanel,
    onReset: resetGame,
  }));
}

function resetGame() {
  state = createGameState();
  closePanel();
  playClickSound();
  refreshHud();
}

const ITEM_TARGETS = {
  'bench-drawer': 'brass-key',
  moonflower: 'watering-can',
  door: 'magnifier',
};

function handleHotspotClick(spot) {
  playClickSound();
  const wantedItem = ITEM_TARGETS[spot.id];
  if (wantedItem && state.selectedItem === wantedItem) {
    const target = spot.id === 'door' ? 'door-inscription' : spot.id;
    const result = useItemOnTarget(state, wantedItem, target);
    state.selectedItem = null;
    afterAttempt(result, spot.id === 'moonflower' ? playBloomSound : playUnlockSound);
    if (spot.id === 'door' && result.ok) openDials();
    return;
  }
  if (state.selectedItem && spot.id !== 'bloom-chart') {
    afterAttempt(useItemOnTarget(state, state.selectedItem, spot.id));
    state.selectedItem = null;
    refreshHud();
    return;
  }
  switch (spot.id) {
    case 'seed-cabinet':
      if (state.lock1PadlockOpen) state.message = 'The seed cabinet stands open, jars glowing. Brass Key and Seed Log are yours.';
      else openPadlock();
      break;
    case 'bloom-chart':
      state.message = bloomChartClueText();
      break;
    case 'bench-drawer':
      state.message = state.benchDrawerOpen
        ? 'The bench drawer is open and empty — the Watering Can is in your hands.'
        : 'A locked potting-bench drawer with a brass keyhole. Select a key, then click here.';
      if (!state.benchDrawerOpen) registerStall(state);
      break;
    case 'fountain':
      state.message = 'Moonlight on fountain water. The statue reaches for the moon; the firefly jars wait above.';
      break;
    case 'moonflower':
      state.message = state.moonflowerBloomed
        ? 'The moonflower glows silver. Firefly jars: North 6 · East 1 · South 9 · West 4.'
        : 'A dry moonflower, petals shut tight. The seed log mentioned water…';
      if (!state.moonflowerBloomed) registerStall(state);
      break;
    case 'keypad-box':
      if (state.lock2KeypadOpen) state.message = 'The iron box stands open. The Magnifier is yours.';
      else if (!state.moonflowerBloomed) {
        state.message = 'The keypad blinks “NO SIGNAL”. Something must wake it — the seed log knows.';
        registerStall(state);
      } else openKeypad();
      break;
    case 'door':
      if (state.lock3DoorOpen) showEscape();
      else openDials();
      break;
    default:
      break;
  }
  refreshHud();
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (1280 / rect.width),
    y: (event.clientY - rect.top) * (720 / rect.height),
  };
}

canvas.addEventListener('click', (event) => {
  if (openPanel) return;
  const { x, y } = canvasPoint(event);
  const spot = hotspotAtPoint(x, y);
  if (spot) handleHotspotClick(spot);
  else {
    registerStall(state);
    refreshHud();
  }
});

canvas.addEventListener('mousemove', (event) => {
  const { x, y } = canvasPoint(event);
  const spot = openPanel ? null : hotspotAtPoint(x, y);
  canvas.style.cursor = spot ? 'pointer' : 'default';
  if (spot) {
    hoverLabel.hidden = false;
    hoverLabel.textContent = spot.label;
    hoverLabel.style.left = `${x}px`;
    hoverLabel.style.top = `${y}px`;
  } else {
    hoverLabel.hidden = true;
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') { closePanel(); return; }
  if (openPanel && openPanel._handleKey) openPanel._handleKey(event);
});

hintButton.addEventListener('click', () => {
  playClickSound();
  if (hintButtonLabel(state).startsWith('🔒')) {
    state.message = 'No hint yet — the room has not stalled. Explore: click the cabinet, the chart, the bench…';
  } else {
    state.hintsUsed += 1;
    state.message = `💡 ${currentObjectiveHint(state, state.hintsUsed >= 2 ? 2 : 1)}`;
    state.stallClicks = 0;
    state.secondsSinceProgress = 0;
  }
  refreshHud();
});

document.getElementById('mute-button').addEventListener('click', (event) => {
  setSoundMuted(!isSoundMuted());
  event.currentTarget.textContent = isSoundMuted() ? '🔇' : '🔊';
  playClickSound();
});
document.getElementById('reset-button').addEventListener('click', resetGame);

function fitStageToWindow() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  document.getElementById('stage').style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStageToWindow);
fitStageToWindow();

if (!shotMode) {
  setInterval(() => {
    const before = locksSolvedCount(state);
    tickTimer(state, 1);
    if (locksSolvedCount(state) !== before || state.timeUp) refreshHud();
    else refreshHud();
  }, 1000);
}

const startTime = performance.now();
function animateRoom() {
  const t = shotMode ? 2.4 : (performance.now() - startTime) / 1000;
  drawGlasshouseRoom(ctx, state, t);
  if (!shotMode) requestAnimationFrame(animateRoom);
}
refreshHud();
animateRoom();

if (shotMode === 'keypad') openKeypad();
if (shotMode === 'dials') openDials();
if (shotMode === 'escape') showEscape();
