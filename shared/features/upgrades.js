// Compras: reglas. Se compra en la plaza; lo comprado es de todos y dura toda la partida. Los datos, en shared/upgrades.js. Tareas C14, C22 y C23.
import { STEP } from '../balance.js';
import { place, roomOf } from '../rooms/index.js';
import { OPEN_TIME } from './zones.js';
import { STATIONS } from '../tasks.js';
import { UPGRADES, lvl, needs, opensOf, owns, toolPrice, valueOf } from '../upgrades.js';
import { calm } from './temple.js';
import { count } from './missions.js';

export * from '../upgrades.js';
export const TOOLS = { ...place('town', -8.2, -4.2), w: 1.6, d: 1.2 }; // el puesto; ya corta el paso en rooms/town.js
const REACH = 1; // metros hasta el borde del puesto
/** ¿Puede comprar? En cualquier sitio de la plaza y en la jornada */
export const canBuy = (p, s) => s.phase === 'play' && s.part === 'work' && roomOf(p).id === 'town';
/** ¿Está junto al puesto? Ahí el menú sale solo */
export const atTools = (p, s) => s.phase === 'play' && s.part === 'work'
  && Math.hypot(Math.max(0, Math.abs(p.x - TOOLS.x) - TOOLS.w / 2), Math.max(0, Math.abs(p.z - TOOLS.z) - TOOLS.d / 2)) < REACH;

/** Muebles que llegarían con el siguiente nivel: su hueco se ve marcado en el suelo */
export const nextSpots = (s) => STATIONS.filter((st) => st.lv && st.lv === lvl(s, st.zone) + 1);

function buy(g, id) {
  const cost = toolPrice(g, id), { place: zone } = UPGRADES[id];
  g.money -= cost;
  if (zone) for (const k of opensOf(zone)) g.mod.zones.open[k] = true;
  else {
    g.mod.upgrades.has.push(id);
    for (const st of g.stations) if (st.type === 'garden' && st.zone === id && st.lv === lvl(g, id)) g.plant(st, 'turnip'); // recién hecha: a regarla
  }
  count(g, 'buy');
}

export default {
  // mod.upgrades: { has: lo comprado, en orden (cada nivel es una entrada con el mismo nombre), prog: lo que se está pagando en su sitio, de 0 a 1 }
  start(g) { g.mod.upgrades = { has: [], prog: {} }; },

  pick(p, id, g) {
    if (!Object.hasOwn(UPGRADES, id) || needs(g, id) || !canBuy(p, g)) return;
    const cost = toolPrice(g, id);
    if (cost === null) return;
    if (g.money < cost) { g.emit('nope', p); return; }
    buy(g, id); g.emit('done', TOOLS);
  },

  // también se paga en el propio hueco, con Espacio y puesto encima: así nadie compra sin querer al trabajar al lado
  targets: (p, s) => (s.mod.tutorial ? [] : nextSpots(s).filter((st) => toolPrice(s, st.zone) <= s.money)
    .map((st) => ({ x: st.x, z: st.z, w: 0, d: 0, feature: 'upgrades', id: st.zone, verb: `comprar ${UPGRADES[st.zone].name} (${toolPrice(s, st.zone)} $)` }))),
  work(p, o, rate, g) {
    if (o.feature !== 'upgrades') return;
    const { prog } = g.mod.upgrades;
    if ((prog[o.id] = (prog[o.id] ?? 0) + rate / OPEN_TIME) < 1 || toolPrice(g, o.id) > g.money) return;
    delete prog[o.id]; buy(g, o.id); g.emit('done', o);
  },

  tick(g) { if (owns(g, 'glass')) calm(g, valueOf(g, 'glass', 0) * STEP); },

  seats: (g) => valueOf(g, 'pews', 0),
  coins: (g) => valueOf(g, 'alms', 1),
  burn: (st, g) => 1 / valueOf(g, 'safepot', 1),
  cook: (st, g) => valueOf(g, 'stove', 1),
  grow: (st, g) => valueOf(g, 'soil', 1),
  carry: (p, g) => valueOf(g, 'tray', 1),
  speed: (p, inp, s) => valueOf(s, 'shoes', 1),
  skill: (p, o, g) => (o.type === 'factory' ? valueOf(g, 'mold', 1) : o.feature === 'workshop' ? valueOf(g, o.id, 1) : 1),
};
