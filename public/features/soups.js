// Sopas con poderes: pantalla. Lo que da la sopa que llevas y los poderes que tienes, con el tiempo que queda. Tarea C13.
import { ITEMS, PLANTS, isMeal } from '../../shared/tasks.js';
import { canEat } from '../../shared/features/soups.js';

const clock = (n) => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}`;

export default {
  hud(s, me) {
    if (!me) return '';
    const lines = Object.entries(me.mod?.soups ?? {}).map(([id, t]) => `${PLANTS[id].power.icon} ${PLANTS[id].power.text} <b class="g">${clock(Math.ceil(t))}</b>`);
    if (isMeal(me.held) && canEat(me, s)) {
      const gives = Object.keys(ITEMS[me.held].powers ?? {}).map((id) => PLANTS[id].power.icon).join('');
      lines.push(`<kbd>R</kbd> comértela ${gives || '<small>(sin poder)</small>'}`);
    }
    return lines.join('<br>');
  },
};
