import test from 'node:test';
import assert from 'node:assert/strict';
import { WebSocket } from 'ws';
import { Game } from './ready.js';
import { createServer, parseInput } from '../server/index.js';
import { BAL, LAW, PARTS } from '../shared/config.js';

const seeded = (s = 1) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const setup = (n = 1) => { const g = new Game(seeded(7)); const ps = Array.from({ length: n }, (_, i) => g.join('p' + i)); g.start(); g.goPart('work'); g.chickens = []; return [g, ...ps]; };
const st = (g, type) => g.stations.find((s) => s.type === type);
const at = (p, o, dz = 1.2) => { p.x = o.x; p.z = o.z + dz; p.vx = p.vz = 0; p.a = dz > 0 ? Math.PI : 0; };
const send = (g, p, o = {}) => { g.input(p, { s: 1, x: 0, z: 0, r: false, w: false, a: null, ...o }); };
const act = (g, p, a) => { send(g, p, { a }); g.tick(); };
const work = (g, ps, sec) => { for (let i = 0; i < sec * 30; i++) { ps.forEach((p) => send(g, p, { w: true })); g.tick(); } };
const run = (g, sec) => { for (let i = 0; i < sec * 30; i++) g.tick(); };

test('cadena de comida completa: huerto, tabla, olla, hambriento, moneda', () => {
  const [g, p] = setup();
  at(p, st(g, 'garden'), 1.4); work(g, [p], 1.1); assert.equal(p.held, 'turnip');
  at(p, st(g, 'board')); act(g, p, 'use'); assert.equal(p.held, null);
  work(g, [p], 1.6); act(g, p, 'use'); assert.equal(p.held, 'chopped');
  at(p, st(g, 'pot')); act(g, p, 'use'); run(g, BAL.cookTime + 0.2); act(g, p, 'use'); assert.equal(p.held, 'meal');
  const f = g.addNpc({ x: 3, z: 1 }); f.hungry = true; at(p, f, -1.4); const before = g.faith;
  act(g, p, 'use'); assert.equal(p.held, null); assert.equal(f.hungry, false); assert.ok(g.faith > before + 2);
  run(g, 0.1); assert.equal(g.money, BAL.coinValue);
});
test('la olla olvidada se quema', () => { const [g] = setup(); const o = st(g, 'pot'); o.item = 'chopped'; run(g, BAL.cookTime + BAL.burnTime + 0.3); assert.equal(o.item, 'burnt'); });
test('velas y ritual: hacen falta todos los jugadores activos', () => {
  const [g, a, b] = setup(2), altar = st(g, 'altar'), fac = st(g, 'factory'); g.mod.zones.open.candles = true;
  for (let i = 0; i < 3; i++) {
    at(a, st(g, 'wax')); act(g, a, 'use'); assert.equal(a.held, 'wax');
    at(a, fac); act(g, a, 'use'); work(g, [a], 2.2); act(g, a, 'use'); assert.equal(a.held, 'candle');
    at(a, altar, 1.6); act(g, a, 'use');
  }
  assert.equal(altar.n, 3); g.goPart('ritual'); a.idle = b.idle = 0; at(a, altar, 1.6); b.x = -6; b.z = 5; run(g, 1); assert.ok(!g.mod.ritual);
  at(b, altar, -1.6); const before = g.faith; run(g, 0.1); assert.ok(g.mod.ritual);
  for (const p of [a, b]) g.act(p, `ritual:${g.mod.ritual.ask}`);
  run(g, 25); assert.equal(g.stats.rituals, 1); assert.equal(altar.n, 0); assert.ok(g.faith > before); assert.equal(g.part, 'night'); assert.ok(g.mod.score[a.id].day > 0);
});
test('dos jugadores no pueden coger el mismo objeto', () => {
  const [g, a, b] = setup(2); g.spawn('egg', 0, 2); Object.assign(a, { x: -0.7, z: 2, a: 1.57 }); Object.assign(b, { x: 0.7, z: 2, a: -1.57 });
  send(g, a, { a: 'use' }); send(g, b, { a: 'use' }); g.tick();
  assert.deepEqual([a.held, b.held].filter(Boolean), ['egg']); assert.equal(g.items.length, 0);
});
test('un compañero atrapa lo lanzado', () => { const [g, a, b] = setup(2); Object.assign(a, { x: -2, z: 1.5, a: Math.PI / 2, held: 'meal' }); Object.assign(b, { x: 2, z: 1.5 }); act(g, a, 'throw'); run(g, 1); assert.equal(b.held, 'meal'); });
test('votación: gana la mayoría y la ley se aplica', () => {
  const [g, a, b, c] = setup(3); g.goPart('night'); assert.ok(g.vote); const want = g.vote.opts[1];
  send(g, a, { a: 'v1' }); send(g, b, { a: 'v1' }); send(g, c, { a: 'v0' }); g.tick(); assert.deepEqual(g.laws, [want]); assert.equal(g.vote, null);
});
test('leyes: correr, suelo, dinero, pollos', () => {
  const [g, p] = setup(); g.laws = ['norun', 'floor', 'impure', 'chickens']; p.x = -6; p.z = 2;
  for (let i = 0; i < 30; i++) { send(g, p, { x: 1, r: true }); g.tick(); } assert.ok(p.vx <= BAL.walk + 0.01);
  p.held = 'wax'; act(g, p, 'use'); assert.equal(g.items.length, 0);
  g.spawn('coin', p.x, p.z); g.tick(); assert.equal(g.money, BAL.coinValue * LAW.impureMult); assert.ok(p.slow > 0);
  g.addChicken(3, 3); run(g, 25); assert.ok(g.chickens.length > 2); assert.ok(g.items.some((i) => i.k === 'egg'));
});
test('desconexión: el objeto cae y la partida sigue', () => { const [g, a, b] = setup(2); a.held = 'candle'; g.leave(a.id); assert.equal(g.items[0].k, 'candle'); assert.equal(g.players.length, 1); g.tick(); assert.equal(g.join('x').slot, 0); assert.ok(b); });
test('ciclo: cada día pasa por sus partes y conserva fieles, dinero, fe y leyes', () => {
  const g = new Game(seeded(7)), p = g.join('a'); g.start(); assert.deepEqual([g.day, g.part], [1, 'dawn']);
  act(g, p, 'start'); assert.equal(g.part, 'work');
  act(g, p, 'start'); assert.equal(g.part, 'work', 'la jornada no se salta');
  g.money = 9; g.faith = 50; g.time = 0.01; g.tick(); assert.equal(g.part, 'ritual');
  assert.equal(st(g, 'altar').n, 1, 'siempre hay una vela'); st(g, 'altar').n = 0; g.tick(); assert.equal(g.part, 'night');
  const fed = g.followers.map((f) => f.zeal); run(g, 5); assert.deepEqual(g.followers.map((f) => f.zeal), fed);
  act(g, p, 'start'); assert.equal(g.part, 'night', 'primero hay que votar');
  act(g, p, 'v0'); g.tick(); assert.deepEqual([g.day, g.part, g.money, g.laws.length, g.followers.length], [2, 'dawn', 9, 1, 3]); assert.ok(g.faith >= 50);
  run(g, PARTS.dawn.time + 0.1); assert.equal(g.part, 'work', 'el amanecer termina solo');
});
test('fuera de la jornada no se cocina ni se cogen cosas de las estaciones', () => {
  const [g, p] = setup(); st(g, 'pot').item = 'chopped'; g.goPart('night'); run(g, 10); assert.equal(st(g, 'pot').item, 'chopped');
  at(p, st(g, 'wax')); act(g, p, 'use'); assert.equal(p.held, null);
});
test('victoria, derrotas y reinicio', () => {
  const [g, p] = setup(), last = () => { g.day = BAL.dayGoals.length; g.goPart('ritual'); st(g, 'altar').n = 0; g.tick(); };
  g.faith = BAL.dayGoals.at(-1); last(); assert.equal(g.phase, 'win');
  act(g, p, 'start'); assert.deepEqual([g.phase, g.day, g.faith], ['play', 1, 0]);
  last(); assert.equal(g.phase, 'lose'); act(g, p, 'start'); g.goPart('work');
  g.followers.forEach((f) => { f.zeal = 0.001; }); g.tick(); assert.deepEqual([g.phase, g.followers.length], ['play', 0], 'quedarse sin fieles no acaba la partida');
});
test('entradas maliciosas se sanean', () => assert.deepEqual(parseInput({ s: 'x', x: 1e9, z: NaN, a: 'hack' }), { s: 0, x: 1, z: 0, r: false, w: false, a: null }));

test('servidor real: dos clientes, el quinto rechazado, sin acceso a archivos ajenos', async () => {
  const srv = createServer(), port = await srv.listen(0), socks = [];
  const wait = async (f) => { for (let i = 0; i < 150; i++) { if (f()) return; await new Promise((r) => setTimeout(r, 20)); } assert.fail('tiempo agotado: ' + f); };
  const client = () => { const ws = new WebSocket(`ws://127.0.0.1:${port}`), c = { ws }; ws.on('open', () => ws.send('{"t":"join","name":"<b>x"}')); ws.on('message', (m) => { m = JSON.parse(m); c[m.t] = m; }); socks.push(ws); return c; };
  try {
    const a = client(), b = client(); await wait(() => a.s?.players.length === 2 && b.s && a.hi);
    a.ws.send('basura'); a.ws.send('null');
    const x0 = b.s.players.find((p) => p.id === a.hi.id).x;
    for (let i = 1; i <= 20; i++) { a.ws.send(JSON.stringify({ t: 'i', s: i, x: 1, z: 0 })); await new Promise((r) => setTimeout(r, 33)); }
    await wait(() => b.s.players.find((p) => p.id === a.hi.id).x > x0 + 1);
    client(); client(); await wait(() => b.s.players.length === 4); const e = client(); await wait(() => e.full);
    a.ws.close(); await wait(() => b.s.players.length === 3);
    for (const [u, code] of [['/', 200], ['/shared/config.js', 200], ['/vendor/build/three.module.min.js', 200], ['/shared/..%2fserver/index.js', 404], ['/..%2fpackage.json', 404]]) assert.equal((await fetch(`http://127.0.0.1:${port}${u}`)).status, code, u);
  } finally { srv.close(); }
});
