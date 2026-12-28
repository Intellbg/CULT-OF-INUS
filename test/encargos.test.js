// Encargos del día y la cadena huerto -> taller -> plaza. Archivo de A.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from './ready.js';
import { ITEMS } from '../shared/config.js';
import { DAYS, MISSIONS, allMoney, count } from '../shared/features/missions.js';
import { STALLS, priceOf } from '../shared/features/town.js';

const setup = () => { const g = new Game(() => 0.5), p = g.join('Ana'); g.start(); g.goPart('work'); return [g, p]; };

test('cada día hay tres encargos; cumplirlos da fe y, los tres, dinero', () => {
  assert.ok(DAYS.every((d) => d.list.length === 3 && d.list.every(([id]) => MISSIONS[id])));
  const [g] = setup(), { list } = g.mod.missions; g.mod.doubt.now = 40; list.forEach((q) => { q.n = 0; });
  for (const q of list) { const was = g.faith, m = g.money; count(g, q.id, q.need); assert.ok(g.faith > was && q.n === q.need); if (q === list.at(-1)) assert.equal(g.money - m, allMoney(g)); count(g, q.id); assert.equal(q.n, q.need); }
  assert.ok(g.mod.doubt.now < 40);
});
test('la plaza paga cada vez menos por lo mismo y al final no quiere más; al día siguiente, sí', () => {
  const [g, p] = setup(), paid = []; Object.assign(p, { x: STALLS.sell.x, z: STALLS.sell.z + 1.1, a: Math.PI });
  for (let i = 0; i < 6; i++) { const m = g.money; p.held = 'amulet'; for (let j = 0; j < 30; j++) { g.input(p, { s: 1, x: 0, z: 0, r: false, w: true, a: null }); g.tick(); } paid.push(g.money - m); }
  assert.ok(paid[0] === ITEMS.amulet.price && paid[1] < paid[0] && paid[2] < paid[1]); assert.deepEqual(paid.slice(3), [0, 0, 0]);
  g.startDay(2); assert.equal(priceOf('amulet', g), ITEMS.amulet.price);
});
test('lo plantado se queda para siempre, y se puede cambiar por otra cosa', () => {
  const [g, p] = setup(), st = g.stations.find((q) => q.type === 'garden');
  assert.ok(g.put(st, 'seed_chili')); assert.ok(!g.put(st, 'seed_chili')); st.grow = 0; Object.assign(p, { x: st.x, z: st.z + 1.3, a: Math.PI });
  for (let j = 0; j < 40; j++) { g.input(p, { s: 1, x: 0, z: 0, r: false, w: true, a: null }); g.tick(); }
  assert.equal(p.held, 'chili'); assert.equal(st.mod.plant, 'chili'); assert.ok(st.grow > 0); assert.ok(g.put(st, 'seed_pumpkin'));
});
