// Pruebas de B1: limpiar la iglesia.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../server/game.js';
import { STAIN, STEP, RECIPES, edgeDist, useTarget } from '../shared/config.js';

const seeded = (s = 1) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const setup = (n = 1, seed = 7) => {
  const g = new Game(seeded(seed)), ps = Array.from({ length: n }, (_, i) => g.join('p' + i));
  g.start(); g.goPart('work'); g.chickens = []; g.visitorT = 1e9;
  return [g, ...ps];
};
const run = (g, sec) => { for (let i = 0; i < sec * 30; i++) { g.followers.forEach((f) => { f.zeal = 100; }); g.tick(); } };
const hold = (g, ps, sec) => { for (let i = 0; i < sec * 30; i++) { ps.forEach((p) => g.input(p, { s: 1, x: 0, z: 0, r: false, w: true, a: null })); g.tick(); } };
const fill = (g, n) => { for (let i = 0; i < n; i++) assert.ok(g.addStain(), 'hay sitio para la mancha'); };
const near = (p, o, dx) => Object.assign(p, { x: o.x + dx, z: o.z, vx: 0, vz: 0, a: dx > 0 ? -Math.PI / 2 : Math.PI / 2 });

test('las manchas salen poco a poco en la jornada y tienen un máximo', () => {
  const [g] = setup();
  run(g, STAIN.every - 1); assert.equal(g.stains().length, 0);
  run(g, 1.5); assert.equal(g.stains().length, 1);
  run(g, STAIN.every * (STAIN.max + 2)); assert.equal(g.stains().length, STAIN.max);
});
test('fuera de la jornada no salen manchas', () => {
  const [g] = setup(); g.goPart('night'); run(g, STAIN.every * 2); assert.equal(g.stains().length, 0);
});
test('las manchas dejan libres las estaciones y a los seguidores', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const [g] = setup(1, seed * 97); fill(g, STAIN.max);
    for (const o of g.stains()) {
      assert.ok(g.stations.every((s) => edgeDist(s, o) >= STAIN.gap));
      assert.ok(g.followers.every((f) => Math.hypot(f.x - o.x, f.z - o.z) >= STAIN.gap));
    }
  }
});
test('pocas manchas no molestan; al máximo no queda fe pasiva', () => {
  const [g] = setup();
  fill(g, STAIN.free); assert.equal(g.cleanMult(), 1);
  fill(g, 1); assert.ok(g.cleanMult() < 1 && g.cleanMult() > 0);
  fill(g, STAIN.max - STAIN.free - 1); assert.equal(g.cleanMult(), 0);
});

test('manteniendo Espacio se limpia, y entre dos se tarda la mitad', () => {
  const time = RECIPES.stain.time;
  const [g, p] = setup(); near(p, g.spawn('stain', 0, 2, { prog: 0 }), -0.8);
  hold(g, [p], time - 0.2); assert.equal(g.stains().length, 1); assert.ok(p.busy);
  hold(g, [p], 0.4); assert.equal(g.stains().length, 0);
  const [h, a, b] = setup(2), o = h.spawn('stain', 0, 2, { prog: 0 }); near(a, o, -0.8); near(b, o, 0.8);
  hold(h, [a, b], time / 2 + 0.2); assert.equal(h.stains().length, 0);
});
test('una mancha no se puede coger', () => {
  const [g, p] = setup(); near(p, g.spawn('stain', 0, 2, { prog: 0 }), -0.8);
  assert.equal(useTarget(p, g), null);
  g.input(p, { s: 1, x: 0, z: 0, r: false, w: false, a: 'use' }); g.tick();
  assert.equal(p.held, null); assert.equal(g.stains().length, 1);
});
test('la iglesia sucia frena la fe pasiva', () => {
  const gain = (n) => { const [g] = setup(); fill(g, n); const f = g.faith; for (let i = 0; i < 5 / STEP; i++) g.tick(); return g.faith - f; };
  const clean = gain(0); assert.ok(clean > 0);
  assert.ok(gain(5) < clean); assert.equal(gain(STAIN.max), 0);
});
test('al limpiar se nota: mira a la mancha y salen nubecillas desde el principio', () => {
  const [g, p] = setup(), o = g.spawn('stain', 0, 2, { prog: 0 }); near(p, o, -0.8); p.a = Math.PI; g.events = [];
  hold(g, [p], 0.1); assert.ok(Math.abs(p.a - Math.PI / 2) < 0.01);
  assert.equal(g.events.filter((e) => e.k === 'poof' && e.x === o.x && e.z === o.z).length, 1);
  hold(g, [p], RECIPES.stain.time); assert.ok(g.events.filter((e) => e.k === 'poof').length >= STAIN.puffs - 1);
});
