// Mochila: pantalla. Lo que llevas guardado. Tarea C15.
import { ITEMS } from '../../shared/tasks.js';
import { owns } from '../../shared/features/upgrades.js';

export default {
  hud(s, me) {
    if (!s || !owns(s, 'bag')) return '';
    const it = ITEMS[me.mod.bag?.item];
    return `🎒 ${it ? `${it.icon} ${it.name}` : '<small>vacía</small>'} <kbd>C</kbd>`;
  },
};
