// Close-up of the door's four symbol dials, with the magnifier-read
// inscription beside them. Click a dial (or press 1-4) to turn it.
import { doorInscriptionText } from './locks-and-clues.js';

const DIAL_GLYPHS = { leaf: '🌿', moon: '☾', drop: '💧', star: '★' };
const DIAL_NAMES = { leaf: 'LEAF', moon: 'MOON', drop: 'DROP', star: 'STAR' };

export function openDialPanel({ state, onTurnDial, onTryDoor, onClose }) {
  const overlay = document.createElement('div');
  overlay.className = 'panel-overlay';
  const inscription = state.inscriptionRead
    ? doorInscriptionText()
    : 'A tiny carving sits above the dials, too small to read with bare eyes. Something in the iron box could help…';
  overlay.innerHTML = `
    <div class="panel-card dial-panel" role="dialog" aria-label="Symbol dials">
      <div class="panel-clue">
        <h3>🔍 The door inscription</h3>
        <p>${inscription}</p>
        <p class="panel-clue-note">Esc closes · keys 1-4 turn dials</p>
      </div>
      <div class="panel-main">
        <h2>🚪 LOCK 3 · Symbol Dials</h2>
        <div class="dial-row"></div>
        <div class="panel-actions">
          <button type="button" class="panel-btn ghost" data-act="close">Close</button>
          <button type="button" class="panel-btn primary" data-act="try">Try door</button>
        </div>
      </div>
    </div>`;
  const row = overlay.querySelector('.dial-row');
  const renderDials = () => {
    row.innerHTML = '';
    state.dials.forEach((symbol, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'symbol-dial';
      button.innerHTML = `<span class="dial-glyph">${DIAL_GLYPHS[symbol]}</span><span class="dial-name">${DIAL_NAMES[symbol]}</span>`;
      button.addEventListener('click', () => { onTurnDial(index); renderDials(); });
      row.appendChild(button);
    });
  };
  overlay.querySelector('[data-act="close"]').addEventListener('click', onClose);
  overlay.querySelector('[data-act="try"]').addEventListener('click', onTryDoor);
  overlay.addEventListener('click', (event) => { if (event.target === overlay) onClose(); });
  overlay._handleKey = (event) => {
    const index = ['1', '2', '3', '4'].indexOf(event.key);
    if (index >= 0) { onTurnDial(index); renderDials(); }
    else if (event.key === 'Enter') onTryDoor();
  };
  renderDials();
  return overlay;
}

export function openEscapePanel({ state, secondsUsed, onReset, onClose }) {
  const overlay = document.createElement('div');
  overlay.className = 'panel-overlay escape-overlay';
  const minutes = Math.floor(secondsUsed / 60);
  const seconds = String(secondsUsed % 60).padStart(2, '0');
  overlay.innerHTML = `
    <div class="panel-card escape-panel" role="dialog" aria-label="Escaped">
      <h2>🌙 You escaped the Midnight Glasshouse!</h2>
      <ul class="escape-summary">
        <li>✓ LOCK 1 · Seed cabinet padlock — bloom-chart heights 3·8·5·2</li>
        <li>✓ LOCK 2 · Iron box keypad — firefly jars 6·1·9·4</li>
        <li>✓ LOCK 3 · Symbol dials — leaf → moon → drop → star</li>
      </ul>
      <p class="escape-time">Escaped in ${minutes}:${seconds} · hints used: ${state.hintsUsed}</p>
      <div class="panel-actions">
        <button type="button" class="panel-btn ghost" data-act="close">Admire the room</button>
        <button type="button" class="panel-btn primary" data-act="reset">Play again</button>
      </div>
    </div>`;
  overlay.querySelector('[data-act="close"]').addEventListener('click', onClose);
  overlay.querySelector('[data-act="reset"]').addEventListener('click', onReset);
  overlay._handleKey = () => {};
  return overlay;
}
