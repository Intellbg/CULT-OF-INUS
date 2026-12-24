// B6, B7 y C8: gente que reza, pueblo y almacén. Pruebas añadidas por A al integrar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../server/game.js';
import { BAL, ITEMS, STATIONS, SOLIDS, edgeDist, stepPlayer, workTarget } from '../shared/config.js';
import { near as talkTo } from '../shared/features/talk.js';
import { PRAY } from '../shared/features/temple.js';
import { STALLS, TOWN } from '../shared/features/town.js';
import { GOODS } from '../shared/features/seeds.js';
import { STORES } from '../shared/features/storage.js';

const setup = (rng = () => 0.5) => { const g = new Game(rng), p = g.join('a'); g.start(); g.goPart('work'); g.chickens = []; return [g, p]; };
const seeded = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const inp = (o) => ({ s: 1, x: 0, z: 0, r: false, w: false, a: null, ...o });
const run = (g, sec, each = () => {}) => { for (let i = 0; i < Math.round(sec * 30); i++) { g.followers.forEach((f) => { f.zeal = 100; }); g.stainT = 1e9; g.visitorT = 1e9; each(); g.tick(); } };
const hold = (g, p, sec) => run(g, sec, () => g.input(p, inp({ w: true })));
const near = (p, o) => Object.assign(p, { x: o.x, z: o.z + 1.2, vx: 0, vz: 0, a: Math.PI });
/** Alguien rezando y el jugador a su lado */
const prayer = (rng) => { const [g, p] = setup(rng); let n = null; run(g, 20, () => { n ??= g.npcs.find((q) => q.mod.temple?.st === 'pray') ?? null; }); assert.ok(n, 'nadie reza'); near(p, n); n.hungry = true; assert.equal(talkTo(p, g), null); n.hungry = false; assert.equal(talkTo(p, g), n); return [g, p, n]; };

test('a quien ya ha comido se le convence con la frase de su carácter', () => {
  const tell = (good, laws = []) => { const [g, p, n] = prayer(), t = n.mod.talk, was = g.followers.length; g.laws = laws; g.faith = 20; g.rng = () => 0.1; g.act(p, `talk:${n.id}-${t.lines.findIndex((l) => (l.kind === t.kind) === good)}`); return [g.followers.length - was, g.faith]; };
  const yes = tell(true), no = tell(false); assert.equal(yes[0], 1); assert.ok(yes[1] > 20); assert.equal(no[0], 0); assert.ok(no[1] < 20);
  assert.deepEqual(tell(true, ['trial']), [0, 20], 'La Gran Prueba: puede no bastar, pero sin castigo');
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
test('caja: se guarda de uno en uno, con tope, se saca con el menú y se conserva de un día a otro', () => {
  const [g, p] = setup(), chest = () => g.mod.storage.chest; near(p, STORES.chest); run(g, 0.1, () => g.input(p, inp())); p.held = 'turnip'; run(g, 0.1, () => g.input(p, inp()));
  hold(g, p, 1); assert.equal(p.held, null); assert.deepEqual(chest(), ['turnip']); g.startDay(2); assert.equal(chest().length, 1);
  g.goPart('work'); near(p, STORES.chest); g.act(p, 'storage:turnip'); assert.equal(p.held, 'turnip'); assert.equal(chest().length, 0);
  chest().push(...Array(STORES.chest.max).fill('turnip')); assert.equal(workTarget(p, g), null);
});
