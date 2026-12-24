// La zona de rezo: reglas. Entra gente del pueblo, reza ante la estatua y a cada persona se le pide una sola cosa con 1, 2 o 3. Tarea B6.
import { STEP } from '../balance.js';
import { place } from '../rooms/index.js';
import { route } from './helpers.js';

export const PRAY = {
  every: 12, first: 4, hungry: 0.75, max: 4, time: 25, // segundos entre personas y hasta la primera del día, con qué frecuencia llegan con hambre, cuántas a la vez y cuánto rezan
  walk: 3, reach: 1.7,                   // velocidad andando y a qué distancia se les puede pedir algo
  money: [2, 5], refuse: 0.25,           // dinero que dan y con qué frecuencia niegan el dinero o la comida
  join: 0.5, joinTrial: 0.25, offend: -1, // probabilidad de unirse (la segunda, con La Gran Prueba) y fe que se pierde si se niegan
};
const DOOR = place('temple', 0, 7.1); // la puerta de la plaza
const SPOTS = [[-2.4, -0.1], [2.4, -0.1], [-2.4, -2.3], [2.4, -2.3]].map(([x, z]) => place('temple', x, z)); // a los lados de la estatua
const COLORS = ['#e08e45', '#4fa3a5', '#c0587e', '#8a9a5b'];

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const praying = (n) => n.mod?.temple?.st === 'pray';
/** A quién se le puede pedir algo desde aquí: la persona más cercana que esté rezando. Vale para la partida y para la pantalla */
export function askable(p, s) {
  if (s.phase !== 'play' || s.part !== 'work') return null;
  return s.npcs.filter((n) => praying(n) && dist(n, p) < PRAY.reach).sort((a, b) => dist(a, p) - dist(b, p))[0] ?? null;
}
export const isFull = (s) => s.followers.length >= s.seats;

// n.mod.temple: { st: 'come' | 'pray' | 'leave', spot, t: segundos que le quedan rezando, path, icon: cómo se va }
function arrive(g, spot) {
  const n = g.addNpc({ ...DOOR, color: COLORS[Math.floor(g.rng() * COLORS.length)] });
  n.hungry = g.rng() < PRAY.hungry;
  n.mod.temple = { st: 'come', spot, t: PRAY.time, path: route(g, n, SPOTS[spot]) };
}
function leave(g, n, icon) { Object.assign(n.mod.temple, { st: 'leave', icon, path: route(g, n, DOOR) }); }
/** Da un paso; false si ya ha llegado */
function walk(n) {
  const [to] = n.mod.temple.path;
  if (!to) return false;
  const d = dist(n, to), step = PRAY.walk * STEP;
  if (d <= step) { n.x = to.x; n.z = to.z; n.mod.temple.path.shift(); } else { n.x += (to.x - n.x) / d * step; n.z += (to.z - n.z) / d * step; }
  return true;
}
const mine = (g) => g.npcs.filter((n) => n.mod.temple);
const clear = (g) => { g.npcs = g.npcs.filter((n) => !n.mod.temple); g.mod.temple = { next: PRAY.first }; };

export default {
  start: clear,
  night: clear,
  dawn: clear,

  tick(g) {
    const m = g.mod.temple, busy = mine(g).filter((n) => n.mod.temple.st !== 'leave').map((n) => n.mod.temple.spot);
    if ((m.next -= STEP) <= 0) {
      const free = SPOTS.map((_, i) => i).filter((i) => !busy.includes(i));
      if (free.length && mine(g).length < PRAY.max) { m.next = PRAY.every; arrive(g, free[Math.floor(g.rng() * free.length)]); }
      else m.next = 1; // no cabe nadie más: se vuelve a mirar enseguida
    }
    for (const n of mine(g)) {
      const t = n.mod.temple;
      if (t.st === 'pray') { if ((t.t -= STEP) <= 0) leave(g, n, '🙏'); continue; }
      if (walk(n)) continue;
      if (t.st === 'come') t.st = 'pray'; else g.npcs = g.npcs.filter((q) => q !== n);
    }
  },

  choose(p, k, g) {
    const n = askable(p, g);
    if (!n) return;
    const no = () => { g.addFaith(PRAY.offend, n); leave(g, n, '😤'); };
    if (k !== 1 && g.rng() < PRAY.refuse) { no(); return; }
    if (k === 0) {
      const [from, to] = PRAY.money, v = from + Math.floor(g.rng() * (to - from + 1));
      g.money += v; g.emit('coin', n, { v }); leave(g, n, '💰');
    } else if (k === 1) {
      if (isFull(g)) { g.emit('nope', p); return; } // sin sitio no cuesta nada
      if (g.rng() < (g.has('trial') ? PRAY.joinTrial : PRAY.join)) {
        g.npcs = g.npcs.filter((q) => q !== n); delete n.mod.temple;
        g.convert(n);
      } else no();
    } else {
      const food = g.rng() < 0.5 ? 'turnip' : 'egg';
      if (p.held) g.spawn(food, p.x, p.z); else p.held = food;
      g.emit('put', n); leave(g, n, food === 'egg' ? '🥚' : '🥕');
    }
  },
};
