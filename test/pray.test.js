// Fe de los fieles, rezar y dar de comer a la gente
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../server/game.js';
import { BAL, STATIONS } from '../shared/config.js';
import { PRAYER } from '../shared/features/pray.js';

const altar = STATIONS.find((s) => s.type === 'altar');
const setup = () => {
  const g = new Game(() => 0.5), p = g.join('Ana'); g.start(); g.goPart('work'); g.visitorT = 1e9;
  Object.assign(p, { x: altar.x, z: altar.z + altar.d / 2 + 0.5, a: Math.PI });
  return [g, p];
};
const hold = (g, p, sec, w = true) => { for (let i = 0; i < sec * 30; i++) { g.input(p, { s: i, x: 0, z: 0, r: false, w, a: null }); g.tick(); } };

test('la fe de los fieles baja sola y rezar junto a la estatua la sube a todos', () => {
  const [g, p] = setup(); g.followers.forEach((f) => { f.zeal = 50; });
  hold(g, p, 1, false); assert.ok(g.followers.every((f) => f.zeal < 50));
  g.followers.forEach((f) => { f.zeal = 50; }); hold(g, p, 2);
  assert.ok(p.busy); assert.ok(g.followers.every((f) => f.zeal > 50 && f.zeal < 50 + PRAYER.up * 2 + 0.01));
});
test('rezando no se pasa de 100 y con todos contentos no hace falta', () => {
  const [g, p] = setup(); g.followers.forEach((f) => { f.zeal = 98; });
  hold(g, p, 3); assert.ok(g.followers.every((f) => f.zeal <= 100));
  g.followers.forEach((f) => { f.zeal = 100; }); hold(g, p, 0.1); assert.equal(p.busy, false);
});
test('solo come quien tiene hambre, y da fe y una moneda', () => {
  const [g, p] = setup(), n = g.addNpc({ x: 3, z: 1.5 }); Object.assign(p, { x: 3, z: 0.5, a: 0, held: 'meal' });
  g.act(p, 'use'); assert.notEqual(g.stats.meals, 1);
  n.hungry = true; p.held = 'meal'; const before = g.faith; g.act(p, 'use');
  assert.equal(n.hungry, false); assert.equal(p.held, null); assert.equal(g.faith, before + BAL.mealFaith);
  assert.ok(g.items.some((i) => i.k === 'coin'));
});
