// Mochila: pantalla. Lo que llevas guardado. Tarea C15.
import { ITEMS } from '../../shared/tasks.js';
import { owns } from '../../shared/features/upgrades.js';

export default {
  hud(s, me) {
    if (!s || !owns(s, 'bag')) return '';
    const list = me.mod.bag?.items ?? [];
    return `🎒 ${list.length === 1 ? `${ITEMS[list[0]].icon} ${ITEMS[list[0]].name}` : list.map((k) => ITEMS[k].icon).join(' ') || '<small>vacía</small>'} <kbd>C</kbd>`;
  },
};
