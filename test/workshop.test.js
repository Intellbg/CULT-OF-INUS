// A7: el taller.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from './ready.js';
import { SOLIDS, ITEMS, workTarget } from '../shared/config.js';
import { BENCHES } from '../shared/features/workshop.js';

const setup = (n) => { const g = new Game(() => 0.5), ps = Array.from({ length: n }, (_, i) => g.join('p' + i)); g.start(); g.goPart('work'); g.mod.upgrades.has.push(...Object.keys(BENCHES)); return [g, ...ps]; };
const at = (p, id, dx = 0) => Object.assign(p, { x: BENCHES[id].x + dx, z: BENCHES[id].z + 1.2, vx: 0, vz: 0, a: Math.PI });
const hold = (g, ps, sec) => { for (let i = 0; i < Math.round(sec * 30); i++) { ps.forEach((p) => g.input(p, { s: 1, x: 0, z: 0, r: false, w: true, a: null })); g.tick(); } };

test('cada banco gasta una cosecha y da lo suyo; con las manos vacías no se fabrica: así no hay dinero infinito', () => {
  for (const id of Object.keys(BENCHES)) {
    const [g, p] = setup(1); at(p, id); assert.equal(workTarget(p, g), null); p.held = 'chili'; assert.equal(workTarget(p, g).o.id, id);
    hold(g, [p], BENCHES[id].time - 0.3); assert.equal(p.held, 'chili'); hold(g, [p], 0.4); assert.equal(p.held, id); assert.ok(ITEMS[id].price > 0);
    assert.equal(workTarget(p, g), null); hold(g, [p], 1); assert.equal(g.mod.workshop.prog[id], 0);
  }
});
test('entre dos se tarda la mitad y sale una sola túnica', () => {
  const [g, a, b] = setup(2); at(a, 'robe', -0.6); at(b, 'robe', 0.6); a.held = b.held = 'chili'; hold(g, [a, b], BENCHES.robe.time / 2 + 0.05);
  assert.equal([a, b].filter((p) => p.held === 'robe').length, 1);
});
test('lo empezado se conserva; en una partida nueva, no; de noche no se trabaja', () => {
  const [g, p] = setup(1); at(p, 'robe'); p.held = 'chili'; hold(g, [p], 3); g.startDay(2); assert.ok(g.mod.workshop.prog.robe > 0.45);
  at(p, 'robe'); p.held = 'chili'; assert.equal(workTarget(p, g), null); g.finish('lose', ''); g.start(); assert.equal(g.mod.workshop.prog.robe, 0);
});
test('sin comprarlos no se puede fabricar', () => {
  for (const id of Object.keys(BENCHES)) { const [g, p] = setup(1); g.mod.upgrades.has = []; at(p, id); p.held = 'chili'; assert.equal(workTarget(p, g), null); }
});
test('los bancos cortan el paso donde se ven', () => {
  for (const b of Object.values(BENCHES)) assert.ok(SOLIDS.some((s) => s.x === b.x && s.z === b.z && s.w === b.w && s.d === b.d));
});
