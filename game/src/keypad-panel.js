// Big close-up panels for the two code locks: the seed-cabinet padlock
// (with the bloom-chart clue beside it) and the iron-box keypad (with the
// firefly-jar clue beside it). Mouse clicks and physical keyboard both work.
import { bloomChartClueText, fireflyClueText } from './locks-and-clues.js';

function buildCodePanel({ title, clueTitle, clueBody, onSubmit, onClose }) {
  const overlay = document.createElement('div');
  overlay.className = 'panel-overlay';
  let entry = '';
  overlay.innerHTML = `
    <div class="panel-card code-panel" role="dialog" aria-label="${title}">
      <div class="panel-clue">
        <h3>${clueTitle}</h3>
        <p>${clueBody}</p>
        <p class="panel-clue-note">Esc closes · type digits on your keyboard</p>
      </div>
      <div class="panel-main">
        <h2>${title}</h2>
        <div class="code-display" aria-live="polite">_ _ _ _</div>
        <div class="keypad-grid"></div>
        <div class="panel-actions">
          <button type="button" class="panel-btn ghost" data-act="close">Close</button>
          <button type="button" class="panel-btn primary" data-act="try">Try code</button>
        </div>
      </div>
    </div>`;
  const display = overlay.querySelector('.code-display');
  const grid = overlay.querySelector('.keypad-grid');
  const render = () => {
    display.textContent = [0, 1, 2, 3].map((i) => entry[i] || '_').join(' ');
  };
  const press = (key) => {
    if (key === 'C') entry = '';
    else if (key === '⌫') entry = entry.slice(0, -1);
    else if (entry.length < 4) entry += key;
    render();
  };
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].forEach((key) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'keypad-key';
    button.textContent = key;
    button.addEventListener('click', () => press(key));
    grid.appendChild(button);
  });
  overlay.querySelector('[data-act="close"]').addEventListener('click', onClose);
  overlay.querySelector('[data-act="try"]').addEventListener('click', () => onSubmit(entry));
  overlay.addEventListener('click', (event) => { if (event.target === overlay) onClose(); });
  overlay._handleKey = (event) => {
    if (/^[0-9]$/.test(event.key)) press(event.key);
    else if (event.key === 'Backspace') press('⌫');
    else if (event.key === 'Enter') onSubmit(entry);
  };
  render();
  return overlay;
}

export function openPadlockPanel({ onSubmit, onClose }) {
  return buildCodePanel({
    title: '🔒 LOCK 1 · Seed Cabinet Padlock',
    clueTitle: '🌸 The clue in plain sight',
    clueBody: bloomChartClueText(),
    onSubmit,
    onClose,
  });
}

export function openKeypadPanel({ onSubmit, onClose }) {
  return buildCodePanel({
    title: '⌨️ LOCK 2 · Iron Box Keypad',
    clueTitle: '✨ What the moonflower woke',
    clueBody: fireflyClueText(),
    onSubmit,
    onClose,
  });
}
