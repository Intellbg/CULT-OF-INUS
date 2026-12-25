// Fieles que ayudan: reglas. De noche se pide un ayudante con Espacio, se paga al amanecer y limpia manchas... a su manera. Tarea B3.
import { STEP, BAL } from '../balance.js';
import { SOLIDS, roomOf } from '../rooms/index.js';
import { RECIPES, STAIN } from '../tasks.js';
import { fences } from './zones.js';
import { failOf } from './veterans.js';

export const HELPERS = {
  price: 20, max: 2, hold: 1,        // precio, ayudantes como mucho y segundos de Espacio para pedirlo
  clean: 4, walk: 4,                 // segundos en limpiar una mancha y velocidad (la misma con que la pantalla mueve a los fieles)
  chase: 5, sleep: 25, wake: 1.8,    // persigue un pollo; duerme como mucho; a qué distancia lo despierta alguien corriendo
};

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const isHelper = (f) => !!f.mod?.helper;
const fresh = { st: 'work', t: 0, wait: 0, goal: 0, ready: false, trip: false };
/** Por qué no se puede contratar ('' = sí se puede). Vale para la partida y para la pantalla */
export function noHire(s) {
  if (s.followers.filter(isHelper).length >= HELPERS.max) return 'max';
  if (s.followers.every(isHelper)) return 'nobody';
  return s.money < HELPERS.price ? 'money' : '';
}
/** La última noche no hay mañana en la que trabajar */
export const lastDay = (s) => s.day >= BAL.dayGoals.length;

// ---------- caminar rodeando los muebles y las zonas cerradas ----------
const CELL = 0.5;
export const blocked = (g, o) => [...fences(g), ...g.stations, ...SOLIDS].some((s) => Math.abs(o.x - s.x) < s.w / 2 + 0.35 && Math.abs(o.z - s.z) < s.d / 2 + 0.35);
function clear(g, a, b) {
  const n = Math.ceil(dist(a, b) / 0.2);
  for (let i = 1; i < n; i++) if (blocked(g, { x: a.x + (b.x - a.x) * i / n, z: a.z + (b.z - a.z) * i / n })) return false;
  return true;
}
/** Puntos por los que pasar para ir de `from` a `to`, dentro de la misma zona */
export function route(g, from, to) {
  if (clear(g, from, to)) return [to];
  const r = roomOf(from), left = r.x - r.hx, NX = Math.floor(r.hx * 2 / CELL), NZ = Math.floor(r.hz * 2 / CELL);
  const cellOf = (o) => [Math.max(0, Math.min(NX - 1, Math.floor((o.x - left) / CELL))), Math.max(0, Math.min(NZ - 1, Math.floor((o.z + r.hz) / CELL)))];
  const center = (i, j) => ({ x: (i + 0.5) * CELL + left, z: (j + 0.5) * CELL - r.hz });
  const [si, sj] = cellOf(from), [ti, tj] = cellOf(to), key = (i, j) => j * NX + i;
  const prev = new Map([[key(ti, tj), null]]), queue = [[ti, tj]];
  for (let q = 0; q < queue.length && !prev.has(key(si, sj)); q++) {
    const [i, j] = queue[q];
    for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
      if (a < 0 || b < 0 || a >= NX || b >= NZ || prev.has(key(a, b))) continue;
      if (blocked(g, center(a, b)) && !(a === si && b === sj)) continue;
      prev.set(key(a, b), [i, j]); queue.push([a, b]);
    }
  }
  const cells = [];
  for (let c = prev.get(key(si, sj)); c; c = prev.get(key(...c))) cells.push(center(...c));
  // se queda solo con las esquinas
  const path = [];
  let at = from;
  for (let i = 0; i < cells.length; i++) if (!clear(g, at, cells[i + 1] ?? to)) { path.push(cells[i]); at = cells[i]; }
  return [...path, to];
}

// ---------- el ayudante ----------
// h = f.mod.helper: { st: 'work' | 'sleep' | 'chase', t: segundos que faltan, home, goal: mancha, trip, path }
const chicks = (g, f) => g.chickens.filter((c) => roomOf(c) === roomOf(f)); // solo persigue a los de su zona
const say = (g, f, e) => g.emit('emote', f, { id: f.id, e });
// se cambia el sitio del fiel y la pantalla lo lleva andando; aquí solo se espera lo que tarda
function walkTo(g, f, to) { f.mod.helper.path = route(g, f, to).map((q) => [q.x, q.z]); }
function walking(f) {
  const h = f.mod.helper;
  if ((h.wait = Math.max(0, h.wait - STEP)) > 0) return true;
  if (!h.path.length) return false;
  const [x, z] = h.path.shift();
  h.wait = dist(f, { x, z }) / HELPERS.walk; f.x = x; f.z = z;
  return true;
}
const beside = (f, o) => {
  const d = dist(f, o) || 1, k = Math.min(0.7, d) / d;
  return { x: o.x + (f.x - o.x) * k, z: o.z + (f.z - o.z) * k };
};
const work = (h) => { h.st = 'work'; h.goal = 0; h.trip = false; };

function clean(g, f) {
  const h = f.mod.helper, mine = g.items.find((i) => i.id === h.goal);
  if (!mine) {
    if (h.goal) work(h); // la ha limpiado otro
    const taken = g.followers.filter((q) => q !== f && isHelper(q)).map((q) => q.mod.helper.goal);
    const next = g.stains().filter((i) => !taken.includes(i.id)).sort((a, b) => dist(a, f) - dist(b, f))[0];
    if (next) { h.goal = next.id; h.ready = false; walkTo(g, f, beside(f, next)); }
    else if (dist(f, h.home) > 0.1 && !h.path.length) walkTo(g, f, h.home);
    return;
  }
  if (walking(f)) return;
  if (!h.ready) {
    h.ready = true;
    // al llegar se decide si esta vez va a meter la pata, y cómo (cuánto falla depende de su veteranía)
    if (g.rng() < failOf(f, g)) {
      const kind = Math.floor(g.rng() * 3);
      if (kind === 0) { h.st = 'sleep'; h.t = HELPERS.sleep; say(g, f, '💤'); return; }
      if (kind === 1 && chicks(g, f).length) { h.st = 'chase'; h.t = HELPERS.chase; h.goal = 0; say(g, f, '🐔 ¡Ven aquí!'); return; }
      h.trip = true;
    }
  }
  g.scrub({ x: f.x, z: f.z, vx: 0, vz: 0, a: 0 }, mine.id, STEP * RECIPES.stain.time / HELPERS.clean);
  if (g.items.includes(mine)) return;
  if (h.trip && g.stains().length < STAIN.max) {
    const a = g.rng() * 6.28;
    g.spawn('stain', mine.x + Math.sin(a) * 1.5, mine.z + Math.cos(a) * 1.5, { prog: 0 });
    say(g, f, '💦 ¡Ups!');
  }
  work(h);
}

export default {
  // mod.helpers del jugador: { hold: segundos de Espacio, want: ha pedido un ayudante }
  player(p) { p.mod.helpers = { hold: 0, want: false }; },

  /** De noche, mantener Espacio pide o cancela. También se ejecuta en el navegador */
  move(p, inp, s) {
    const m = p.mod.helpers;
    if (!m) return;
    if (!inp.w || s.phase !== 'play' || s.part !== 'night') { m.hold = 0; return; }
    const before = m.hold;
    m.hold = Math.min(HELPERS.hold, before + STEP);
    if (before >= HELPERS.hold || m.hold < HELPERS.hold) return;
    if (m.want) m.want = false;
    else m.want = !lastDay(s) && !noHire(s) && !s.players.some((q) => q.id !== p.id && q.mod.helpers?.want);
  },

  dawn(g) {
    for (const f of g.followers.filter(isHelper)) {
      const { home } = f.mod.helper;
      f.x = home.x; f.z = home.z; f.mod.helper = { ...fresh, home, path: [] };
    }
    const asked = g.players.some((p) => p.mod.helpers.want);
    for (const p of g.players) p.mod.helpers = { hold: 0, want: false };
    if (!asked || noHire(g)) return;
    const f = g.followers.find((q) => !isHelper(q));
    g.money -= HELPERS.price;
    f.mod.helper = { ...fresh, home: { x: f.x, z: f.z }, path: [] };
    say(g, f, '🧹 ¡Yo limpio!');
  },

  tick(g) {
    for (const f of g.followers.filter(isHelper)) {
      const h = f.mod.helper;
      if (h.st === 'work') { if (h.goal || !walking(f)) clean(g, f); continue; }
      h.t -= STEP;
      if (h.st === 'sleep') {
        // con «Prohibido correr» basta con pasar andando
        const fast = g.has('norun') ? 3 : 5;
        const noise = g.players.some((p) => Math.hypot(p.vx, p.vz) > fast && dist(p, f) < HELPERS.wake);
        if (noise || h.t <= 0) { h.st = 'work'; say(g, f, '❗ ¡Ya voy!'); } // sigue con la misma mancha
        continue;
      }
      if (h.t <= 0 || !chicks(g, f).length) { h.path = []; work(h); continue; }
      if (walking(f)) continue;
      const c = chicks(g, f).sort((a, b) => dist(a, f) - dist(b, f))[0];
      walkTo(g, f, beside(f, c));
    }
  },
};
