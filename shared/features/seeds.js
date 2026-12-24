// Tienda de la plaza: reglas. Vende, en un menú, las semillas de PLANTS (shared/tasks.js). Tarea C11.
import { costOf } from '../religion.js';
import { PLANTS } from '../tasks.js';
import { STALLS } from './town.js';

export const GOODS = Object.fromEntries(Object.entries(PLANTS).map(([id, p]) => [id, { price: p.seed }])); // planta -> precio de su semilla, sin descuentos
export const REACH = 1; // metros hasta el borde del puesto

/** ¿Está en el puesto y puede comprar? Vale para la partida y para la pantalla */
export const atShop = (p, s) => s.phase === 'play' && s.part === 'work' && !p.held
  && Math.hypot(Math.max(0, Math.abs(p.x - STALLS.buy.x) - STALLS.buy.w / 2), Math.max(0, Math.abs(p.z - STALLS.buy.z) - STALLS.buy.d / 2)) < REACH;

export default {
  pick(p, id, g) {
    if (!Object.hasOwn(GOODS, id) || !atShop(p, g)) return;
    const price = costOf(g, GOODS[id].price);
    if (g.money < price) { g.emit('nope', p); return; }
    g.money -= price; p.held = 'seed_' + id; g.emit('done', STALLS.buy);
  },
};
