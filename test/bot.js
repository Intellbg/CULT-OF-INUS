// Bot sencillo que juega con las mismas entradas que un humano. Sirve para medir balance.
import { BAL, ENTRY, isLocked, STATIONS, ROOMS, MAP, roomOf, useTarget, workTarget } from '../shared/config.js';
// distancia andando: el mapa es un anillo de zonas
const steps = (a, b) => { const n = (roomOf(b).i - roomOf(a).i + ROOMS.length) % ROOMS.length; return n > ROOMS.length / 2 ? n - ROOMS.length : n; };
const d = (a, b) => { const n = steps(a, b); return n ? Math.abs(n) * 18 + Math.abs(a.z) + Math.abs(b.z) : Math.hypot(a.x - b.x, a.z - b.z); };
let s = 0;
export function bot(p, g, others = []) {
  const inp = { s: ++s, x: 0, z: 0, r: false, w: false, a: null };
  if (g.vote && g.vote.by[p.id] === undefined) { inp.a = 'v0'; return inp; }
  const st = (type, f = () => true) => g.stations.filter((q) => q.type === type && !isLocked(q, g) && f(q)).sort((a, b) => d(a, p) - d(b, p))[0];
  const taken = (o) => others.some((q) => q.goal?.o === o);
  const hungry = g.followers.filter((f) => f.hunger > BAL.hungry && !taken(f)).sort((a, b) => b.hunger - a.hunger)[0];
  const altar = st('altar');
  if (g.part === 'dawn' || g.part === 'night') { if (!p.ready) inp.a = 'start'; return inp; }
  let o = null, mode = 'use';
  const go = (x, m) => { if (!o && x && (m === 'use' || x === altar || !taken(x))) { o = x; mode = m; } };
  // La Gran Prueba: al candidato que espera un golpe se le lanza cera
  const target = g.visitors.find((v) => v.step !== undefined && !ENTRY.trials[v.step].time && !v.walk);
  if (g.part === 'work' && target && p.held === 'wax') go(target, 'throw');
  if (g.part === 'ritual') go(altar, 'work');
  else switch (p.held) {
    case 'meal': go(hungry, 'use'); go(st('counter', (q) => !q.item), 'use'); break;
    case 'turnip': go(st('board', (q) => !q.item), 'use'); go(st('counter', (q) => !q.item), 'use'); break;
    case 'chopped': case 'egg': go(st('pot', (q) => !q.item), 'use'); break;
    case 'wax': go(st('factory', (q) => !q.item), 'use'); go(st('trash'), 'use'); break;
    case 'candle': if (altar.n < BAL.candlesMax) go(altar, 'use'); break;
    case 'burnt': go(st('trash'), 'use'); break;
    default:
      // al final de la jornada, alguna vela para el ritual aunque haya más cosas que hacer
      if (g.part === 'work' && g.time < 90 && altar.n < 2) {
        go(st('factory', (q) => q.item === 'candle'), 'use'); go(st('factory', (q) => q.item === 'wax'), 'work');
        if (!others.some((q) => ['wax', 'candle'].includes(q.held))) go(st('wax'), 'use');
      }
      go(st('pot', (q) => q.item === 'burnt'), 'use');
      if (hungry) go(st('pot', (q) => q.item === 'meal'), 'use');
      if (target && !others.some((q) => q.held === 'wax')) go(st('wax'), 'use');
      go(g.visitors.filter((v) => v !== target && !v.walk).sort((a, b) => d(a, p) - d(b, p))[0], 'work');
      go(st('board', (q) => q.item === 'turnip'), 'work'); go(st('factory', (q) => q.item === 'wax'), 'work');
      if (st('pot', (q) => !q.item)) go(st('board', (q) => q.item === 'chopped'), 'use');
      go(st('factory', (q) => q.item === 'candle'), 'use');
      // con comida hecha para rato, mejor velas
      if (st('pot', (q) => !q.item) && !st('pot', (q) => q.item === 'meal') && !st('board', (q) => q.item) && !others.some((q) => ['turnip', 'chopped'].includes(q.held))) go(st('garden', (q) => q.grow <= 0), 'work');
      if (altar.n < BAL.candlesMax && !st('factory', (q) => q.item) && !others.some((q) => q.held === 'wax')) go(st('wax'), 'use');
  }
  p.goal = o && { o };
  if (!o) return inp;
  if (mode === 'throw' && d(o, p) < 3) {
    const a = Math.atan2(o.x - p.x, o.z - p.z), off = Math.atan2(Math.sin(a - p.a), Math.cos(a - p.a));
    if (Math.abs(off) < 0.15) { inp.a = 'throw'; return inp; }
  }
  const t = mode === 'use' ? useTarget(p, g) : workTarget(p, g);
  if (t?.o === o) { if (mode === 'work') inp.w = true; else inp.a = 'use'; return inp; }
  // rodea mesas y altar pasando por un pasillo
  let tx = o.x, tz = o.z < -5 ? -4.5 : o.z;
  const n = steps(p, o), here = roomOf(p).x;
  if (n) { // otra zona: a la puerta, por delante de la estatua
    const dir = Math.sign(n), left = dir * (here + dir * MAP.x - p.x);
    tx = here + dir * (MAP.x + 1); tz = left > 6 ? 1.4 : 0;
    if (left > 3 && Math.abs(p.z - tz) > 0.8) tx = p.x + dir * 0.6;
  }
  const wall = STATIONS.find((b) => b !== o && !(b.x === o.x && b.z === o.z) && ['counter', 'altar'].includes(b.type) && Math.abs(p.x - b.x) < b.w / 2 + 0.6 && Math.abs(p.z - b.z) < b.d / 2 + 0.6 && Math.abs(p.z - b.z) >= b.d / 2 && Math.sign(tz - p.z) === Math.sign(b.z - p.z));
  if (wall) { tx = wall.type === 'altar' ? (p.x > wall.x ? 2 : -2) : here + (p.x > here ? 3.6 : -3.7); tz = p.z; }
  const l = Math.hypot(tx - p.x, tz - p.z) || 1;
  inp.x = (tx - p.x) / l; inp.z = (tz - p.z) / l; inp.r = l > 2;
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
