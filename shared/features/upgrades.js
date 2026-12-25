// Tienda de herramientas: reglas. Un puesto en la plaza; lo comprado es de todos y dura toda la partida. Tarea C14.
import { costOf } from '../religion.js';
import { place } from '../rooms/index.js';

export const TOOLS = { ...place('town', -8.2, -4.2), w: 1.6, d: 1.2 }; // el puesto; ya corta el paso en rooms/town.js
const REACH = 1; // metros hasta el borde del puesto

export const UPGRADES = {
  pews: { icon: '🪑', name: 'Más alfombrillas', price: 8, text: 'En Rezo: caben 6 fieles más' },
  amulet: { icon: '📿', name: 'Banco de amuletos', price: 6, text: 'En el taller: la gente también pedirá amuletos' },
  robe: { icon: '👘', name: 'Telar', price: 12, text: 'En el taller: la gente también pedirá túnicas' },
  bag: { icon: '🎒', name: 'Mochilas', price: 8, text: 'Cada uno lleva una segunda cosa: C o la rueda' },
  fridge: { icon: '🧊', name: 'Nevera', price: 8, text: 'En la cocina: guarda picados, huevos y sopas' },
  bigpot: { icon: '🫕', name: 'Olla grande', price: 10, text: '6 raciones por olla en vez de 4' },
  safepot: { icon: '🧯', name: 'Olla segura', price: 6, text: 'La comida tarda el doble en quemarse' },
  tray: { icon: '🍽️', name: 'Bandeja', price: 10, text: 'Cada uno lleva 2 platos de una vez' },
};
/** ¿Lo tiene ya el grupo? Vale para la partida y para la pantalla */
export const owns = (s, id) => !!s.mod?.upgrades?.has.includes(id);
/** ¿Está en el puesto y en la jornada? */
export const atTools = (p, s) => s.phase === 'play' && s.part === 'work'
  && Math.hypot(Math.max(0, Math.abs(p.x - TOOLS.x) - TOOLS.w / 2), Math.max(0, Math.abs(p.z - TOOLS.z) - TOOLS.d / 2)) < REACH;

export default {
  start(g) { g.mod.upgrades = { has: [] }; },

  pick(p, id, g) {
    if (!Object.hasOwn(UPGRADES, id) || owns(g, id) || !atTools(p, g)) return;
    const { price } = UPGRADES[id], cost = costOf(g, price);
    if (g.money < cost) { g.emit('nope', p); return; }
    g.money -= cost; g.mod.upgrades.has.push(id);
    g.emit('done', TOOLS);
  },

  seats: (g) => (owns(g, 'pews') ? 6 : 0),
  servings: (st, g) => (owns(g, 'bigpot') ? 1.5 : 1),
  burn: (st, g) => (owns(g, 'safepot') ? 0.5 : 1),
  carry: (p, g) => (owns(g, 'tray') ? 2 : 1),
};
