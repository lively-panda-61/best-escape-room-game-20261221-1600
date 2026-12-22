// Bottom inventory bar: every found item as a labelled chip. Click an item
// to select it, then click a lock or object in the room to use it there.
import { ITEM_CATALOG } from './locks-and-clues.js';

const ITEM_ICONS = { key: '🗝️', book: '📖', can: '🪣', lens: '🔍' };

export function renderInventoryBar(container, state, onSelectItem) {
  container.innerHTML = '';
  const label = document.createElement('span');
  label.className = 'inventory-label';
  label.textContent = 'INVENTORY';
  container.appendChild(label);
  if (state.inventory.length === 0) {
    const empty = document.createElement('span');
    empty.className = 'inventory-empty';
    empty.textContent = 'nothing found yet — open LOCK 1';
    container.appendChild(empty);
    return;
  }
  state.inventory.forEach((itemId) => {
    const item = ITEM_CATALOG[itemId];
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'inventory-item' + (state.selectedItem === itemId ? ' selected' : '');
    button.innerHTML = `<span class="inventory-icon">${ITEM_ICONS[item.icon]}</span> ${item.label}`;
    button.title = item.blurb;
    button.addEventListener('click', () => onSelectItem(itemId));
    container.appendChild(button);
  });
  const hint = document.createElement('span');
  hint.className = 'inventory-tip';
  hint.textContent = state.selectedItem
    ? `using: ${ITEM_CATALOG[state.selectedItem].label} → click its target`
    : 'click an item, then click its lock';
  container.appendChild(hint);
}
