// El pueblo: reglas. Una tienda compra lo que tenga precio (la que vende está en seeds.js) unos vecinos pasean y de las casas sale gente con hambre. Tareas B7 y B11.
// Las tiendas cortan el paso: sus medidas están también en `solids`, en shared/rooms/town.js.
import { STEP } from '../balance.js';
import { ITEMS } from '../tasks.js';
import { SOLIDS, place, roomOf } from '../rooms/index.js';
import { meet } from './talk.js';

export const TOWN = { time: 0.6, neighbours: 5, walk: 1.6, rest: [1, 5] }; // segundos de Espacio, vecinos, su velocidad y cuánto se paran
export const STALLS = {
  sell: { ...place('town', -3, -4.2), w: 2.4, d: 1.2 },
  buy: { ...place('town', 3, -4.2), w: 2.4, d: 1.2 },
};
// gente de las casas: segundos hasta la primera del día y entre una y otra, cuántas piden a la vez, cuánto esperan, cuánto se quedan como poco tras comer y cuánto tardan en entrar al acabar
export const HOME = { first: 8, every: 25, max: 2, wait: 45, digest: 20, bye: 2 };
export const HOUSES = [-2.8, 3.3, 7.2].map((x) => place('town', x, 2.55)); // delante de cada puerta
/** Lo que paga hoy la tienda; 0 = no lo compra */
export const priceOf = (k, s) => Math.round((ITEMS[k]?.price ?? 0) * (s.mod.market ?? 1));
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

// n.mod.home: { i: su casa, t: segundos que le quedan fuera, icon: '' o cómo se despide }
const callers = (g) => g.npcs.filter((n) => n.mod.home);
const indoors = (g) => { g.npcs = g.npcs.filter((n) => !n.mod.home); g.mod.town = { next: HOME.first }; };
function homes(g) {
  const m = g.mod.town, out = callers(g);
  if ((m.next -= STEP) <= 0) {
    const free = HOUSES.map((_, i) => i).filter((i) => !out.some((n) => n.mod.home.i === i));
    if (free.length && out.filter((n) => !n.mod.home.icon).length < HOME.max) {
      const i = free[Math.floor(g.rng() * free.length)], n = g.addNpc({ ...HOUSES[i], color: COLORS[Math.floor(g.rng() * COLORS.length)] });
      n.hungry = true; meet(g, n); n.mod.talk.on = true; n.mod.home = { i, t: HOME.wait, icon: '' };
      m.next = HOME.every;
    } else m.next = 1; // ya piden bastantes: se vuelve a mirar enseguida
  }
  for (const n of out) {
    const h = n.mod.home;
    if (n.mod.talk.end && !h.icon) { h.icon = n.mod.talk.end; h.t = HOME.bye; }
    if ((h.t -= STEP) <= 0) g.npcs = g.npcs.filter((q) => q !== n); // entra en casa, sin castigo
  }
}

export default {
  start: indoors,
  night: indoors,
  dawn: indoors,
  // recién comido, se queda en la puerta lo justo para charlar
  fed(p, n) { const h = n.mod.home; if (h) h.t = Math.max(h.t, HOME.digest); },

  // mod.town del jugador: { at: tienda en la que está, prog: de 0 a 1 }
  player(p) { p.mod.town = { at: '', prog: 0 }; },

  tick(g) {
    const people = g.npcs.filter((n) => n.mod.town);
    if (!people.length) settle(g); // al empezar la primera jornada; se quedan toda la partida
    for (const n of people) stroll(g, n);
    homes(g);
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
    g.money += v; p.held = null; g.emit('coin', o, { v });
  },
};
