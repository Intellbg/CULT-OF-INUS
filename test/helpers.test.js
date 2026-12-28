// Pruebas de B3: fieles que ayudan.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BAL } from '../shared/balance.js';
import { Game } from './ready.js';
import { HELPERS, isHelper, route } from '../shared/features/helpers.js';
import view from '../public/features/helpers.js';
import { STAIN, edgeDist, isLocked, stepPlayer } from '../shared/config.js';

const seeded = (s = 1) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const setup = (n = 1, seed = 7) => { const g = new Game(seeded(seed)), ps = Array.from({ length: n }, (_, i) => g.join('p' + i)); g.start(); g.faith = 999; g.goPart('night'); g.vote = null; return [g, ...ps]; }; // con fe de sobra: la duda no acaba la partida
const input = (w, x = 0) => ({ s: 1, x, z: 0, r: true, w, a: null });
const hold = (g, p, sec, w = true) => { for (let i = 0; i < Math.round(sec * 30); i++) { g.input(p, input(w)); g.tick(); } };
const order = (g, p) => { hold(g, p, HELPERS.hold + 0.1); hold(g, p, 0.1, false); };
const run = (g, sec, each = () => {}) => { for (let i = 0; i < sec * 30; i++) { g.followers.forEach((f) => { f.zeal = 100; }); g.visitorT = 1e9; each(); g.tick(); } };
/** Partida con un ayudante trabajando y el azar que se diga: 1 = nunca falla */
const working = (roll, stain = true) => {
  const [g, p] = setup(); g.money = 50; order(g, p); g.startDay(2); g.goPart('work'); g.stainT = 1e9;
  g.chickens.forEach((c) => Object.assign(c, { t: 1e9, dx: 0, dz: 0 })); // quietos: así no gastan azar
  g.tick(); g.mod.temple.next = 1e9; g.npcs.forEach((n) => { n.mod.town.t = 1e9; }); // la demás gente, quieta por lo mismo
  g.rng = () => (typeof roll === 'function' ? roll() : roll);
  const f = g.followers.find(isHelper), o = stain && g.spawn('stain', 0, 2, { prog: 0 });
  return [g, p, f, o];
};

test('se pide manteniendo Espacio de noche, se cancela igual y se paga al amanecer', () => {
  const [g, p] = setup(); g.money = 25;
  hold(g, p, HELPERS.hold / 2); hold(g, p, 0.1, false); assert.equal(p.mod.helpers.want, false, 'un toque no basta');
  order(g, p); assert.equal(p.mod.helpers.want, true); order(g, p); assert.equal(p.mod.helpers.want, false); order(g, p);
  hold(g, p, 0); assert.equal(g.money, 25); g.startDay(2);
  assert.equal(g.money, 25 - HELPERS.price); assert.equal(g.followers.filter(isHelper).length, 1); assert.equal(p.mod.helpers.want, false);
});
test('no se contrata sin dinero, de día, la última noche ni más del máximo', () => {
  const [g, p] = setup(); g.money = HELPERS.price - 1; order(g, p); assert.equal(p.mod.helpers.want, false);
  g.money = 500; g.goPart('work'); order(g, p); assert.equal(p.mod.helpers.want, false);
  for (let d = 2; d < 6; d++) { g.day = 1; g.goPart('night'); g.vote = null; order(g, p); g.startDay(2); }
  assert.equal(g.followers.filter(isHelper).length, HELPERS.max); assert.equal(g.money, 500 - HELPERS.price * HELPERS.max);
  const [h, q] = setup(); h.money = 500; h.day = BAL.dayGoals.length; order(h, q); assert.equal(q.mod.helpers.want, false);
});
test('entre varios solo se paga uno, y el de la noche 2 llega el día 3', () => {
  const [g, a, b] = setup(2); g.money = 100; order(g, a); order(g, b); g.startDay(2); assert.equal(g.money, 100 - HELPERS.price);
  g.goPart('night'); g.vote = null; order(g, b); g.startDay(3); assert.equal(g.followers.filter(isHelper).length, 2);
});
test('el navegador predice el pedido igual que el servidor', () => {
  const [g, p] = setup(); g.money = 50; const s = JSON.parse(JSON.stringify(g.snapshot())), me = s.players[0];
  for (let i = 0; i < 35; i++) stepPlayer(me, input(true), s); hold(g, p, 35 / 30);
  assert.deepEqual(me.mod.helpers, p.mod.helpers);
});
test('limpia solo, más despacio que un jugador, y vuelve a su sitio', () => {
  const [g, , f, o] = working(0.99); const home = { ...f.mod.helper.home };
  run(g, 2.5); assert.ok(g.items.includes(o)); run(g, 5); assert.ok(!g.items.includes(o)); assert.equal(g.stains().length, 0);
  run(g, 3); assert.ok(Math.hypot(f.x - home.x, f.z - home.z) < 0.01);
});
test('torpeza: se duerme hasta que alguien pasa corriendo', () => {
  const rolls = [0, 0]; const [g, p, f, o] = working(() => rolls.shift() ?? 0.99);
  run(g, 10); assert.equal(f.mod.helper.st, 'sleep'); assert.ok(g.items.includes(o));
  Object.assign(p, { x: f.x - 1, z: f.z + 0.5, vx: 6, vz: 0 }); g.input(p, input(false, 1)); g.tick(); assert.equal(f.mod.helper.st, 'work');
  run(g, 5); assert.ok(!g.items.includes(o));
});
test('torpeza: tropieza y deja otra mancha', () => {
  const rolls = [0, 0.9]; const [g, , , o] = working(() => rolls.shift() ?? 0.6);
  let other = false; run(g, 8, () => { other ||= !g.items.includes(o) && g.stains().length === 1; }); assert.ok(other);
});
test('torpeza: persigue un pollo un rato y vuelve al trabajo', () => {
  const rolls = [0, 0.5]; const [g, , f, o] = working(() => rolls.shift() ?? 0.99); let chased = false;
  run(g, 20, () => { chased ||= f.mod.helper.st === 'chase'; }); assert.ok(chased); assert.ok(!g.items.includes(o));
});
test('rodea los muebles', () => {
  const [g] = setup(), free = (o) => g.stations.every((s) => isLocked(s, g) || edgeDist(s, o) > 0.05);
  for (const [a, b] of [[{ x: 0, z: 5 }, { x: 0, z: -4 }], [{ x: -3, z: -1 }, { x: 3, z: -1 }], [{ x: -40, z: 2.5 }, { x: -40, z: -2 }]]) {
    let at = a; const path = route(g, a, b); assert.deepEqual(path.at(-1), b);
    for (const q of path) { for (let i = 0; i <= 20; i++) assert.ok(free({ x: at.x + (q.x - at.x) * i / 20, z: at.z + (q.z - at.z) * i / 20 })); at = q; }
  }
});
test('con ayudante y sin limpiar tú, la iglesia está más limpia', () => {
  const dirt = (hired) => {
    let sum = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const [g, p] = setup(1, seed * 31); g.money = 50; if (hired) order(g, p); g.startDay(2); g.goPart('work');
      run(g, 200, () => { sum += g.stains().length; });
    }
    return sum / 6 / 6000;
  };
  const without = dirt(false), one = dirt(true); assert.ok(one < without * 0.7, `${one} frente a ${without}`);
});
test('partida nueva: sin ayudantes ni pedidos', () => {
  const [g, p] = working(0.99); g.finish('lose', ''); g.start(); assert.equal(g.followers.filter(isHelper).length, 0); assert.equal(p.mod.helpers.want, false);
});
test('la pantalla explica cada caso', () => {
  const [g, p] = setup(); const text = () => { const s = JSON.parse(JSON.stringify(g.snapshot())); return view.night(s, s.players[0]); };
  assert.match(text(), /Os faltan 20\$/); g.money = 30; assert.match(text(), /Mantén/); order(g, p); assert.match(text(), /empieza mañana/);
  g.day = BAL.dayGoals.length; assert.equal(text(), ''); assert.equal(view.follower({ mod: {} }), ''); assert.match(view.follower({ mod: { helper: { st: 'sleep' } } }), /💤/);
});
