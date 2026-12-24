// B6, B7 y C8: gente que reza, pueblo y almacén. Pruebas añadidas por A al integrar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../server/game.js';
import { BAL, ITEMS, STATIONS, SOLIDS, edgeDist, stepPlayer, workTarget } from '../shared/config.js';
import { PRAY, askable } from '../shared/features/temple.js';
import { STALLS, TOWN } from '../shared/features/town.js';
import { GOODS } from '../shared/features/seeds.js';
import { STORE } from '../shared/features/garden.js';

const setup = (rng = () => 0.5) => { const g = new Game(rng), p = g.join('a'); g.start(); g.goPart('work'); g.chickens = []; return [g, p]; };
const seeded = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const inp = (o) => ({ s: 1, x: 0, z: 0, r: false, w: false, a: null, ...o });
const run = (g, sec, each = () => {}) => { for (let i = 0; i < Math.round(sec * 30); i++) { g.followers.forEach((f) => { f.zeal = 100; }); g.stainT = 1e9; g.visitorT = 1e9; each(); g.tick(); } };
const hold = (g, p, sec) => run(g, sec, () => g.input(p, inp({ w: true })));
const near = (p, o) => Object.assign(p, { x: o.x, z: o.z + 1.2, vx: 0, vz: 0, a: Math.PI });
/** Alguien rezando y el jugador a su lado */
const prayer = (rng) => { const [g, p] = setup(rng); let n = null; run(g, 20, () => { n ??= g.npcs.find((q) => q.mod.temple?.st === 'pray') ?? null; }); assert.ok(n, 'nadie reza'); near(p, n); assert.equal(askable(p, g), n); return [g, p, n]; };

test('a quien reza se le pide una sola cosa', () => {
  { const [g, p, n] = prayer(); g.rng = () => 0.4; g.act(p, 'v0'); assert.ok(g.money >= PRAY.money[0] && g.money <= PRAY.money[1]); const m = g.money; g.act(p, 'v0'); assert.equal(g.money, m); assert.notEqual(askable(p, g), n); }
  { const [g, p] = prayer(); g.rng = () => 0.4; g.act(p, 'v2'); assert.ok(['turnip', 'egg'].includes(p.held)); }
  { const [g, p, n] = prayer(), was = g.followers.length; g.rng = () => 0; g.act(p, 'v1'); assert.equal(g.followers.length, was + 1); assert.ok(!g.npcs.includes(n)); }
  { const [g, p] = prayer(), was = g.followers.length; g.faith = 20; g.rng = () => 0.99; g.act(p, 'v1'); assert.equal(g.followers.length, was); assert.ok(g.faith < 20); }
  { const [g, p, n] = prayer(); g.faith = 20; g.rng = () => 0; g.act(p, 'v0'); assert.equal(g.money, 0); assert.ok(g.faith < 20); assert.notEqual(askable(p, g), n); }
  { const [g, p] = prayer(), was = g.followers.length; g.laws = ['trial']; g.rng = () => 0.4; g.act(p, 'v1'); assert.equal(g.followers.length, was, 'con La Gran Prueba cuesta más'); }
});
test('rezan, se van solos, no se amontonan y nadie atraviesa la estatua', () => {
  const [g] = setup(seeded(5)), altar = STATIONS.find((s) => s.type === 'altar'), ids = new Set();
  run(g, 120, () => { const q = g.npcs.filter((n) => n.mod.temple); assert.ok(q.length <= PRAY.max); q.forEach((n) => { ids.add(n.id); assert.ok(edgeDist(altar, n) > 0.1); }); });
  assert.ok(ids.size > PRAY.max); g.goPart('night'); assert.equal(g.npcs.filter((n) => n.mod.temple).length, 0);
});
test('en el pueblo se vende lo que tiene precio y se compran nabos', () => {
  const [g, p] = setup(); near(p, STALLS.sell);
  for (const k of ['candle', 'amulet', 'robe']) { const m = g.money; p.held = k; hold(g, p, TOWN.time + 0.1); assert.equal(p.held, null); assert.equal(g.money, m + ITEMS[k].price); }
  p.held = 'turnip'; hold(g, p, 1); assert.equal(p.held, 'turnip'); p.held = null;
  const { price } = GOODS.turnip; near(p, STALLS.buy); g.money = price - 1; g.act(p, 'seeds:turnip'); assert.equal(p.held, null); g.money = price; g.act(p, 'seeds:turnip'); assert.equal(p.held, 'seed_turnip'); assert.equal(g.money, 0);
  assert.ok(ITEMS.candle.price < BAL.candlePrice, 'comprar velas para revenderlas daría dinero gratis');
});
test('los vecinos pasean sin meterse en las casas y no se multiplican con los días', () => {
  const [g] = setup(seeded(9)), town = () => g.npcs.filter((n) => n.mod.town), at = [];
  run(g, 1); const from = town().map((n) => n.x);
  run(g, 60, () => town().forEach((n) => { if (SOLIDS.some((b) => edgeDist(b, n) < 0.2)) at.push(n.id); }));
  assert.equal(at.length, 0); assert.ok(town().some((n, i) => Math.abs(n.x - from[i]) > 1)); g.startDay(2); g.goPart('work'); run(g, 1); assert.equal(town().length, TOWN.neighbours);
});
test('almacén: un nabo por pulsación, con tope, y se conserva de un día a otro', () => {
  const [g, p] = setup(); near(p, STORE); p.held = 'turnip';
  hold(g, p, 3); assert.equal(p.held, null); assert.equal(g.mod.garden.stock, 1); run(g, 0.2, () => g.input(p, inp())); g.startDay(2); assert.equal(g.mod.garden.stock, 1);
  g.goPart('work'); near(p, STORE); hold(g, p, 3); assert.equal(p.held, 'turnip'); assert.equal(g.mod.garden.stock, 0);
  g.mod.garden.stock = STORE.max; assert.equal(workTarget(p, g), null);
});
