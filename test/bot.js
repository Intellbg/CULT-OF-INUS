// Bot sencillo que juega con las mismas entradas que un humano. Sirve para medir balance.
import { BAL, edgeDist, isBroken, isLocked, ROOMS, room, roomOf, useTarget, workTarget } from '../shared/config.js';
import { GESTURES, ROUNDS } from '../shared/features/ritual.js';
import { blocked, route } from '../shared/features/helpers.js';
import { noRoom } from '../shared/features/temple.js';
import { WELL, isDry } from '../shared/features/garden.js';
import { DOORS, GATES, isShut } from '../shared/features/zones.js';
// por qué puerta se sale para llegar antes a cada zona, y cuántas se cruzan
const WAY = ROOMS.map((from) => {
  const way = { [from.id]: { n: 0 } }, queue = [from.id];
  for (const id of queue) for (const q of room(id).doors) if (!way[q.to]) { way[q.to] = { n: way[id].n + 1, door: way[id].door ?? q }; queue.push(q.to); }
  return way;
});
const way = (a, b) => WAY[roomOf(a).i][roomOf(b).id];
const d = (a, b) => { const { n } = way(a, b); return n ? n * 14 + Math.abs(a.z) / 9 : Math.hypot(a.x - b.x, a.z - b.z); };
/** Hueco libre junto a un mueble, desde donde se usa */
const beside = (g, o, p) => (o.w ? [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([a, b]) => ({ x: o.x + a * (o.w / 2 + 0.55), z: o.z + b * (o.d / 2 + 0.55) }))
  .filter((q) => !blocked(g, q) && Math.abs(q.z) < roomOf(o).hz - 0.4 && Math.abs(q.x - roomOf(o).x) < roomOf(o).hx - 0.4).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0] : null) ?? { x: o.x, z: o.z };
let s = 0;
export function bot(p, g, others = []) {
  const inp = { s: ++s, x: 0, z: 0, r: false, w: false, a: null };
  if (g.vote && g.vote.by[p.id] === undefined) { inp.a = 'v0'; return inp; }
  const st = (type, f = () => true) => g.stations.filter((q) => q.type === type && !isLocked(q, g) && !isBroken(q) && f(q)).sort((a, b) => d(a, p) - d(b, p))[0];
  const taken = (o) => others.some((q) => q.goal?.o === o);
  // la gente del anfitrión: adivina siempre a la primera, así que juega mejor que una persona
  const people = (st) => g.npcs.filter((n) => n.mod.temple?.st === st).sort((a, b) => a.mod.temple.t - b.mod.temple.t);
  const guest = people('wait').find((n) => !taken(n) && !noRoom(g, n, n.mod.temple.want)), served = people('there');
  const table = st('table'), hungry = served.some((n) => n.hungry) || (table.mod.dishes?.length ?? 0) < 2 ? table : null;
  // con la fe baja, uno va a rezar y no para hasta subirla
  const low = Math.min(...g.followers.map((f) => f.zeal)), praying = p.goal?.mode === 'pray';
  const altar = st('altar');
  if (g.part === 'dawn' || g.part === 'night') { if (!p.ready) inp.a = 'start'; return inp; }
  let o = null, mode = 'use';
  const go = (x, m) => { if (!o && x && (m === 'use' || x === altar || !taken(x))) { o = x; mode = m; } };
  if (g.part === 'ritual') {
    const m = g.mod.ritual;
    if (m) { if (!m.show && !m.by[p.id] && m.who.includes(p.id)) inp.a = `ritual:${ROUNDS[m.n] === 'do' ? m.ask : ROUNDS[m.n] === 'same' ? 'hen' : Object.keys(GESTURES).find((k) => k !== m.ask)}`; return inp; }
    go(altar, 'near');
  }
  else switch (p.held) {
    case 'can': go(st('garden', (q) => isDry(q) && !taken(q)), 'work'); if (!o) { p.goal = null; inp.a = 'use'; return inp; } break;
    case 'meal': go(hungry, 'use'); go(st('counter', (q) => !q.item), 'use'); break;
    case 'turnip': go(st('board', (q) => !q.item), 'use'); go(st('counter', (q) => !q.item), 'use'); break;
    case 'chopped': case 'egg': go(st('pot', (q) => !q.item), 'use'); break;
    case 'wax': go(st('factory', (q) => !q.item), 'use'); go(st('trash'), 'use'); break;
    case 'candle': go(served.find((n) => n.mod.temple.order === 'candle'), 'work'); if (altar.n < BAL.candlesMax) go(altar, 'use'); go(st('trash'), 'use'); break;
    case 'burnt': go(st('trash'), 'use'); break;
    default:
      go(g.stations.filter((q) => isBroken(q) && !taken(q)).sort((a, b) => d(a, p) - d(b, p))[0], 'work');
      if (g.money >= DOORS.workshop.price) go(GATES.find((q) => isShut(q.id, g) && !taken(q)), 'work');
      // al final de la jornada, alguna vela para el ritual aunque haya más cosas que hacer
      if (g.part === 'work' && g.time < 90 && altar.n < 2) {
        go(st('factory', (q) => q.item === 'candle'), 'use'); go(st('factory', (q) => q.item === 'wax'), 'work');
        if (!others.some((q) => ['wax', 'candle'].includes(q.held))) go(st('wax'), 'use');
      }
      if (low < (praying ? 90 : 45) && !others.some((q) => q.goal?.mode === 'pray')) go(altar, 'pray');
      go(st('pot', (q) => q.item === 'burnt'), 'use');
      if (hungry) go(st('pot', (q) => q.item === 'meal'), 'use');
      if (st('garden', isDry) && !others.some((q) => q.held === 'can')) go(WELL, 'work');
      go(served.find((n) => ['garden', 'school'].includes(n.mod.temple.want) && !taken(n)), 'work');
      go(guest, 'host');
      go(st('board', (q) => q.item === 'turnip'), 'work'); go(st('factory', (q) => q.item === 'wax'), 'work');
      if (st('pot', (q) => !q.item)) go(st('board', (q) => q.item === 'chopped'), 'use');
      go(st('factory', (q) => q.item === 'candle'), 'use');
      // con comida hecha para rato, mejor velas
      if (st('pot', (q) => !q.item) && !st('pot', (q) => q.item === 'meal') && !st('board', (q) => q.item) && !others.some((q) => ['turnip', 'chopped'].includes(q.held))) go(st('garden', (q) => q.grow <= 0), 'work');
      if ((altar.n < BAL.candlesMax || served.some((n) => n.mod.temple.order === 'candle')) && !st('factory', (q) => q.item) && !others.some((q) => q.held === 'wax')) go(st('wax'), 'use');
  }
  p.goal = o && { o, mode };
  if (!o) return inp;
  if (mode === 'host' && d(o, p) < 1.5) { inp.a = `temple:${o.id}-${o.mod.temple.want}`; return inp; }
  if (mode === 'near' && roomOf(p) === roomOf(o) && edgeDist(o, p) < 1) return inp;
  const t = mode === 'use' ? useTarget(p, g) : workTarget(p, g);
  if (mode === 'pray' ? t?.o.feature === 'pray' : t && (t.o === o || (t.o.feature === 'temple' && t.o.id === o.id) || (t.o.feature === 'repair' && g.stations[t.o.id] === o) || (t.o.feature === 'zones' && t.o.id === o.id) || (t.o.feature === 'garden' && (o === WELL ? t.o.id === 'well' : g.stations[t.o.id] === o)))) { if (mode !== 'use') inp.w = true; else inp.a = 'use'; return inp; }
  // el camino se vuelve a pensar dos veces por segundo
  const { door } = way(p, o), here = roomOf(p);
  if (p.plan?.o !== o || p.plan.room !== here || (p.plan.t -= 1) <= 0) {
    const to = door ? { x: here.x + door.x - door.dx * 0.45, z: door.z - door.dz * 0.45 } : beside(g, o, p);
    p.plan = { o, room: here, t: 15, path: route(g, p, to) };
  }
  const { path } = p.plan;
  while (path.length > 1 && Math.hypot(path[0].x - p.x, path[0].z - p.z) < 0.3) path.shift();
  let { x: tx, z: tz } = path[0];
  // ya ante la puerta, o junto al mueble: empujar
  const lx = p.x - here.x - (door?.x ?? 0), lz = p.z - (door?.z ?? 0);
  if (door && Math.abs(door.dx ? lx : lz) < 0.7 && Math.abs(door.dx ? lz : lx) < 0.9) { tx = p.x + door.dx; tz = p.z + door.dz; }
  else if (!door && path.length === 1 && Math.hypot(tx - p.x, tz - p.z) < 0.35) { tx = o.x; tz = o.z; }
  const l = Math.hypot(tx - p.x, tz - p.z) || 1;
  inp.x = (tx - p.x) / l; inp.z = (tz - p.z) / l; inp.r = path.length > 1 || l > 2;
  return inp;
}
export function playCampaign(Game, n, rng) {
  const g = new Game(rng);
  for (let i = 0; i < n; i++) g.join('bot' + i);
  g.start();
  for (let i = 0; i < 30 * 450 * BAL.dayGoals.length && g.live; i++) {
    for (const p of g.players) g.input(p, bot(p, g, g.players.filter((q) => q !== p)));
    g.tick();
  }
  return g;
}
