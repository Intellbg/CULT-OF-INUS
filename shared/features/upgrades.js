// Tienda de herramientas: reglas. Un puesto en la plaza; lo comprado es de todos y dura toda la partida. Tarea C14.
import { costOf } from '../religion.js';
import { place } from '../rooms/index.js';

export const TOOLS = { ...place('town', -8.2, -4.2), w: 1.6, d: 1.2 }; // el puesto; ya corta el paso en rooms/town.js
const REACH = 1; // metros hasta el borde del puesto

// opens: zona de zones.js que se abre al comprarlo
export const UPGRADES = {
  candles: { icon: '🕯️', name: 'Mesa de velas', price: 8, text: 'Cera y fábrica de velas, en el taller', opens: 'candles' },
  amulet: { icon: '📿', name: 'Banco de amuletos', price: 12, text: 'Para fabricarlos en el taller y venderlos' },
  robe: { icon: '👘', name: 'Telar', price: 20, text: 'Para fabricar túnicas en el taller y venderlas' },
  bag: { icon: '🎒', name: 'Mochilas', price: 15, text: 'Cada uno lleva una segunda cosa: C o la rueda' },
  fridge: { icon: '🧊', name: 'Nevera', price: 15, text: 'En la cocina: guarda picados, huevos y sopas' },
  bigpot: { icon: '🫕', name: 'Olla grande', price: 20, text: '6 raciones por olla en vez de 4' },
  safepot: { icon: '🧯', name: 'Olla segura', price: 12, text: 'La comida tarda el doble en quemarse' },
  tray: { icon: '🍽️', name: 'Bandeja', price: 20, text: 'Cada uno lleva 2 platos de una vez' },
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
    const { price, opens } = UPGRADES[id], cost = costOf(g, price);
    if (g.money < cost) { g.emit('nope', p); return; }
    g.money -= cost; g.mod.upgrades.has.push(id);
    if (opens) g.mod.zones.open[opens] = true;
    g.emit('done', TOOLS);
  },

  servings: (st, g) => (owns(g, 'bigpot') ? 1.5 : 1),
  burn: (st, g) => (owns(g, 'safepot') ? 0.5 : 1),
  carry: (p, g) => (owns(g, 'tray') ? 2 : 1),
};
