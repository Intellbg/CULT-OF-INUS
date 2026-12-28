// Compras: reglas. Se compra en la plaza; lo comprado es de todos y dura toda la partida. Tareas C14, C22 y C23.
import { STEP } from '../balance.js';
import { bigCost } from '../religion.js';
import { place, roomOf } from '../rooms/index.js';
import { calm } from './temple.js';
import { count } from './missions.js';

export const TOOLS = { ...place('town', -8.2, -4.2), w: 1.6, d: 1.2 }; // el puesto; ya corta el paso en rooms/town.js
const REACH = 1; // metros hasta el borde del puesto

export const RISE = 0.2; // lo que sube el precio con cada compra
export const TEMPLE = { pray: 1.5, calm: 0.25 }; // altar: cuánto más cunde rezar; vidrieras: paciencia que recupera cada segundo quien espera
// price: lo que cuesta jugando uno solo; con más jugadores sube (BAL.priceByPlayers)
// tab: pestaña del menú, que es la zona donde se usa ('all' = para todos); fixed: ni sube de precio ni hace subir a los demás; after: lo que hay que comprar antes
export const UPGRADES = {
  pews: { tab: 'temple', icon: '🪑', name: 'Más alfombrillas', price: 5, text: 'Caben 6 fieles más' },
  altar: { tab: 'temple', after: 'pews', icon: '✨', name: 'Altar de lujo', price: 7, text: 'Rezar cunde un 50% más' },
  glass: { tab: 'temple', after: 'altar', icon: '🪟', name: 'Vidrieras', price: 9, text: 'La gente aguanta más esperando, en todas las zonas' },
  fridge: { tab: 'kitchen', icon: '🧊', name: 'Nevera', price: 5, text: 'Guarda picados, huevos y sopas' },
  bigpot: { tab: 'kitchen', icon: '🫕', name: 'Olla grande', price: 7, text: 'De cada olla salen la mitad más de raciones' },
  safepot: { tab: 'kitchen', icon: '🧯', name: 'Olla segura', price: 4, text: 'La comida tarda el doble en quemarse' },
  amulet: { tab: 'workshop', fixed: true, icon: '📿', name: 'Banco de amuletos', price: 5, text: 'Convierte cualquier cosecha en un amuleto, para vender o para quien lo pida' },
  robe: { tab: 'workshop', fixed: true, icon: '👘', name: 'Telar', price: 9, text: 'Convierte guindilla, calabaza o seta en una túnica: es lo que mejor pagan' },
  bag: { tab: 'all', icon: '🎒', name: 'Mochilas', price: 6, text: 'Cada uno lleva una segunda cosa: C o la rueda' },
  tray: { tab: 'all', icon: '🍽️', name: 'Bandeja', price: 7, text: 'Cada uno lleva 2 platos de una vez' },
};
/** ¿Lo tiene ya el grupo? Vale para la partida y para la pantalla */
export const owns = (s, id) => !!s.mod?.upgrades?.has.includes(id);
/** Lo que hay que comprar antes que esto; '' = nada */
export const needs = (s, id) => { const { after } = UPGRADES[id]; return after && !owns(s, after) ? after : ''; };
/** Lo que cuesta ahora mismo: cada compra encarece las siguientes */
export const toolPrice = (s, id) => {
  const { price, fixed } = UPGRADES[id], n = fixed ? 0 : (s.mod?.upgrades?.has ?? []).filter((k) => !UPGRADES[k]?.fixed).length;
  return bigCost(s, price * (1 + RISE * n));
};
/** ¿Puede comprar? En cualquier sitio de la plaza y en la jornada */
export const canBuy = (p, s) => s.phase === 'play' && s.part === 'work' && roomOf(p).id === 'town';
/** ¿Está junto al puesto? Ahí el menú sale solo */
export const atTools = (p, s) => s.phase === 'play' && s.part === 'work'
  && Math.hypot(Math.max(0, Math.abs(p.x - TOOLS.x) - TOOLS.w / 2), Math.max(0, Math.abs(p.z - TOOLS.z) - TOOLS.d / 2)) < REACH;

export default {
  start(g) { g.mod.upgrades = { has: [] }; },

  pick(p, id, g) {
    if (!Object.hasOwn(UPGRADES, id) || owns(g, id) || needs(g, id) || !canBuy(p, g)) return;
    const cost = toolPrice(g, id);
    if (g.money < cost) { g.emit('nope', p); return; }
    g.money -= cost; g.mod.upgrades.has.push(id); count(g, 'buy');
    g.emit('done', TOOLS);
  },

  tick(g) { if (owns(g, 'glass')) calm(g, TEMPLE.calm * STEP); },

  seats: (g) => (owns(g, 'pews') ? 6 : 0),
  servings: (st, g) => (owns(g, 'bigpot') ? 1.5 : 1),
  burn: (st, g) => (owns(g, 'safepot') ? 0.5 : 1),
  carry: (p, g) => (owns(g, 'tray') ? 2 : 1),
};
