// El pueblo: reglas. Una tienda compra lo que tenga precio (la que vende está en seeds.js) y unos vecinos pasean. Tareas B7 y B17.
// Las tiendas cortan el paso: sus medidas están también en `solids`, en shared/rooms/town.js.
import { STEP } from '../balance.js';
import { ITEMS } from '../tasks.js';
import { valueOf } from '../upgrades.js';
import { SOLIDS, place, roomOf } from '../rooms/index.js';

/** Lo que pagan por la primera, la segunda... de cada cosa en un día; luego no quieren más. Con 3 o 4 jugadores, dos de cada */
export const DEMAND = [1, 0.7, 0.4];
export const TOWN = { time: 0.6, neighbours: 5, walk: 1.6, rest: [1, 5] }; // segundos de Espacio, vecinos, su velocidad y cuánto se paran
export const STALLS = {
  sell: { ...place('town', -3, -4.2), w: 2.4, d: 1.2 },
  buy: { ...place('town', 3, -4.2), w: 2.4, d: 1.2 },
};
/** Lo que paga ahora la tienda; 0 = no lo compra, o hoy ya no quiere más */
export const priceOf = (k, s) => {
  const n = (s.mod.sold?.[k] ?? 0) - valueOf(s, 'clients', 0); // con clientes fijos, las primeras se pagan enteras
  const v = (ITEMS[k]?.price ?? 0) * valueOf(s, 'haggle', 1) * (DEMAND[Math.floor(Math.max(0, n) / (s.players.length > 2 ? 2 : 1))] ?? 0);
  return v && Math.max(1, Math.round(v * (s.mod.market ?? 1)));
};
const COLORS = ['#e08e45', '#4fa3a5', '#c0587e', '#8a9a5b', '#5f7fa8'];
const WALLS = SOLIDS.filter((b) => roomOf(b).id === 'town');

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
/** ¿Se puede ir en línea recta sin tocar casas ni la fuente? */
function clear(a, b) {
  const n = Math.ceil(dist(a, b) / 0.2);
  for (let i = 0; i <= n; i++) {
    const k = n ? i / n : 0, x = a.x + (b.x - a.x) * k, z = a.z + (b.z - a.z) * k;
    if (WALLS.some((w) => Math.abs(x - w.x) < w.w / 2 + 0.4 && Math.abs(z - w.z) < w.d / 2 + 0.4)) return false;
  }
  return true;
}
const spot = (g) => place('town', (g.rng() * 2 - 1) * 8.4, -2.8 + g.rng() * 7.2);

// n.mod.town: { to: adónde va o null, t: segundos que le quedan parado }
function settle(g) {
  for (let i = 0; i < TOWN.neighbours; i++) {
    let at = spot(g);
    for (let j = 0; j < 20 && !clear(at, at); j++) at = spot(g);
    if (!clear(at, at)) at = place('town', 0, -1.5);
    g.addNpc({ ...at, color: COLORS[i % COLORS.length] }).mod.town = { to: null, t: i };
  }
}
function stroll(g, n) {
  const m = n.mod.town;
  if (!m.to) {
    if ((m.t -= STEP) > 0) return;
    const to = spot(g);
    if (clear(n, to)) m.to = to; else m.t = 0.2; // hay algo en medio: enseguida prueba otro sitio
    return;
  }
  const d = dist(n, m.to), step = TOWN.walk * STEP;
  if (d > step) { n.x += (m.to.x - n.x) / d * step; n.z += (m.to.z - n.z) / d * step; return; }
  n.x = m.to.x; n.z = m.to.z; m.to = null;
  m.t = TOWN.rest[0] + g.rng() * (TOWN.rest[1] - TOWN.rest[0]);
}

export default {
  // mod.sold: { cosa: cuántas han comprado hoy }
  start(g) { g.mod.sold = {}; },
  dawn(g) { g.mod.sold = {}; },
  // mod.town del jugador: { at: tienda en la que está, prog: de 0 a 1 }
  player(p) { p.mod.town = { at: '', prog: 0 }; },

  tick(g) {
    const people = g.npcs.filter((n) => n.mod.town);
    if (!people.length) settle(g); // al empezar la primera jornada; se quedan toda la partida
    for (const n of people) stroll(g, n);
  },

  // se vende con algo que tenga precio en la mano
  targets(p, s) {
    const price = priceOf(p.held, s);
    if (price) return [{ ...STALLS.sell, feature: 'town', id: 'sell', verb: `vender ${ITEMS[p.held].name} (+${price} $)` }];
    return [];
  },

  work(p, o, rate, g) {
    if (o.feature !== 'town') return;
    const m = p.mod.town;
    if (m.at !== o.id) { m.at = o.id; m.prog = 0; }
    if ((m.prog += rate / TOWN.time) < 1) return;
    m.prog = 0;
    const v = priceOf(p.held, g);
    if (!v) return; // la última la acaba de vender otro
    g.mod.sold[p.held] = (g.mod.sold[p.held] ?? 0) + 1;
    g.money += v; p.held = null; g.emit('coin', o, { v });
  },
};
