// La zona de rezo: reglas. Entra gente de la plaza, reza ante la estatua y se le puede hablar una vez (talk.js). Tareas B6 y B10.
import { STEP } from '../balance.js';
import { place } from '../rooms/index.js';
import { route } from './helpers.js';
import { meet } from './talk.js';

export const PRAY = {
  every: 12, first: 4, hungry: 0.75, max: 4, time: 25, // segundos entre personas y hasta la primera del día, con qué frecuencia llegan con hambre, cuántas a la vez y cuánto rezan
  walk: 3, digest: 12,                   // velocidad andando y segundos que se queda, como poco, después de comer
};
const DOOR = place('temple', 0, 7.1); // la puerta de la plaza
const SPOTS = [[-2.4, -0.1], [2.4, -0.1], [-2.4, -2.3], [2.4, -2.3]].map(([x, z]) => place('temple', x, z)); // a los lados de la estatua
const COLORS = ['#e08e45', '#4fa3a5', '#c0587e', '#8a9a5b'];

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// g.mod.temple: { next: segundos hasta el siguiente, extra: turistas que faltan por llegar, casi seguidos (events.js) }
// n.mod.temple: { st: 'come' | 'pray' | 'leave', spot, t: segundos que le quedan rezando, path, icon: cómo se va }
function arrive(g, spot) {
  const n = g.addNpc({ ...DOOR, color: COLORS[Math.floor(g.rng() * COLORS.length)] });
  n.hungry = g.rng() < PRAY.hungry;
  meet(g, n);
  n.mod.temple = { st: 'come', spot, t: PRAY.time, path: route(g, n, SPOTS[spot]) };
}
function leave(g, n, icon) { n.mod.talk.on = false; Object.assign(n.mod.temple, { st: 'leave', icon, path: route(g, n, DOOR) }); }
/** Da un paso; false si ya ha llegado */
function walk(n) {
  const [to] = n.mod.temple.path;
  if (!to) return false;
  const d = dist(n, to), step = PRAY.walk * STEP;
  if (d <= step) { n.x = to.x; n.z = to.z; n.mod.temple.path.shift(); } else { n.x += (to.x - n.x) / d * step; n.z += (to.z - n.z) / d * step; }
  return true;
}
const mine = (g) => g.npcs.filter((n) => n.mod.temple);
const clear = (g) => { g.npcs = g.npcs.filter((n) => !n.mod.temple); g.mod.temple = { next: PRAY.first, extra: 0 }; };

export default {
  start: clear,
  night: clear,
  dawn: clear,

  tick(g) {
    const m = g.mod.temple, busy = mine(g).filter((n) => n.mod.temple.st !== 'leave').map((n) => n.mod.temple.spot);
    if ((m.next -= STEP) <= 0) {
      const free = SPOTS.map((_, i) => i).filter((i) => !busy.includes(i));
      if (free.length && mine(g).length < PRAY.max) { m.next = m.extra > 0 ? 1.5 : PRAY.every; if (m.extra > 0) m.extra--; arrive(g, free[Math.floor(g.rng() * free.length)]); }
      else m.next = 1; // no cabe nadie más: se vuelve a mirar enseguida
    }
    for (const n of mine(g)) {
      const t = n.mod.temple;
      if (t.st === 'pray') { if (n.mod.talk.end) leave(g, n, n.mod.talk.end); else if ((t.t -= STEP) <= 0) leave(g, n, '🙏'); continue; }
      if (walk(n)) continue;
      if (t.st === 'come') { t.st = 'pray'; n.mod.talk.on = true; } else g.npcs = g.npcs.filter((q) => q !== n);
    }
  },

  // recién comido, se queda lo justo para charlar
  fed(p, n) { const t = n.mod.temple; if (t?.st === 'pray') t.t = Math.max(t.t, PRAY.digest); },
};
