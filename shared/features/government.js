// El gobierno: reglas. Según los fieles que haya, manda un inspector al templo y ofrece un trato en el ayuntamiento. Tarea B14.
import { PARTS, STEP } from '../balance.js';
import { place } from '../rooms/index.js';
import { isMeal } from '../tasks.js';
import { route } from './helpers.js';

export const VISIT = {
  followers: 5, at: 60, wait: 40,  // fieles para que venga, segundos de jornada que tarda y lo que espera
  fine: 10, stains: 2, dirty: 15,  // multa; manchas que perdona al enseñarle la iglesia y multa si hay más
  ignored: 10, faith: -5,          // dinero y fe que se pierden si nadie le atiende
  walk: 3, reach: 1.7,
};
// last: no ofrece nada en los últimos segundos de la jornada; si no, el trato saldría gratis
export const DEAL = { followers: 8, at: 30, last: 90, wait: 60, money: 25, faith: 0.5 };

const DOOR = place('temple', 0, 7.1), SPOT = place('temple', -5.2, 1.2); // por donde entra el inspector y donde espera
const HALL = place('town', -6.7, 2.7); // la puerta del ayuntamiento

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const working = (s) => s.phase === 'play' && s.part === 'work';
const mine = (s, st) => (working(s) && s.npcs.find((n) => n.mod?.government?.st === st)) || null;
/** El inspector, si está esperando; y quien ofrece el trato. Valen para la partida y para la pantalla */
export const inspector = (s) => mine(s, 'wait');
export const dealer = (s) => mine(s, 'deal');
export const close = (n, p, extra = 0) => !!n && dist(n, p) < VISIT.reach + extra;
export const hasDeal = (s) => !!s.mod?.government?.half;

const take = (g, v) => { const paid = Math.min(v, g.money); g.money -= paid; return paid; }; // el dinero nunca baja de 0
/** Se despide y se marcha. `how` es cómo ha ido: 'paid', 'clean', 'dirty', 'soup' o 'ignored' */
function leave(g, n, how, icon, text) {
  g.emit('emote', n, { id: n.id, e: text }); g.emit('inspector', n, { how });
  Object.assign(n.mod.government, { st: 'leave', icon, path: route(g, n, DOOR) });
}
/** Da un paso; false si ya ha llegado */
function walk(n) {
  const { path } = n.mod.government, [to] = path;
  if (!to) return false;
  const d = dist(n, to), step = VISIT.walk * STEP;
  if (d <= step) { n.x = to.x; n.z = to.z; path.shift(); } else { n.x += (to.x - n.x) / d * step; n.z += (to.z - n.z) / d * step; }
  return true;
}
const remove = (g, n) => { g.npcs = g.npcs.filter((q) => q !== n); };
function reset(g) {
  g.npcs = g.npcs.filter((n) => !n.mod.government);
  g.mod.government = { visited: false, offered: false, half: false };
}

export default {
  // g.mod.government: { visited, offered: lo que ya ha hecho hoy, half: se ha aceptado el trato }
  // n.mod.government: { st: 'come' | 'wait' | 'leave' (inspector) o 'deal' (trato), t: segundos que le quedan, path, icon: cómo se va }
  start: reset,
  dawn: reset,
  night: reset,

  tick(g) {
    const m = g.mod.government, spent = PARTS.work.time - g.time, many = g.followers.length;
    // si a esa hora aún no hay bastantes fieles, viene en cuanto los haya, siempre que le dé tiempo a esperar
    if (!m.visited && many >= VISIT.followers && spent >= VISIT.at && g.time > VISIT.wait + 10) {
      m.visited = true;
      const n = g.addNpc({ ...DOOR, color: '#3a3f55' });
      n.mod.government = { st: 'come', t: VISIT.wait, path: route(g, n, SPOT), icon: '' };
    }
    if (!m.offered && many >= DEAL.followers && spent >= DEAL.at && g.time > DEAL.last) {
      m.offered = true;
      g.addNpc({ ...HALL, color: '#2f6f8f' }).mod.government = { st: 'deal', t: DEAL.wait, path: [], icon: '' };
    }
    for (const n of g.npcs.filter((q) => q.mod.government)) {
      const q = n.mod.government;
      if (q.st === 'deal') { if ((q.t -= STEP) <= 0) remove(g, n); continue; }
      if (q.st === 'wait') {
        if ((q.t -= STEP) > 0) continue;
        g.addFaith(VISIT.faith, n);
        leave(g, n, 'ignored', '😡', `😡 ¡Nadie me atiende! -${take(g, VISIT.ignored)} $`);
        continue;
      }
      if (walk(n)) continue;
      if (q.st === 'come') q.st = 'wait'; else remove(g, n);
    }
  },

  // 'pay', 'show' y 'soup' son para el inspector; 'deal', para el trato
  pick(p, id, g) {
    if (id === 'deal') {
      const n = dealer(g);
      if (!close(n, p, 0.6)) return;
      g.mod.government.half = true; g.money += DEAL.money;
      g.emit('coin', n, { v: DEAL.money }); remove(g, n);
      return;
    }
    const n = inspector(g);
    if (!close(n, p, 0.6)) return;
    if (id === 'pay') {
      if (g.money < VISIT.fine) { g.emit('nope', p); return; }
      leave(g, n, 'paid', '🧾', `🧾 Todo en regla: -${take(g, VISIT.fine)} $`);
    } else if (id === 'show') {
      const dirty = g.items.filter((i) => i.k === 'stain').length > VISIT.stains;
      if (dirty) leave(g, n, 'dirty', '🤢', `🤢 ¡Qué asco! -${take(g, VISIT.dirty)} $`);
      else leave(g, n, 'clean', '👍', '👍 ¡Qué limpio!');
    } else if (id === 'soup') {
      if (!isMeal(p.held)) { g.emit('nope', p); return; }
      g.spend(p); leave(g, n, 'soup', '😋', '😋 Yo no he visto nada');
    }
  },

  faith: (f, g) => (hasDeal(g) ? DEAL.faith : 1),
};
