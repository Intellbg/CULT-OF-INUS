// B6, B7 y C8: gente que reza, pueblo y almacén. Pruebas añadidas por A al integrar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../server/game.js';
import { BAL, ITEMS, SOLIDS, edgeDist, workTarget } from '../shared/config.js';
import { DESTINY, HOST } from '../shared/features/temple.js';
import { STALLS, TOWN } from '../shared/features/town.js';
import { GOODS } from '../shared/features/seeds.js';
import { STORES } from '../shared/features/storage.js';

const setup = (rng = () => 0.5) => { const g = new Game(rng), p = g.join('a'); g.start(); g.goPart('work'); g.chickens = []; return [g, p]; };
const seeded = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const inp = (o) => ({ s: 1, x: 0, z: 0, r: false, w: false, a: null, ...o });
const run = (g, sec, each = () => {}) => { for (let i = 0; i < Math.round(sec * 30); i++) { g.followers.forEach((f) => { f.zeal = 100; }); g.stainT = 1e9; g.visitorT = 1e9; each(); g.tick(); } };
const hold = (g, p, sec) => run(g, sec, () => g.input(p, inp({ w: true })));
const near = (p, o) => Object.assign(p, { x: o.x, z: o.z + 1.2, vx: 0, vz: 0, a: Math.PI });
const seen = (g, id) => g.npcs.find((n) => n.id === id);
/** Alguien esperando en la entrada que quiere ir a `want`, con el jugador al lado */
const guest = (want) => { const [g, p] = setup(seeded(3)); let n = null; run(g, 20, () => { n ??= g.npcs.find((q) => q.mod.temple?.st === 'wait') ?? null; g.mod.temple.next = n ? 1e9 : 0; }); assert.ok(n, 'no llega nadie'); n.mod.temple.want = want; near(p, n); return [g, p, n]; };
const until = (g, f, sec = 40) => { for (let i = 0; i < sec * 30 && !f(); i++) run(g, 0.03); assert.ok(f(), 'no ha pasado a tiempo'); };

test('el anfitrión manda a cada uno a su zona, allí se le atiende y se une', () => {
  for (const want of DESTINY.filter((id) => id !== 'town')) {
    const [g, p, n] = guest(want), was = g.followers.length; g.mod.temple.shop = true; g.act(p, `temple:${n.id}-${want}`); until(g, () => n.mod.temple.st === 'there');
    if (want === 'kitchen') g.put(g.stations.find((s) => s.type === 'table'), 'meal', p);
    else { near(p, n); hold(g, p, 4); }
    until(g, () => p.mod.promises.length, 2); const q = p.mod.promises[0]; assert.equal(q?.who, n.id, 'al atenderle se le promete algo'); g.act(p, `promises:say-${q.opts[0]}`);
    until(g, () => g.followers.length === was + 1); assert.equal(seen(g, n.id), undefined); assert.equal(g.followers.at(-1).mod.promises.id, q.opts[0]);
  }
});
test('si se le manda mal, protesta y vuelve a la entrada; si nadie le hace caso, se va sin castigo', () => {
  const [g, p, n] = guest('town'), faith = g.faith; g.act(p, `temple:${n.id}-garden`); until(g, () => n.mod.temple.st === 'oops'); until(g, () => n.mod.temple.st === 'wait');
  near(p, n); g.act(p, `temple:${n.id}-garden`); assert.equal(n.mod.temple.st, 'wait', 'ya ha estado allí');
  until(g, () => !seen(g, n.id), HOST.wait * 3); assert.ok(g.faith >= faith); assert.equal(g.stats.lost, 0);
});
test('a la plaza va quien no es cliente: se marcha sin unirse', () => {
  const [g, p, n] = guest('town'), was = g.followers.length; g.act(p, `temple:${n.id}-town`); until(g, () => !seen(g, n.id)); assert.equal(g.followers.length, was);
});
test('la gente del taller empieza a venir al comprar algo o al juntar monedas; los fieles sueltan alguna', () => {
  const [g, p, n] = guest('garden'); g.act(p, `temple:${n.id}-workshop`); assert.equal(n.mod.temple.st, 'wait', 'cerrado');
  assert.equal(g.mod.temple.shop, false); g.money = HOST.rich; run(g, 0.1); g.money = 0; assert.ok(g.mod.temple.shop); g.startDay(2); assert.ok(g.mod.temple.shop);
  const [h] = setup(seeded(4)); h.players[0].x = 5; h.players[0].z = 6; run(h, 40); assert.ok(h.items.some((i) => i.k === 'coin'));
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
